import { expect, test } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { clasificar, cambiosDelPR, deLaPila, propuestaDelPR, seleccionar } from '../../tools/ci/plan.mjs'
import { decidir, validarDestino, validarResultado } from '../../tools/ci/resultado.mjs'
import { comprobarTandas } from '../../tools/ci/repartir.mjs'
import { tiempos } from '../../tools/ci/serie.mjs'

const repo = { full_name: 'grunch/caracas' }
const base = { ref: 'feat/base', sha: 'a', repo }
const head = { ref: 'feat/hijo', sha: 'b', repo }
const pr = { base, head, changed_files: 1 }
const env = { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: base.ref, CI_SELECTIVO: 'true', CI_PERFILES: 'documentacion,pila' }
const main = { ...env, GITHUB_BASE_REF: 'main' }

test('cambiar la base al mismo SHA invalida el diff de la pila', async () => {
  await expect(cambiosDelPR(pr, async ruta => ruta ? [{ filename: 'README.md', status: 'modified' }]
    : { ...pr, base: { ...base, ref: 'main' } })).rejects.toThrow(/Cambió/)
})

test('un PR que solo toca documentación, en cualquier carpeta, no abre el navegador', () => {
  const doc = ['AGENTS.md', 'README.md', 'CONTRIBUTING.md', 'docs/ci-playwright.md', 'docs/mediciones/a.md',
    'specs/07-plan-de-implementacion.md', 'specs/13-reglas-de-construccion.md', 'fuentes/imagenes/README.md',
    '.github/pull_request_template.md', 'tools/geo/README.md',
    // Un PR con un video de evidencia pedía ocho máquinas, y ninguna lo miraba.
    'docs/capturas/v11/pages-plaza.png', 'docs/capturas/v11/paseo-1911.mp4', 'docs/capturas/a/b.webp', 'docs/c.jpg']
  const sinNavegador = { perfil: 'documentacion', archivos: [], tandas: [] }
  expect(decidir(clasificar(doc), main)).toEqual(sinNavegador)
  for (const ruta of doc) expect(decidir(clasificar([ruta]), main), ruta).toEqual(sinNavegador)
  // Borrar o mover un .md también es solo documentación. Los tests que lo leen corren igual.
  expect(decidir(clasificar([...doc, 'docs/anterior.md'], ['docs/anterior.md']), main)).toEqual(sinNavegador)
  for (const ruta of ['src/main.js', 'public/foto.png', 'fuentes/imagenes/a.jpg', 'docs/evidencias/a.json', 'tools/ci/plan.mjs',
    'docs/nota.md.js', 'docs/nota.mdx', 'docs/a.png.js', 'README']) {
    expect(decidir(clasificar([...doc, ruta]), main).perfil, ruta).toBe('completo')
  }
  // Un archivo de código que se renombra a .md no pasa por documentación.
  expect(decidir(clasificar(['docs/a.md', 'src/a.js'], ['src/a.js']), main).perfil).toBe('completo')
  expect(decidir(clasificar(doc), { ...main, CI_FORZAR: 'true' }).perfil).toBe('completo')
})

