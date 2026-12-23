import { test, expect } from 'vitest'
import { simularCola, serieConCola } from '../../tools/ci/colas.mjs'

test('las tandas simultáneas comparten plazas y pagan preparación por trabajo', () => {
  const a = simularCola([[5, 2], [8, 3]], 2, 1)
  expect(a).toEqual([
    { espera: [0, 0], fin: 6, consumo: 9 },
    { espera: [3, 6], fin: 12, consumo: 13 },
  ])
})
test('el último en empezar puede terminar antes que sus compañeros', () => {
  const [solo] = simularCola([[21, 3, 4]], 2, 0)
  expect(solo).toEqual({ espera: [0, 0, 3], fin: 21, consumo: 28 })
})
test.each([[[], 2, 1], [[[]], 2, 0], [[[1]], 0, 1], [[[-1]], 2, 0], [[[NaN]], 1, 2], [[[4]], 1, -1]])('rechaza entradas inválidas %#', (filas, plazas, preparar) => {
  expect(() => simularCola(filas, plazas, preparar)).toThrow()
})
test('cada PR ocupa cada posición de llegada, con el mismo inventario en cada alternativa', () => {
  const s = serieConCola([[[1, 2], [3]], [[3, 2], [5]]], 1, 1)
  expect(s).toEqual([
    { tandas: 2, n: 4, fin: [5, 12, 7, 12], espera: [2, 9, 4, 9], consumo: [5, 7, 7, 5] },
    { tandas: 1, n: 4, fin: [4, 10, 6, 10], espera: [0, 4, 0, 6], consumo: [4, 6, 6, 4] },
  ])
  expect(() => serieConCola([[[1, 2]], [[2]]], 1, 0)).toThrow()
})
