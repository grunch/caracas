import { expect, test } from 'vitest'
import { resumen, percentil } from '../../tools/ci/metricas.mjs'

test('mide el intervalo por archivo sin sumar intentos solapados y distingue omisiones', () => {
  const informe = resumen([
    { archivo: 'a', inicio: 10, ms: 60, estado: 'failed', intento: 0 },
    { archivo: 'a', inicio: 50, ms: 80, estado: 'passed', intento: 1 },
    { archivo: 'b', inicio: 400, ms: 0, estado: 'skipped', intento: 0 },
  ])
  expect(informe).toMatchObject({ archivos: [['a', 120]], omitidas: 1, reintentos: 1, primerFallo: 70 })
  expect(percentil([7, 4, 11], 0.95)).toBe(11)
  expect(percentil([], 0.5)).toBeNull()
})

import { repartir, comprobarIds, parametros } from '../../tools/ci/repartir.mjs'

test('reparte por duración, mantiene archivos enteros y resuelve empates por ruta', () => {
  const pesos = { a: 9, b: 8, c: 6, d: 5 }
  const entradas = ['a', 'b', 'c', 'd', 'a']
  const grupos = repartir(entradas, pesos, 2)
  expect(grupos.map(g => g.segundos)).toEqual([14, 14])
  expect(grupos).toEqual(repartir(entradas.reverse(), pesos, 2))
  expect(repartir(['d', 'a', 'nueva'], pesos, 2).flatMap(g => g.nuevos)).toEqual(['nueva'])
  expect(repartir(['a'], {}, 5)).toBeNull()
  expect(repartir(['a'], { a: -1 }, 5)).toBeNull()
})

test('rechaza omisiones y duplicados y escapa rutas tratadas como regex por Playwright', () => {
  expect(() => comprobarIds(['x', 'y'], ['x', 'x'])).toThrow()
  expect(() => comprobarIds(['x', 'y'], ['x'])).toThrow()
  expect(() => comprobarIds([], [])).toThrow()
  expect(() => comprobarIds(['y', 'x'], ['x', 'y'])).not.toThrow()
  const ruta = 'tests/e2e/a+b[1] (c).spec.js'
  const re = new RegExp(parametros([ruta])[0])
  expect(re.test('/tmp/proyecto/' + ruta)).toBe(true)
  expect(re.test('/tmp/proyecto/' + ruta + '.otra')).toBe(false)
})

import { clasificar, cambiosDelPR, seleccionar } from '../../tools/ci/plan.mjs'

test('el diff acumulado prevalece aunque el último commit solo toque el plan', () => {
  const plan = 'specs/07-plan-de-implementacion.md'
  expect(clasificar([plan]).perfil).toBe('documentacion')
  expect(clasificar([plan, 'src/hitos/partes.js']).perfil).toBe('completo')
  expect(clasificar(['tools/geo/estilos.py']).perfil).toBe('completo')
  expect(clasificar([plan, 'fuentes/imagenes/creditos.json']).perfil).toBe('completo')
  expect(clasificar([]).perfil).toBe('completo')
  const mixto = clasificar(['src/yerbera-fichas.js', 'src/hitos/datos/yerbera.js'])
  expect(mixto.archivos).toContain('tests/e2e/a-pie.spec.js')
  expect(mixto.archivos).toContain('tests/e2e/fichas.spec.js')
  expect(() => seleccionar(mixto, [])).toThrow()
})

test('la API del PR debe coincidir en ambos SHA, número de archivos y lado anterior de un rename', async () => {
  const meta = { base: { sha: 'A' }, head: { sha: 'B' }, changed_files: 1 }
  const cambios = [{ status: 'renamed', previous_filename: 'scripts/x', filename: 'README.md' }]
  const leer = async ruta => ruta.includes('/files') ? cambios : meta
  const { rutas } = await cambiosDelPR(meta, leer)
  expect(clasificar(rutas).perfil).toBe('completo')
  await expect(cambiosDelPR({ ...meta, base: { sha: 'C' } }, leer)).rejects.toThrow()
  await expect(cambiosDelPR({ ...meta, changed_files: 2 }, leer)).rejects.toThrow()
  await expect(cambiosDelPR(meta, async ruta => ruta.includes('/files') ? [] : meta)).rejects.toThrow()
})

