import { expect, test } from 'vitest'
import { clasificar, cambiosDelPR, esPila, propuestaDelPR, seleccionar } from '../../tools/ci/plan.mjs'
import { ajustarPila, decidir, validarDestino } from '../../tools/ci/resultado.mjs'
import { comprobarTandas } from '../../tools/ci/repartir.mjs'
import { tiempos } from '../../tools/ci/serie.mjs'

const repo = { full_name: 'grunch/caracas' }
const base = { ref: 'feat/base', sha: 'a', repo }
const head = { ref: 'feat/hijo', sha: 'b', repo }
const padre = { head: base, state: 'open' }
const pr = { base, head, changed_files: 1 }
const env = { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: base.ref, CI_SELECTIVO: 'true', CI_PERFILES: 'documentacion,pila' }
const main = { ...env, GITHUB_BASE_REF: 'main' }
const propuesta = rutas => clasificar(rutas, [], true)

test('la pila requiere un PR padre abierto del mismo repositorio y la revisión exacta', () => {
  expect(esPila(pr, [padre])).toBe(true)
  for (const candidatos of [[], [{ ...padre, state: 'closed' }], [{ head: { ...base, sha: 'vieja' }, state: 'open' }],
    [{ head: { ...base, repo: null }, state: 'open' }], [{ head: { ...base, ref: 'otra' }, state: 'open' }]]) {
    expect(esPila(pr, candidatos)).toBe(false)
  }
  expect(esPila({ ...pr, head: { ...head, repo: null } }, [padre])).toBe(false)
  const principal = { ...base, ref: 'main' }
  expect(esPila({ ...pr, base: principal }, [{ ...padre, head: principal }])).toBe(false)
})

test('cambiar la base al mismo SHA invalida el diff de la pila', async () => {
  await expect(cambiosDelPR(pr, async ruta => ruta ? [{ filename: 'README.md', status: 'modified' }]
    : { ...pr, base: { ...base, ref: 'main' } })).rejects.toThrow(/Cambió/)
})

test('un PR que solo toca Markdown, en cualquier carpeta, no abre el navegador', () => {
  const doc = ['AGENTS.md', 'README.md', 'CONTRIBUTING.md', 'docs/ci-playwright.md', 'docs/mediciones/a.md',
    'specs/07-plan-de-implementacion.md', 'specs/13-reglas-de-construccion.md', 'fuentes/imagenes/README.md',
    '.github/pull_request_template.md', 'tools/geo/README.md']
  const sinNavegador = { perfil: 'documentacion', archivos: [], tandas: [] }
  expect(decidir(clasificar(doc), main)).toEqual(sinNavegador)
  for (const ruta of doc) expect(decidir(clasificar([ruta]), main), ruta).toEqual(sinNavegador)
  // Borrar o mover un .md también es solo documentación. Los tests que lo leen corren igual.
  expect(decidir(clasificar([...doc, 'docs/anterior.md'], ['docs/anterior.md']), main)).toEqual(sinNavegador)
  for (const ruta of ['src/main.js', 'docs/capturas/cambio.png', 'docs/evidencias/a.json', 'tools/ci/plan.mjs',
    'docs/nota.md.js', 'docs/nota.mdx', 'README']) {
    expect(decidir(clasificar([...doc, ruta]), main).perfil, ruta).toBe('completo')
  }
  // Un archivo de código que se renombra a .md no pasa por documentación.
  expect(decidir(clasificar(['docs/a.md', 'src/a.js'], ['src/a.js']), main).perfil).toBe('completo')
  expect(decidir(clasificar(doc), { ...main, CI_FORZAR: 'true' }).perfil).toBe('completo')
})

test('dos tandas preliminares cubren la base, el área y cada spec modificada', () => {
  const cambios = ['src/main.js', 'src/graficos/sol.js', 'tests/e2e/iluminacion.spec.js',
    'tests/unit/sol.test.js', 'docs/capturas/sol/antes.png', 'specs/07-plan-de-implementacion.md']
  const plan = decidir(propuesta(cambios), env)
  expect(plan).toMatchObject({ perfil: 'parcial', tandas: [1, 2] })
  expect(plan.archivos).toEqual(expect.arrayContaining(
    ['entrada', 'marcas', 'buscador', 'manzanas-modernas', 'capturas-referencia', 'graficos', 'iluminacion']
      .map(f => 'tests/e2e/' + f + '.spec.js')))
  expect(new Set(plan.archivos).size).toBe(plan.archivos.length)
  expect(() => seleccionar(plan, [])).toThrow()
  expect(decidir(clasificar(cambios), env).perfil).toBe('completo')
  for (const cambio of [main, { GITHUB_BASE_REF: '' }, { CI_PERFILES: 'documentacion' },
    { CI_FORZAR: 'true' }, { CI_SELECTIVO: 'false' }, { GITHUB_EVENT_NAME: 'push' }]) {
    expect(decidir(propuesta(cambios), { ...env, ...cambio }).perfil).toBe('completo')
  }
  expect(() => validarDestino(plan, main)).toThrow()
  expect(() => validarDestino(plan, env)).not.toThrow()
})

