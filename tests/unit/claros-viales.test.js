import { expect, test } from 'vitest'
import { reservasDeEpoca, unidadesDeClaros, clarosDeEpoca } from '../../tools/claros-viales.mjs'
import { abrirPlazas } from '../../tools/plazas-manzanas.mjs'
import { despejarArbolado } from '../../tools/ramal-palo-grande.mjs'
import { heredadasEnHitos } from '../../tools/heredadas-hitos-lib.mjs'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'

const METRO = 0.5
const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const manzana = (id, limite) => ({ id, poligono: limite, limite, huecos: [], areaM2: 0, arboles: [], casas: [] })
const dentro = (p, plantas) => plantas.some((a) => puntoEnPoligono(p, a))
const plantas = (epoca) => reservasDeEpoca(epoca).flatMap((r) => r.planta)

test('cada claro rige solo en su época: los caminos de 1843 y 1889, y las calles de 1936 también en 1946', () => {
  const ids = (e) => clarosDeEpoca(e).map((c) => c.id)
  expect(ids(1)).toEqual([])
  expect(ids(2)).toEqual(['camino-la-vega-1843'])
  expect(ids(3)).toEqual(['camino-viejo-la-guaira-1889'])
  expect(ids(4)).toEqual([])
  expect(ids(5)).toEqual(['sur-ocho', 'sucre-cutira', 'sucre-el-nacimiento', 'sucre-diego-de-losada',
    'san-lorenzo-san-luis', 'plaza-lopez', 'socarras', 'na-romualda-alcabala', 'puente-anauco', 'cano-amarillo', 'camino-nuevo', 'paguita'])
  expect(ids(6)).toEqual(ids(5))
})

test('cada claro dice qué plano lo dibuja y dónde se leyó', () => {
  for (const e of [2, 3, 5]) for (const c of clarosDeEpoca(e)) {
    expect(c.evidencia.length, c.id).toBeGreaterThan(60)
    expect(c.motivo, c.id).toMatch(/#2(69|70|74|75)/)
  }
})

test('el camino de La Vega abre las dos heredadas de 1772 aunque pise menos de un décimo de la larga', () => {
  // las dos envolventes del plano de 1772, simplificadas: la del norte apenas mete la punta en el camino
  const larga = manzana('V1772-06449-08089-0-0', [[6468, 8118], [6493, 8093], [6526, 8275], [6474, 8461], [6452, 8459], [6496, 8290]])
  const otra = manzana('V1772-06557-08312-0-0', [[6560, 8400], [6700, 8315], [6809, 8330], [6796, 8369], [6627, 8394], [6588, 8501], [6560, 8498]])
  const lejos = manzana('A', cuadro(7000, 8000, 7100, 8100))
  const r = abrirPlazas([larga, otra, lejos], unidadesDeClaros(2), METRO)
  expect(new Set(r.aperturas.map((a) => a.manzana))).toEqual(new Set([larga.id, otra.id]))
  for (const p of [[6476, 8454], [6586, 8401], [6646, 8361]])
    expect(r.manzanas.some((m) => puntoEnPoligono(p, m.limite)), String(p)).toBe(false)
  expect(r.manzanas.find((m) => m.id === 'A')).toBe(lejos)
})

test('la manzana U1843-0011-A0 se va entera en 1889 y su vecina no se toca', () => {
  const sobra = manzana('U1843-0011-A0', [[7891, 4135], [7869, 4317], [7808, 4307], [7832, 4126]])
  const vecina = manzana('U1843-0012-A0', [[7947, 4147], [7977, 4338], [7885, 4320], [7902, 4138]])
  const r = abrirPlazas([sobra, vecina], unidadesDeClaros(3), METRO)
  expect(r.manzanas).toEqual([vecina])
  expect(r.zonas.map((z) => z.id)).toEqual(['U1843-0011-A0'])
})

test('en 1936 y 1946 la Sur Ocho queda libre de fachada a fachada: 11,9 m medidos en el plano', () => {
  for (const e of [5, 6]) {
    // el medio de la calle y 5,5 m a cada lado, en tres perfiles del plano
    for (const [x, y, nx, ny] of [[5987, 8776, 0.24, 0.97], [6329, 8632, 0.61, 0.8], [6586, 8385, 0.55, 0.83]])
      for (const s of [-11, 0, 11]) expect(dentro([x + s * nx, y + s * ny], plantas(e)), `${e} ${x} ${s}`).toBe(true)
    expect(dentro([6329 + 16 * 0.61, 8632 + 16 * 0.8], plantas(e))).toBe(false)
  }
})

test('en la Sucre, la casa entre x 4201 y x 4221 pierde lo que pasa de la línea norte del plano', () => {
  const casa = [4201, 4850, 4221, 4850, 4221, 4902, 4201, 4902]
  const datos = { vertices: casa, techos: [[0, 4]], vida: [[5, 6]], paletas: [1] }
  const [c] = heredadasEnHitos(datos, 6, { plantas: reservasDeEpoca(6), zonas: [] })
  expect(c.i).toBe(0)
  expect(dentro([4211, 4900], plantas(5))).toBe(true)
  expect(dentro([4211, 4893], plantas(5))).toBe(false)
})

test('ningún árbol generado queda sobre un claro, en ninguna época que lo tenga', () => {
  const arbol = { x: 5987, y: 8776, nace: 5, muere: 6 }
  const r = despejarArbolado([{ arboles: [arbol] }], [arbol], 5, reservasDeEpoca(5))
  expect(r.manzanas[0].arboles).toEqual([])
  expect(r.arboles).toEqual([])
})