test('la supresión de una spec, los helpers y las rutas inciertas requieren todo', () => {
  expect(clasificar(['tests/e2e/marcas.spec.js']).perfil).toBe('parcial')
  expect(clasificar(['tests/e2e/marcas.spec.js'], ['tests/e2e/marcas.spec.js']).perfil).toBe('completo')
  expect(clasificar(['tests/e2e/datos.js']).perfil).toBe('completo')
  expect(clasificar(['.github/workflows/ci.yml']).perfil).toBe('completo')
})

test('recorre todas las páginas y no confunde un PR grande con su primera página documental', async () => {
  const meta = { base: { sha: 'A' }, head: { sha: 'B' }, changed_files: 101 }
  const docs = Array.from({ length: 100 }, (_, i) => ({ filename: 'docs/d' + i + '.md', status: 'modified' }))
  const leer = async ruta => !ruta ? meta : ruta.endsWith('=1') ? docs : [{ filename: 'src/main.js', status: 'modified' }]
  expect(clasificar((await cambiosDelPR(meta, leer)).rutas).perfil).toBe('completo')
  await expect(cambiosDelPR({ ...meta, changed_files: 3001 }, leer)).rejects.toThrow()
})

import { casasSinPaleta } from '../e2e/paletas-modernas.js'

test('solo exige paleta a las casas en pie en el corte y detecta el dato ausente', () => {
  const vida = Uint32Array.from([4 + 8 * 5, 5, 6, 4])
  const paletas = Uint8Array.from([0, 1, 0])
  expect(casasSinPaleta({ vida, paletas }, 4)).toEqual([0, 3])
  expect(casasSinPaleta({ vida, paletas }, 5)).toEqual([3])
  expect(casasSinPaleta({ vida, paletas }, 6)).toEqual([2, 3])
})

import { decidir, validarResultado } from '../../tools/ci/resultado.mjs'

const propuesta = clasificar(['src/yerbera-fichas.js'])
const activar = { CI_SELECTIVO: 'true', CI_PERFILES: 'documentacion,parcial', GITHUB_EVENT_NAME: 'pull_request' }

test('la activación es explícita por perfil y el escape completo domina', () => {
  expect(decidir(propuesta, {}).perfil).toBe('completo')
  expect(decidir(propuesta, { ...activar, CI_SELECTIVO: 'false' }).perfil).toBe('completo')
  expect(decidir(propuesta, { ...activar, CI_PERFILES: 'documentacion' }).perfil).toBe('completo')
  expect(decidir(propuesta, { ...activar, GITHUB_EVENT_NAME: 'push' }).perfil).toBe('completo')
  expect(decidir(propuesta, { ...activar, GITHUB_EVENT_NAME: 'schedule' }).perfil).toBe('completo')
  expect(decidir(propuesta, { ...activar, CI_FORZAR: 'true' }).perfil).toBe('completo')
  expect(decidir(propuesta, activar).perfil).toBe('completo') // el antiguo interruptor parcial ya no basta
  expect(decidir(clasificar(['README.md']), activar).tandas).toEqual([])
})

test('seis tandas fuera de PR y dos para la pila reconocida', () => {
  expect(decidir(propuesta, {}).tandas).toEqual([1, 2, 3, 4, 5, 6])
  const pila = { ...activar, CI_PERFILES: 'pila', GITHUB_BASE_REF: 'feat/base' }
  const parcial = n => ({ perfil: 'parcial', pila: true, archivos: Array.from({ length: n }, (_, i) => 'a' + i) })
  expect(decidir(parcial(4), pila).tandas).toEqual([1, 2])
  expect(decidir(parcial(9), pila).tandas).toEqual([1, 2])
})

