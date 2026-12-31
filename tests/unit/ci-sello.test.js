import { expect, test, vi } from 'vitest'
import { anterior, reutilizable, sello } from '../../tools/ci/sello.mjs'
import { validarDestino } from '../../tools/ci/resultado.mjs'

const maquina = { ImageVersion: '1', GITHUB_REPOSITORY: 'grunch/caracas', GITHUB_RUN_ID: '2', CI_RELEASE: 'datos-1' }
const corrida = { id: 1, path: '.github/workflows/ci.yml', status: 'completed', conclusion: 'success',
  head_repository: { full_name: 'grunch/caracas' } }

test('el sello es del contenido, los datos y la máquina, no del commit ni del PR', () => {
  const clave = sello(maquina, 'arbol', 'datos-1', 'hash')
  expect(clave).toMatch(/^completo-[0-9a-f]{64}$/)
  // El PR y el push a main tienen commits distintos con el mismo árbol.
  expect(sello({ ...maquina, GITHUB_SHA: 'otro', GITHUB_REF: 'refs/heads/main' }, 'arbol', 'datos-1', 'hash')).toBe(clave)
  for (const otra of [sello(maquina, 'otro', 'datos-1', 'hash'), sello(maquina, 'arbol', 'datos-2', 'hash'),
    sello(maquina, 'arbol', 'datos-1', 'otro'), sello({ ...maquina, ImageVersion: '2' }, 'arbol', 'datos-1', 'hash')]) {
    expect(otra).not.toBe(clave)
  }
  for (const incompleto of [[{}, 'arbol', 'datos-1', 'hash'], [maquina, '', 'datos-1', 'hash'],
    [maquina, 'arbol', undefined, 'hash'], [maquina, 'arbol', 'datos-1', null]]) expect(sello(...incompleto)).toBeNull()
})

test('solo vale otra corrida del CI de este repositorio que terminó en verde', () => {
  expect(reutilizable(maquina, corrida)).toBe(true)
  for (const cambio of [{ id: 2 }, { conclusion: 'failure' }, { conclusion: 'cancelled' }, { status: 'in_progress' },
    { path: 'otro.yml' }, { head_repository: { full_name: 'alguien/caracas' } }, { head_repository: null }]) {
    expect(reutilizable(maquina, { ...corrida, ...cambio })).toBe(false)
  }
})

// GitHub de mentira: los artefactos se piden por nombre exacto y cada uno dice de qué corrida salió.
function buscar({ env = {}, run = {}, arbol = 'arbol', vencido = false, caida = false } = {}) {
  const nombre = sello(maquina, 'arbol', 'datos-1', 'hash')
  return anterior({ ...maquina, GITHUB_EVENT_NAME: 'push', ...env }, {
    contenido: () => arbol, muestra: () => 'hash',
    leer: async ruta => {
      if (caida) throw Error('HTTP 500')
      if (ruta === 'runs/1') return { ...corrida, ...run }
      return { artifacts: ruta.endsWith('name=' + nombre) ? [{ expired: vencido, workflow_run: { id: 1 } }] : [] }
    },
  })
}

test('main no repite lo que su PR ya probó, y un PR reabierto tampoco', async () => {
  for (const GITHUB_EVENT_NAME of ['push', 'pull_request', 'schedule']) {
    expect(await buscar({ env: { GITHUB_EVENT_NAME } }), GITHUB_EVENT_NAME).toBe(1)
    expect(() => validarDestino({ perfil: 'vigente' }, { GITHUB_EVENT_NAME, GITHUB_BASE_REF: 'main' })).not.toThrow()
  }
})

test('si no puede comprobarlo, la corrida lo avisa', async () => {
  const dicho = vi.spyOn(console, 'log').mockImplementation(() => {})
  try {
    await buscar({ arbol: 'otro' })
    expect(dicho).not.toHaveBeenCalled()
    await buscar({ caida: true })
    expect(dicho).toHaveBeenLastCalledWith(expect.stringMatching(/^::warning title=.+::.*HTTP 500/))
    await buscar({ env: { CI_RELEASE: '' } })
    expect(dicho).toHaveBeenLastCalledWith(expect.stringMatching(/^::warning title=.+::.*falta/))
  } finally { dicho.mockRestore() }
})

test('ante cualquier duda se prueba todo', async () => {
  for (const caso of [{ arbol: 'otro' }, { vencido: true }, { caida: true }, { run: { conclusion: 'failure' } },
    { run: { head_repository: { full_name: 'alguien/caracas' } } }, { env: { CI_RELEASE: '' } }, { env: { CI_RELEASE: 'datos-2' } },
    { env: { CI_FORZAR: 'true' } }, { env: { GITHUB_EVENT_NAME: 'workflow_dispatch' } }]) {
    expect(await buscar(caso), JSON.stringify(caso)).toBeNull()
  }
  expect(() => validarDestino({ perfil: 'vigente' }, { GITHUB_EVENT_NAME: 'workflow_dispatch' })).toThrow()
})
