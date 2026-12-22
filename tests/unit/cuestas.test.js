import { expect, test } from 'vitest'
import { apoyoDePatio } from '../../src/ciudad.js'
import { ALA } from '../../src/alas.js'

const marco = {
  origen: [10, 30], eu: [0, 1], ev: [-1, 0],
  alas: [
    { tipo: ALA.LATERAL_IZQ, u0: 0, v0: 4, u1: 3, v1: 20 },
    { tipo: ALA.SOLAR, u0: 0, v0: 20, u1: 12, v1: 24 },
  ],
}
const patio = { centro: [0, 36], marco }

test('en cuesta el apoyo alcanza el extremo alto del ala, sin subir hasta el solar (#982)', () => {
  const altura = (x, z) => -x * .4 + z * .05
  const apoyo = apoyoDePatio(patio, altura)
  expect(apoyo).toEqual([-10, 33])
  expect(altura(...apoyo)).toBeGreaterThan(altura(...patio.centro) + 2.3)
  expect(patio.centro).toEqual([0, 36])
})

test('sin pendiente peligrosa, sin relieve o sin alas se conserva el centro', () => {
  expect(apoyoDePatio(patio, x => x * .02)).toBe(patio.centro)
  expect(apoyoDePatio(patio, null)).toBe(patio.centro)
  expect(apoyoDePatio({ ...patio, marco: null }, x => x)).toBe(patio.centro)
})

test('una pendiente hacia la calle tampoco baja la casa hasta un ala más baja', () => {
  expect(apoyoDePatio(patio, x => -Math.abs(x))).toBe(patio.centro)
})