test('resultado distingue la omisión autorizada de una tanda fallida, cancelada o incompleta', () => {
  const jobs = { plan: 'success', js: 'success', python: 'success', e2e: 'success' }
  const plan = { perfil: 'completo', tandas: [1, 2], archivos: [] }
  const inventario = ['a', 'b'].map(id => ({ id, archivo: id }))
  const informes = inventario.map(({ id, archivo }, i) => ({
    tanda: i + 1, estado: 'passed', sha: 'sha', muestra: 'datos', version: '1', run: '42',
    esperadas: [id], intentos: [{ id, archivo, estado: 'passed' }],
  }))
  const validar = (cambios = {}) => validarResultado({ plan, jobs, inventario, informes, sha: 'sha', run: '42', ...cambios })
  expect(() => validar()).not.toThrow()
  for (const e2e of ['failure', 'cancelled', 'skipped']) expect(() => validar({ jobs: { ...jobs, e2e } })).toThrow()
  expect(() => validar({ informes: informes.slice(1) })).toThrow()
  for (const cambio of [{ sha: 'otra' }, { run: '99' }, { estado: 'incompleto' }, { muestra: 'otra' },
    { intentos: [] }, { esperadas: ['b'] }, { tanda: 2 }]) {
    expect(() => validar({ informes: [{ ...informes[0], ...cambio }, informes[1]] })).toThrow()
  }
  const docs = { plan: decidir(clasificar(['README.md']), activar), jobs: { ...jobs, python: 'skipped', e2e: 'skipped' }, informes: [] }
  expect(() => validar(docs)).not.toThrow()
  expect(() => validar({ ...docs, jobs: { ...docs.jobs, js: 'failure' } })).toThrow()
  expect(() => validar({ plan: { ...plan, perfil: 'parcial', archivos: ['a', 'b'] },
    informes: [{ ...informes[0], intentos: [{ id: 'a', archivo: 'a', estado: 'skipped' }] }, informes[1]] })).toThrow()
})

import { sello, reutilizable } from '../../tools/ci/noche.mjs'

test('solo reutiliza otra ejecución completa exitosa de main para el mismo entorno y datos', () => {
  const env = { GITHUB_SHA: 'abc', ImageVersion: '1', GITHUB_RUN_ID: '2' }
  const clave = sello(env, 'datos-1', 'hash')
  expect(clave).toBeTruthy()
  expect(sello(env, 'datos-2', 'hash')).not.toBe(clave)
  expect(sello(env, 'datos-1', 'otro')).not.toBe(clave)
  expect(sello({ ...env, ImageVersion: '2' }, 'datos-1', 'hash')).not.toBe(clave)
  expect(sello({}, 'datos-1', 'hash')).toBeFalsy()
  const run = { id: 1, head_sha: 'abc', head_branch: 'main', event: 'push', conclusion: 'success',
    path: '.github/workflows/ci.yml', status: 'completed' }
  expect(reutilizable(env, run)).toBe(true)
  for (const cambio of [{ id: 2 }, { event: 'pull_request' }, { head_sha: 'otra' }, { conclusion: 'failure' },
    { conclusion: 'cancelled' }, { head_branch: 'otra' }, { path: 'otro.yml' }]) {
    expect(reutilizable(env, { ...run, ...cambio })).toBe(false)
  }
})

test('un éxito nocturno previo no cubre un job fallido', () => {
  const jobs = { plan: 'success', js: 'skipped', python: 'skipped', e2e: 'skipped' }
  const plan = { perfil: 'vigente', previa: 42 }
  expect(() => validarResultado({ plan, jobs })).not.toThrow()
  expect(() => validarResultado({ plan, jobs: { ...jobs, js: 'failure' } })).toThrow()
  expect(() => validarResultado({ plan: { perfil: 'vigente' }, jobs })).toThrow()
})

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

// Sin parser de YAML en el repo: se leen las pocas líneas que importan y se evalúan sus expresiones como
// las evaluaría Actions (propiedades ausentes = null, `==`/`!=` estrictos sobre estos valores).
const flujoCI = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8')
const trabajo = id => {
  const desde = flujoCI.indexOf('\n  ' + id + ':\n')
  if (desde < 0) throw Error('Sin job ' + id)
  const resto = flujoCI.slice(desde + 1)
  const fin = resto.slice(1).search(/\n {2}\S/)
  return fin < 0 ? resto : resto.slice(0, fin + 1)
}
const campo = (texto, nombre, sangria) => texto.match(new RegExp('^' + ' '.repeat(sangria) + nombre + ': (.+)$', 'm'))?.[1]
const traducir = expr => expr
  .replace(/\b(github|needs)((?:\.[\w-]+)+)/g, (_, raiz, ruta) => raiz + ruta.replaceAll('.', '?.'))
  .replace(/([!=])=/g, '$1==')
function evaluar(expr, github) {
  // Un `if:` es una expresión (con o sin ${{ }}); un valor con texto alrededor es una plantilla.
  const sola = expr.match(/^\$\{\{(.*)\}\}$/)?.[1]
  const js = !expr.includes('${{') ? traducir(expr)
    : sola && !sola.includes('${{') ? traducir(sola)
      : '`' + expr.replace(/\$\{\{(.*?)\}\}/g, (_, e) => '${' + traducir(e) + '}') + '`'
  const format = (s, ...a) => s.replace(/\{(\d+)\}/g, (_, i) => a[i])
  return new Function('github', 'needs', 'always', 'format', 'return (' + js + ')')(
    github, { plan: { outputs: { perfil: 'completo' } } }, () => true, format)
}
const pr = (action, changes, run_id = 1) =>
  ({ event_name: 'pull_request', ref: 'refs/pull/9/merge', run_id, event: { action, changes } })
