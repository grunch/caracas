import { expect, test } from 'vitest'
import { reservasDeEpoca, unidadesDeClaros, clarosDeEpoca } from '../../tools/claros-viales.mjs'
import { despejarArbolado } from '../../tools/ramal-palo-grande.mjs'
import { heredadasEnHitos } from '../../tools/heredadas-hitos-lib.mjs'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'

const METRO = 0.5
const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const dentro = (p, plantas) => plantas.some((a) => puntoEnPoligono(p, a))
const plantas = (epoca) => reservasDeEpoca(epoca).flatMap((r) => r.planta)

test('cada claro rige solo en su época: los caminos de 1843 y 1889, y las calles de 1936 también en 1946', () => {
  const ids = (e) => clarosDeEpoca(e).map((c) => c.id)
  expect(ids(1)).toEqual([])
  expect(ids(2)).toEqual(['camino-la-vega-1843'])
  expect(ids(3)).toEqual(['camino-viejo-la-guaira-1889'])
  expect(ids(4)).toEqual([])
  expect(ids(5)).toEqual(['sur-ocho', 'sucre-cutira', 'sucre-el-nacimiento', 'sucre-diego-de-losada',
    'san-lorenzo-san-luis', 'plaza-lopez', 'socarras', 'na-romualda-alcabala', 'puente-anauco', 'cano-amarillo', 'camino-nuevo', 'paguita',
    'puente-trinidad', 'panteon', 'las-pelaez-regeneracion', 'puerto-escondido-los-angelitos', 'los-angelitos-jesus', 'jesus',
    'jesus-la-garita', 'guanabano-amadores', 'plaza-la-pastora-sur', 'templo-la-pastora', 'la-pastora-torrero', 'negro-primero-la-natividad'])
  expect(ids(6)).toEqual(ids(5))
})

test('cada claro dice qué plano lo dibuja y dónde se leyó', () => {
  for (const e of [2, 3, 5]) for (const c of clarosDeEpoca(e)) {
    expect(c.evidencia.length, c.id).toBeGreaterThan(60)
    expect(c.motivo, c.id).toMatch(/#2(69|70|74|75)/)
  }
})

// La apertura con las manzanas reales es de Python: tools/geo/tests/test_claros_viales.py.
test('el camino de La Vega y el final del de La Guaira llegan al generador como vías que cubren lo leído', () => {
  const cubre = (e, puntos) => {
    const u = unidadesDeClaros(e)
    expect(u.every((c) => c.via)).toBe(true)
    for (const p of puntos) expect(dentro(p, u.map((c) => c.poligono)), String(p)).toBe(true)
  }
  cubre(2, [[6476, 8454], [6586, 8401], [6646, 8361]])
  cubre(3, [[7850, 4220]])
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
