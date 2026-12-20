import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/san-martin-suroeste-275.md: diecisiete perfiles del plano DCN de 1936 entre x 4790 y x 4375.
// [x, borde norte, borde sur] en píxeles del mosaico (0,5 m por píxel).
const PERFILES = [
  [4790, 9261, 9284],
  [4750, 9280.5, 9303],
  [4725, 9294, 9316],
  [4700, 9305.5, 9328],
  [4675, 9317, 9340],
  [4650, 9328.5, 9351.5],
  [4625, 9341, 9363.5],
  [4600, 9352.5, 9375.5],
  [4575, 9364, 9387.5],
  [4550, 9376, 9400.5],
  [4525, 9388.5, 9417],
  [4500, 9404.5, 9435],
  [4475, 9423, 9456],
  [4450, 9443.5, 9476],
  [4425, 9467, 9496.5],
  [4400, 9487.5, 9518.5],
  [4375, 9510, 9539.5],
]
const tramo = (id) => salidas.find(([i]) => i === id)
// El segmento del eje que cruza la vertical x (el eje va de este a oeste): su altura en x y su pendiente.
const ejeEn = (eje, x) => {
  for (let i = 1; i < eje.length; i++) {
    const [a, b] = eje[i - 1],
      [c, d] = eje[i]
    if (x <= a && x >= c) return { y: b + ((d - b) * (x - a)) / (c - a), pendiente: (d - b) / (c - a) }
  }
  throw new Error(`x ${x} fuera del eje`)
}
// Anchura normal: separación vertical por el coseno de la pendiente local del eje.
const anchoNormal = (eje, [x, norte, sur]) => (sur - norte) * 0.5 * Math.cos(Math.atan(ejeEn(eje, x).pendiente))

test('la San Martín de 1936 sigue al suroeste, de la plazoleta de x 4790 al cruce de x 4355, con 11 m', () => {
  const suroeste = tramo('san-martin-suroeste')
  expect(suroeste?.slice(1, 4)).toEqual(['Avenida San Martín (suroeste)', 1936, 11])
  expect(suroeste[4]).toEqual([
    [4790, 9272.5],
    [4700, 9316.75],
    [4550, 9388.25],
    [4500, 9419.75],
    [4450, 9459.75],
    [4400, 9503],
    [4375, 9524.75],
    [4355, 9537],
  ])
})

test('cada perfil medido cabe en ±2 m de 11 m y el eje va por el punto medio, a menos de 0,75 m', () => {
  const [, , , ancho, eje] = tramo('san-martin-suroeste')
  for (const p of PERFILES) {
    expect(Math.abs(anchoNormal(eje, p) - ancho), `x ${p[0]}`).toBeLessThanOrEqual(2)
    const desvio = (ejeEn(eje, p[0]).y - (p[1] + p[2]) / 2) * 0.5
    expect(Math.abs(desvio), `x ${p[0]}`).toBeLessThanOrEqual(0.75)
  }
})

test('la franja de 16 m termina en la plazoleta de x 4790 y no se monta sobre la calle angosta', () => {
  const eje = tramo('san-martin')[4]
  // El último vértice queda sobre la recta que iba de (5000, 9182) a (4630, 9368), a medio píxel.
  const [x, y] = eje.at(-1)
  expect(x).toBe(4790)
  expect(Math.abs(y - (9182 + ((5000 - x) * (9368 - 9182)) / (5000 - 4630)))).toBeLessThanOrEqual(0.5)
  expect(Math.min(...eje.map(([v]) => v))).toBe(tramo('san-martin-suroeste')[4][0][0])
})

test('la franja nueva sale en 1936, sigue en 1946 y se recorre a pie', async () => {
  const hito = HITOS.find((h) => h.id === 'salida-san-martin-suroeste')
  expect([hito?.nace, hito?.muere, hito?.transitable]).toEqual([5, 0, true])
  const { tramos } = await registroDelProyecto()
  const registro = tramos.find((t) => t.id === 'salida:san-martin-suroeste')
  expect(registro?.etapas.map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 11],
    [1946, 11],
  ])
})
