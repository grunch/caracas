import { describe, test, expect } from 'vitest'
import { plazaCandelaria } from '../../src/hitos/datos/plazas-historicas.js'
import { HITOS } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono, zonasDeSupresion } from '../../src/hitos/suprimir.js'
import CALLES_1772 from '../../tools/geo/referencias/1772-calles-1936.json' with { type: 'json' }

// #967: en 1772 la losa de 1936 tapaba 73 m de la calle del oeste, con un escalón de piedra, y una cuña de pasto la
// separaba de la fachada de la iglesia. El plano de 1772 la cerca con trazos entre las dos calles, la iglesia y las casas.
const DE_TIERRA = [1, 2]
const CALZADA_M = 4 // media calzada a cada lado del eje, como tools/techos-en-calzada-1772.mjs
const METRO = 0.5
const viva = (p, e) => p.nace <= e && (!p.muere || e < p.muere)
const ETAPAS = hitosConPlanta().filter((h) => h.id === 'plaza-candelaria')
const plantas = (e) => ETAPAS.filter((h) => viva(h, e)).flatMap((h) => h.planta)
const partes = (e) => plazaCandelaria.partes.filter((p) => viva(p, e))
const dentro = (p, e) => plantas(e).some((q) => puntoEnPoligono(p, q))

/** Puntos cada metro a lo largo de los ejes de 1772, corridos `lado` metros a su derecha. */
function puntosDeCalle(lado) {
  return CALLES_1772.tramos.filter((t) => t.medible).flatMap(({ puntos }) => puntos.slice(1).flatMap(([x1, y1], i) => {
    const [x0, y0] = puntos[i]
    const largo = Math.hypot(x1 - x0, y1 - y0)
    const [ux, uy] = [(x1 - x0) / largo, (y1 - y0) / largo]
    const pasos = Math.floor(largo * METRO)
    return Array.from({ length: pasos + 1 }, (_, k) => [x0 + (ux * k - uy * lado) / METRO, y0 + (uy * k + ux * lado) / METRO])
  }))
}

describe('la plaza de tierra de La Candelaria, 1772 y 1843 (#967)', () => {
  test('no tapa la calzada de ninguna calle de 1772', () => {
    for (const lado of [-CALZADA_M, 0, CALZADA_M]) {
      expect(puntosDeCalle(lado).filter((p) => dentro(p, 1)), `a ${lado} m del eje`).toEqual([])
    }
  })

  test('es suelo a ras que sigue el terreno, sin la losa con escalón', () => {
    for (const e of DE_TIERRA) expect(partes(e).map((p) => p.tipo), `${e}`).toEqual(['suelo'])
  })

  test('llega a la fachada de la iglesia: no queda pasto entre las dos', () => {
    const { x, y, eje: [ex, ey] } = HITOS.find((h) => h.id === 'candelaria')
    const n = Math.hypot(ex, ey)
    for (const e of DE_TIERRA) {
      for (let m = 1; m <= 30; m++) {
        for (let b = -12; b <= 12; b++) { // a todo lo ancho de las naves
          const p = [x - (ex * m + ey * b) / n / METRO, y - (ey * m - ex * b) / n / METRO]
          expect(dentro(p, e), `a ${m} m de la fachada y ${b} del eje en ${e}`).toBe(true)
        }
      }
    }
  })

  test('el suelo que se dibuja y la reserva cubren la planta', () => {
    for (const e of DE_TIERRA) {
      const zonas = zonasDeSupresion([plazaCandelaria]).filter((z) => z.desde <= e && (!z.hasta || e < z.hasta)).map((z) => z.poligono)
      expect(zonas).toEqual(plantas(e))
      const area = partes(e)[0].triangulos.reduce((s, [[a0, b0], [a1, b1], [a2, b2]]) => s + Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2, 0)
      const areaPx = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y }, 0)) / 2
      expect(area).toBeCloseTo(plantas(e).reduce((s, p) => s + areaPx(p), 0) * METRO ** 2, 0)
    }
  })

  test('desde 1889 sigue el jardín del cuadro de 1936', () => {
    for (const e of [3, 4, 5, 6]) expect(partes(e)).toEqual([expect.objectContaining({ tipo: 'terraza', piso: 'jardin' })])
  })
})
