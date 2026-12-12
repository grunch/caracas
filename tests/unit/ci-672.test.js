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
  expect(clasificar(['fuentes/imagenes/README.md']).perfil).toBe('completo')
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