const eventos = {
  sincronizado: pr('synchronize'),
  reabierto: pr('reopened', undefined, 2),
  push: { event_name: 'push', ref: 'refs/heads/main', run_id: 3, event: {} },
}

// GitHub mira la última corrida del workflow sobre el commit. Una edición de la descripción creaba otra con
// todos los jobs saltados, sin «resultado para main», y `main` rechazaba un PR con el CI en verde (#1083 a #1097).
test('editar el título, la descripción o la base de un PR no crea otra corrida del CI', () => {
  const disparadores = flujoCI.slice(flujoCI.indexOf('\non:'), flujoCI.indexOf('\nconcurrency:'))
  const tipos = disparadores.match(/pull_request:\n\s+types: \[([^\]]*)\]/)?.[1].split(',').map(t => t.trim())
  expect(tipos).toEqual(['opened', 'synchronize', 'reopened'])

  // Los jobs pesados cuelgan del plan sin always(): si el plan se salta, se saltan con él.
  for (const id of ['js', 'e2e', 'python']) {
    expect(campo(trabajo(id), 'needs', 4)).toBe('plan')
    expect(campo(trabajo(id), 'if', 4)).not.toMatch(/always\(\)/)
  }
  for (const id of ['plan', 'resultado']) {
    const si = campo(trabajo(id), 'if', 4) ?? 'true'
    for (const evento of Object.values(eventos)) expect(evaluar(si, evento), id).toBeTruthy()
  }

  // Reabrir el PR, que es como se recalcula tras cambiar la base, reemplaza la corrida en curso.
  const grupo = github => evaluar(campo(flujoCI.slice(flujoCI.indexOf('\nconcurrency:')), 'group', 2), github)
  expect(grupo(eventos.reabierto)).toBe(grupo(eventos.sincronizado))
  expect(grupo(eventos.push)).not.toBe(grupo(eventos.sincronizado))
})

test('la propuesta para manejar y visor conserva la transición de La Torre a 1946 que falló en el run 51204607694', () => {
  const referencia = 'tests/e2e/capturas-referencia.spec.js'
  const cambio = ['tests/e2e/manejar.spec.js', 'tests/e2e/visor.spec.js']
  const propuesta = clasificar(cambio)
  expect(propuesta.archivos).toContain(referencia)
  expect(propuesta.archivos).toEqual(expect.arrayContaining(cambio))
  expect(clasificar([...cambio, referencia]).archivos.filter(f => f === referencia)).toHaveLength(1)
  expect(decidir(propuesta, { GITHUB_EVENT_NAME: 'pull_request' }).perfil).toBe('completo')
  expect(clasificar(['README.md']).archivos).toEqual([])
})

test('solo el PR hacia main presenta el resultado definitivo', () => {
  const nombre = campo(trabajo('resultado'), 'name', 4)
  const check = (evento, base_ref) => evaluar(nombre, { ...evento, base_ref })
  for (const evento of [eventos.sincronizado, eventos.reabierto]) {
    expect(check(evento, 'main')).toBe('resultado para main')
    expect(check(evento, 'feat/base')).toBe('resultado preliminar')
  }
  expect(check(eventos.push, '')).toBe('resultado')
})

test('el perfil documental corre todos los tests que leen Markdown, sin una lista a mano', () => {
  const orden = trabajo('js').match(/if: needs\.plan\.outputs\.perfil == 'documentacion'\n\s+run: npx vitest run \$\((.+)\)\n/)?.[1]
  expect(orden).toBeTruthy()
  const elegidos = execFileSync('bash', ['-c', orden], { encoding: 'utf8' }).trim().split('\n')
  expect(elegidos).toEqual(expect.arrayContaining(['plan-al-dia', 'triaje', 'ci-672', 'ci-perfiles', 'rieles',
    'referencias-visuales', 'acerca', 'caminos-avenidas', 'red-vial-garantia', 'graficos-materiales'].map(n => 'tests/unit/' + n + '.test.js')))
  expect(elegidos.every(f => f.endsWith('.test.js'))).toBe(true)
  expect(elegidos).not.toContain('tests/unit/hitos.test.js')
})
