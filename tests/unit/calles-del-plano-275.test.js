import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { EJES_CAMINOS_1843 } from '../../src/hitos/datos/caminos-1843.js'
import { TRAMOS_CAMINOS_1889 } from '../../src/hitos/datos/caminos-1889.js'
import { reservasDeEpoca } from '../../tools/claros-viales.mjs'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { validarRedVial } from '../../tools/red-vial-lib.mjs'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/calles-del-plano-275.md
const METRO = 0.5
const eje = (id) => salidas.find(([i]) => i === id)[4]
const aEje = ([x, y], puntos) => Math.min(...puntos.slice(1).map(([c, d], i) => {
  const [a, b] = puntos[i], [dx, dy] = [c - a, d - b]
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(a + t * dx - x, b + t * dy - y)
})) * METRO

test('la Sur Ocho se dibuja en 1936 y 1946 por el medio de la calle del plano', () => {
  const hito = HITOS.find((h) => h.id === 'salida-vega')
  expect([hito.nombre, hito.nace, hito.muere]).toEqual(['Sur Ocho', 5, 0])
  for (const p of [[5987, 8776], [6111, 8746], [6184, 8720], [6329, 8632], [6426, 8556], [6536, 8428], [6606, 8371], [6656, 8338]])
    expect(aEje(p, eje('vega')), String(p)).toBeLessThan(0.75)
})

test('la Sucre pasa por el medio de los perfiles de Cútira y de la placita Diego de Losada', () => {
  for (const p of [[2898, 4541.5], [3297, 4621], [3488, 4671.5], [3592, 4712], [3698, 4762], [3805, 4814], [4081, 4882], [4127, 4893]])
    expect(aEje(p, eje('sucre')), String(p)).toBeLessThan(1)
  for (const p of [[6379, 5426.6], [6453.4, 5486], [6523.7, 5541], [6601, 5561]])
    expect(aEje(p, eje('sucre-diego-de-losada')), String(p)).toBeLessThan(0.75)
})

test('las franjas de la Sucre y la Sur Ocho caben en la calzada que el generador deja libre', () => {
  const plantas = reservasDeEpoca(5).flatMap((r) => r.planta)
  for (const id of ['sucre', 'sucre-diego-de-losada', 'vega']) {
    const [, , , ancho, puntos] = salidas.find(([i]) => i === id)
    puntos.slice(1).forEach(([c, d], i) => {
      const [a, b] = puntos[i], n = Math.hypot(c - a, d - b)
      for (const t of [0.2, 0.5, 0.8]) for (const s of [-0.98, 0, 0.98]) {
        const p = [a + t * (c - a) - (s * ancho * (d - b)) / n, b + t * (d - b) + (s * ancho * (c - a)) / n]
        expect(plantas.some((planta) => puntoEnPoligono(p, planta)), `${id} ${p}`).toBe(true)
      }
    })
  }
})

test('el camino de La Vega de 1843 y el de La Guaira de 1889 van por suelo que ninguna manzana tapa', () => {
  const [vega] = EJES_CAMINOS_1843['camino-de-la-vega-1843']
  expect(vega[0][0]).toBeGreaterThanOrEqual(6201) // el borde del recorte calzado: más al oeste no se extrapola
  const libre = reservasDeEpoca(2).flatMap((r) => r.planta)
  for (const [x, y] of vega.slice(1, -1)) expect(libre.some((p) => puntoEnPoligono([x, y], p)), `${x}`).toBe(true)
  const fin = TRAMOS_CAMINOS_1889[0].at(-1)
  expect(fin).toEqual([7868.7, 4300])
  expect(reservasDeEpoca(3).some((r) => r.planta.some((p) => puntoEnPoligono(fin, p)))).toBe(true)
})

test('el registro admite varias secciones medidas en un mismo corte y rechaza las incompletas', async () => {
  const registro = await registroDelProyecto()
  const con = (secciones) => ({
    ...registro,
    tramos: registro.tramos.map((t) => t.id !== 'salida:sucre' ? t
      : { ...t, etapas: t.etapas.map((e) => ({ ...e, secciones })) }),
  })
  const buena = { id: 'a', ancho_m: 9.5, puntos: [[0, 0], [10, 0]], lectura: 'doce perfiles' }
  expect(() => validarRedVial(con([buena, { ...buena, id: 'b' }]))).not.toThrow()
  for (const mala of [[], [buena, buena], [{ ...buena, ancho_m: null }], [{ ...buena, puntos: [[0, 0]] }], [{ ...buena, lectura: '' }]])
    expect(() => validarRedVial(con(mala)), JSON.stringify(mala)).toThrow()
})
