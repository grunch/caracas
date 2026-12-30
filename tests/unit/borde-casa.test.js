import { test, expect } from 'vitest'
import { SONDA_M, bordeDelFrente } from '../e2e/borde-casa.js'

test('mide el borde desde la calle aunque haya pavimento bajo el muro', () => {
  // El muro cae 30 cm dentro de la manzana. La calle dibujada entra
  // otros metros en el solar por sinFranjaAlPie, sin mover la fachada.
  const distancia = x => x < -1.5 ? x + .3 : -4.44
  expect(bordeDelFrente(distancia(SONDA_M))).toBeCloseTo(.3)
})
test.each([-2, 0, 2])('detecta un frente desplazado %i m respecto al borde', (d) => {
  expect(bordeDelFrente(SONDA_M + d)).toBeCloseTo(d)
})
