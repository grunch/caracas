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