test('las E2E no leen las imágenes de docs, que por eso cuentan como documentación', () => {
  const carpeta = new URL('../e2e/', import.meta.url)
  for (const f of readdirSync(carpeta).filter(f => f.endsWith('.js'))) {
    expect(readFileSync(new URL(f, carpeta), 'utf8'), f).not.toMatch(/['"`]docs\/.*\.(png|jpe?g|webp|gif|mp4)|['"`]docs\/capturas/)
  }
})

test('en la pila solo corren las E2E que toca el PR, y ninguna si no toca ninguna', () => {
  const codigo = ['src/main.js', 'package.json', 'tests/e2e/datos.js', 'tests/e2e/medir.mjs', 'docs/a.json']
  expect(decidir(deLaPila(codigo), env)).toEqual({ perfil: 'pila', archivos: [], tandas: [] })
  const specs = ['tests/e2e/visor.spec.js', 'tests/e2e/a-pie.spec.js']
  const plan = decidir(deLaPila([...codigo, ...specs, 'tests/e2e/vieja.spec.js'], ['tests/e2e/vieja.spec.js']), env)
  expect(plan).toEqual({ perfil: 'pila', archivos: [...specs].sort(), tandas: [1] })
  expect(seleccionar(plan, [...specs, 'tests/e2e/otra.spec.js'].map(archivo => ({ archivo })))).toHaveLength(2)
  expect(() => seleccionar(plan, [])).toThrow()
  // Un cambio en muchas specs se reparte: en una sola máquina pasaría del tope del trabajo.
  const muchas = n => deLaPila(Array.from({ length: n }, (_, i) => 'tests/e2e/s' + i + '.spec.js'))
  expect(decidir(muchas(9), env).tandas).toEqual([1, 2, 3])
  expect(decidir(muchas(90), env).tandas).toHaveLength(8)
})

test('lo que se saltó en la pila no vale para main', () => {
  const propuesta = deLaPila(['src/main.js'])
  for (const cambio of [main, { GITHUB_BASE_REF: 'Main' }, { GITHUB_BASE_REF: '' }, { CI_PERFILES: 'documentacion' },
    { CI_FORZAR: 'true' }, { CI_SELECTIVO: 'false' }, { GITHUB_EVENT_NAME: 'push' }]) {
    expect(decidir(propuesta, { ...env, ...cambio }).perfil).toBe('completo')
  }
  const plan = decidir(propuesta, env)
  expect(() => validarDestino(plan, main)).toThrow()
  expect(() => validarDestino(plan, env)).not.toThrow()

  const jobs = { plan: 'success', js: 'success', python: 'success', e2e: 'skipped' }
  const validar = cambios => validarResultado({ plan, jobs, inventario: [], informes: [], ...cambios })
  expect(() => validar()).not.toThrow()
  for (const [job, estado] of [['js', 'failure'], ['python', 'skipped'], ['e2e', 'failure'], ['plan', 'cancelled']]) {
    expect(() => validar({ jobs: { ...jobs, [job]: estado } }), job).toThrow()
  }
  // Si el PR toca una spec, que las E2E se salten es un fallo. Y un plan completo sin tandas nunca pasa.
  expect(() => validar({ plan: decidir(deLaPila(['tests/e2e/visor.spec.js']), env) })).toThrow()
  expect(() => validar({ plan: { perfil: 'completo', archivos: [], tandas: [] } })).toThrow()
})

test('incertidumbre, dependencias, cambios de CI y helpers obligan a probar todo', () => {
  for (const ruta of ['package.json', 'package-lock.json', 'tools/ci/serie.mjs', '.github/workflows/ci.yml',
    'tests/e2e/datos.js', 'playwright.config.js', 'tests/e2e/rara.spec.ts', 'vite.config.js', 'otra']) {
    expect(decidir(clasificar(['tests/e2e/visor.spec.js', ruta]), main).perfil).toBe('completo')
  }
  expect(decidir(clasificar(['tests/e2e/visor.spec.js']), { ...main, CI_PERFILES: 'parcial' }).perfil).toBe('completo')
})

test('ocho tandas en los PR y en main, con la opción de volver a seis', () => {
  const cambio = clasificar(['src/main.js'])
  expect(decidir(cambio, main).tandas).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  expect(decidir(cambio, { ...main, CI_TANDAS: '6' }).tandas).toHaveLength(6)
  expect(decidir(cambio, { ...main, CI_TANDAS: '1' }).tandas).toHaveLength(8)
  for (const evento of ['push', 'schedule', 'workflow_dispatch']) {
    expect(decidir(cambio, { ...env, GITHUB_EVENT_NAME: evento }).tandas).toHaveLength(8)
    expect(decidir(cambio, { ...env, GITHUB_EVENT_NAME: evento, CI_TANDAS: '6' }).tandas).toHaveLength(6)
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
    throw Error('Consulta inesperada')
  }
  expect(decidir(await propuestaDelPR(evento, leer), contexto).perfil).toBe('pila')
  const cambiado = { ...pr, base: { ...base, ref: 'main' } }
  const destino = { ...contexto, GITHUB_BASE_REF: 'main' }
  const propuestaMain = await propuestaDelPR({ ...evento, pull_request: cambiado },
    ruta => ruta === '/42' ? cambiado : leer(ruta))
  expect(decidir(propuestaMain, destino).tandas).toHaveLength(8)
  // Sin diff fiable, hacia main se prueba todo. En la pila basta lo mínimo: la suite completa la corre el tren.
  const caida = async () => { throw Error('HTTP 403') }
  expect((await propuestaDelPR({ ...evento, pull_request: cambiado }, caida)).perfil).toBe('completo')
  expect(await propuestaDelPR(evento, caida)).toMatchObject({ perfil: 'pila', archivos: [] })
  const docs = ruta => leer(ruta).then(r => Array.isArray(r) ? [{ filename: 'docs/a.md', status: 'added' }] : r)
  expect((await propuestaDelPR(evento, docs)).perfil).toBe('documentacion')
})
