import { test, expect } from 'vitest'
import { indiceZonas } from '../../src/hitos/suprimir.js'

test('el índice conserva todos los solapes, en orden, incluso en los límites de banda', () => {
  const cajas = Array.from({ length: 300 }, (_, i) => [
    i * 31 - 500,
    0,
    i * 33 - 500,
    42,
  ])
  const buscar = indiceZonas(cajas)
  for (let x = -700; x < 9900; x += 32)
    for (const w of [0, 63, 192, 341, 5000]) {
      const pisa = (i) => cajas[i][0] <= x + w && cajas[i][2] >= x
      expect(buscar([x, 0, x + w, 1]).filter(pisa)).toEqual(
        [...cajas.keys()].filter(pisa),
      )
    }
  expect(buscar([100, 0, 200, 1]).length).toBeLessThan(40)
})