test('incertidumbre, dependencias, cambios de CI y helpers obligan a probar todo', () => {
  for (const ruta of ['package.json', 'package-lock.json', 'tools/ci/serie.mjs', '.github/workflows/ci.yml',
    'tests/e2e/datos.js', 'playwright.config.js', 'tests/e2e/rara.spec.ts', 'vite.config.js', 'otra']) {
    expect(decidir(propuesta(['src/main.js', ruta]), env).perfil).toBe('completo')
  }
  expect(decidir(clasificar(['src/main.js'], ['src/otra.js'], true), env).perfil).toBe('completo')
  expect(decidir(clasificar(['tests/e2e/visor.spec.js']), { ...main, CI_PERFILES: 'parcial' }).perfil).toBe('completo')
})

test('ocho tandas para PR completo, seis para main y opción de volver a seis', () => {
  const cambio = clasificar(['src/main.js'])
  expect(decidir(cambio, main).tandas).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  expect(decidir(cambio, { ...main, CI_TANDAS: '6' }).tandas).toHaveLength(6)
  expect(decidir(cambio, { ...main, CI_TANDAS: '1' }).tandas).toHaveLength(8)
  for (const evento of ['push', 'schedule', 'workflow_dispatch']) {
    expect(decidir(cambio, { ...env, GITHUB_EVENT_NAME: evento }).tandas).toHaveLength(6)
  }
})

test('la calibración distingue el legado de ocho informes que perdieron los últimos tres', () => {
  const lista = Array.from({ length: 8 }, (_, i) => ({ tanda: i + 1, total: 8 }))
  expect(() => comprobarTandas(lista)).not.toThrow()
  expect(() => comprobarTandas(lista.slice(0, 5))).toThrow()
  expect(() => comprobarTandas(lista.map(i => i.tanda === 3 ? { ...i, total: 5 } : i))).toThrow()
  const viejas = [1, 2, 3, 4, 5].map(tanda => ({ tanda }))
  expect(() => comprobarTandas(viejas)).toThrow()
  expect(() => comprobarTandas(viejas, 5)).not.toThrow()
  expect(() => comprobarTandas([...viejas, { tanda: 6 }])).not.toThrow()
})

test('la brecha exige todas las tandas declaradas en el nombre del trabajo', () => {
  const fecha = n => new Date(n * 1000).toISOString()
  const medir = jobs => tiempos({ created_at: fecha(0) }, jobs).brecha
  const jobs = Array.from({ length: 8 }, (_, i) => ({ name: 'E2E (Playwright, tanda ' + (i + 1) + ' de 8)',
    conclusion: 'success', started_at: fecha(0), completed_at: fecha(i + 1) }))
  expect(medir(jobs)).toEqual([7])
  expect(medir(jobs.slice(0, 5))).toEqual([])
  expect(medir([...jobs.slice(0, 7), jobs[0]])).toEqual([])
})

test('el mismo commit en la pila y al apuntar a main produce dos planes distintos', async () => {
  const contexto = { ...env, GITHUB_REPOSITORY: repo.full_name, GITHUB_REPOSITORY_OWNER: 'grunch' }
  const evento = { number: 42, pull_request: pr }
  const leer = async ruta => {
    if (ruta === '/42') return pr
    if (ruta === '/42/files?per_page=100&page=1') return [{ filename: 'src/main.js', status: 'modified' }]
    if (ruta === '?state=open&head=grunch%3Afeat%2Fbase') return [padre]
    throw Error('Consulta inesperada')
  }
  expect(decidir(await propuestaDelPR(evento, contexto, leer), contexto).perfil).toBe('parcial')
  const cambiado = { ...pr, base: { ...base, ref: 'main' } }
  const destino = { ...contexto, GITHUB_BASE_REF: 'main' }
  const propuestaMain = await propuestaDelPR({ ...evento, pull_request: cambiado }, destino,
    ruta => ruta === '/42' ? cambiado : leer(ruta))
  expect(decidir(propuestaMain, destino).tandas).toHaveLength(8)
  expect((await propuestaDelPR(evento, contexto, async () => { throw Error('HTTP 403') })).perfil).toBe('completo')
  expect((await propuestaDelPR(evento, contexto, ruta => ruta.startsWith('?') ? [] : leer(ruta))).perfil).toBe('completo')
})

test('una pila que tardaría más en dos tandas que el plan completo recupera toda la suite', () => {
  const archivos = Array.from({ length: 16 }, (_, i) => 'spec-' + i)
  const pesos = Object.fromEntries(archivos.map(f => [f, 60]))
  const parcial = elegir => ({ perfil: 'parcial', archivos: elegir, tandas: [1, 2] })
  const corto = parcial(archivos.slice(0, 3))
  expect(ajustarPila(corto, env, archivos, pesos)).toEqual(corto)
  expect(ajustarPila(parcial(archivos.slice(0, 9)), env, archivos, pesos)).toEqual({
    perfil: 'completo', archivos: [], tandas: [1, 2, 3, 4, 5, 6, 7, 8],
  })
  // Si el inventario cambió entre el diff y el checkout, no estimar con archivos inexistentes.
  expect(ajustarPila(corto, env, archivos.slice(1), pesos).perfil).toBe('completo')
  expect(ajustarPila(corto, { ...env, CI_TANDAS: '6' }, [], pesos).tandas).toHaveLength(6)
  expect(ajustarPila(corto, env, archivos, null).perfil).toBe('completo')
  expect(ajustarPila(corto, { ...env, CI_REPARTO: 'nativo' }, archivos, pesos).perfil).toBe('completo')
})
