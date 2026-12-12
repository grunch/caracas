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
