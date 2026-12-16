import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/sucre-tinajitas-oeste-275.md: seis perfiles del plano DCN de 1936 entre x 6825 y x 6950.
// [x, borde norte, borde sur] en píxeles del mosaico (0,5 m por píxel).
const PERFILES = [
  [6825, 5587.5, 5613],
  [6850, 5595.5, 5621],
  [6875, 5603, 5628.5],
  [6900, 5611, 5636.5],
  [6925, 5617.5, 5643.5],
  [6950, 5624.5, 5650.5],
]
const tramo = (id) => salidas.find(([i]) => i === id)
// El segmento del eje que cruza la vertical x: su altura en x y su pendiente.
const ejeEn = (eje, x) => {
  for (let i = 1; i < eje.length; i++) {
    const [a, b] = eje[i - 1],
      [c, d] = eje[i]
    if (x >= a && x <= c) return { y: b + ((d - b) * (x - a)) / (c - a), pendiente: (d - b) / (c - a) }
  }
  throw new Error(`x ${x} fuera del eje`)
}
// Anchura normal: separación vertical por el coseno de la pendiente local del eje.
const anchoNormal = (eje, [x, norte, sur]) => (sur - norte) * 0.5 * Math.cos(Math.atan(ejeEn(eje, x).pendiente))

test('la Sucre de 1936 sigue al oeste de Las Tinajitas, de x 6825 a x 6960, con 11 m', () => {
  const oeste = tramo('sucre-tinajitas-oeste')
  expect(oeste?.slice(1, 4)).toEqual(['Avenida Sucre (Las Tinajitas, oeste)', 1936, 11])
  expect(oeste[4]).toEqual([
    [6825, 5602.5],
    [6870, 5616],
    [6925, 5632],
    [6950, 5639],
    [6960, 5640],
  ])
})

test('empalma sin salto con la franja de Las Tinajitas, que no cambia', () => {
  const tinajitas = tramo('sucre-tinajitas')
  expect(tinajitas.slice(1, 5)).toEqual([
    'Avenida Sucre (Las Tinajitas)',
    1936,
    12.5,
    [
      [6960, 5640],
      [7007, 5654],
      [7053, 5669],
    ],
  ])
  expect(tramo('sucre-tinajitas-oeste')[4].at(-1)).toEqual(tinajitas[4][0])
})

test('la anchura cabe en ±2 m de cada perfil y el eje se corre al sur del punto medio, como mucho 1,5 m', () => {
  const [, , , ancho, eje] = tramo('sucre-tinajitas-oeste')
  for (const p of PERFILES) {
    expect(Math.abs(anchoNormal(eje, p) - ancho), `x ${p[0]}`).toBeLessThanOrEqual(2)
    const desvio = (ejeEn(eje, p[0]).y - (p[1] + p[2]) / 2) * 0.5
    // Las casas del paquete pisan la línea norte del plano (docs/sucre-tinajitas-oeste-275.md).
    expect(desvio, `x ${p[0]}`).toBeGreaterThanOrEqual(0)
    expect(desvio, `x ${p[0]}`).toBeLessThanOrEqual(1.5)
  }
})

test('la franja nueva sale en 1936, sigue en 1946 y se recorre a pie', async () => {
  const hito = HITOS.find((h) => h.id === 'salida-sucre-tinajitas-oeste')
  expect([hito?.nace, hito?.muere, hito?.transitable]).toEqual([5, 0, true])
  const { tramos } = await registroDelProyecto()
  const registro = tramos.find((t) => t.id === 'salida:sucre-tinajitas-oeste')
  expect(registro?.etapas.map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 11],
    [1946, 11],
  ])
})
