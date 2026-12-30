import { describe, expect, it } from 'vitest'
import { ejesDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { EJE_LA_PASTORA } from '../../src/hitos/datos/tranvia-la-pastora.js'
import { reservasDeEpoca } from '../../tools/claros-viales.mjs'
import { heredadasEnHitos } from '../../tools/heredadas-hitos-lib.mjs'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'

// docs/tranvias-dcn.md § Las líneas anteriores a Sosa
const METRO = 0.5
const RIEL_M = 0.7 // del eje a la cara de fuera de un riel
const EJES = { ...ejesDCN, pastora: EJE_LA_PASTORA }

// Los puntos del eje cada metro que cumplen `dentro` (px), con los dos rieles.
function rieles(eje, dentro) {
  return eje.slice(1).flatMap(([c, d], i) => {
    const [a, b] = eje[i], n = Math.hypot(c - a, d - b), r = RIEL_M / METRO
    const pasos = Array.from({ length: Math.floor((n * METRO) / 1) + 1 }, (_, k) => k / METRO)
    return pasos.map((s) => [a + ((c - a) * s) / n, b + ((d - b) * s) / n]).filter(dentro)
      .flatMap((p) => [-r, 0, r].map((l) => [p[0] - (l * (d - b)) / n, p[1] + (l * (c - a)) / n]))
  })
}
const distancia = ([x, y], eje) => Math.min(...eje.slice(1).map(([c, d], i) => {
  const [a, b] = eje[i], [dx, dy] = [c - a, d - b]
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(a + dx * t - x, b + dy * t - y)
})) * METRO
const caja = (x0, y0, x1, y1) => ([x, y]) => x > x0 && x < x1 && y > y0 && y < y1

describe('las calles que tapaban las líneas anteriores a Sosa (#274)', () => {
  // [calle, eje, tramo donde el DCN dibuja la calle libre y el modelo ponía casas]
  const CALLES = [
    ['Puente Trinidad', 'vargas', caja(9290, 5615, 9320, 5682)],
    ['Panteón', 'vargas', caja(9340, 5190, 9390, 5422)],
    ['Las Peláez–Regeneración', 'hierro', caja(9460, 9150, 9480, 9230)],
    ['Puerto Escondido–Los Angelitos', 'oeste', caja(7592, 7700, 7800, 7800)],
    ['Los Angelitos–Pilita–Jesús', 'oeste', caja(7160, 7750, 7530, 8060)],
    ['Jesús–La Garita', 'paraiso', caja(7100, 8064, 7170, 8318)],
    ['Guanábano–Amadores', 'pastora', caja(8405, 5200, 8465, 5260)],
    ['al sur de la Plaza La Pastora', 'pastora', caja(8095, 5000, 8142, 5030)],
    ['al oeste del templo de La Pastora', 'pastora', caja(8059, 4832, 8079, 4899)],
    ['Templo de La Pastora–Torrero', 'pastora', caja(7970, 4612, 8060, 4830)],
    ['Negro Primero–La Natividad', 'pastora', caja(7550, 4500, 7774, 4600)],
  ]
  for (const epoca of [5, 6]) {
    it(`en la época ${epoca} el generador deja libre la calle bajo los rieles`, () => {
      const libre = reservasDeEpoca(epoca).flatMap((r) => r.planta)
      for (const [calle, eje, dentro] of CALLES) {
        const puntos = rieles(EJES[eje], dentro)
        expect(puntos.length, calle).toBeGreaterThan(60)
        expect(puntos.filter((p) => !libre.some((q) => puntoEnPoligono(p, q))), calle).toEqual([])
      }
    })
  }

  it('una casa heredada atravesada en cada calle se recorta en 1936 y 1946, y en ninguna época anterior', () => {
    for (const [calle, eje, dentro] of CALLES) {
      const [[x, y]] = rieles(EJES[eje], dentro).slice(31)
      const casa = { vertices: [x - 12, y - 12, x + 12, y - 12, x + 12, y + 12, x - 12, y + 12], techos: [[0, 4]], paletas: [1] }
      const recorta = (epoca) => heredadasEnHitos({ ...casa, vida: [[1, epoca]] }, epoca, { plantas: reservasDeEpoca(epoca), zonas: [] }).length
      expect([2, 3, 4, 5, 6].map(recorta), calle).toEqual([0, 0, 0, 1, 1])
    }
  })
})

describe('los ejes van por el centro de la calle del DCN y no sobre sus casas (#274)', () => {
  // El medio entre las dos líneas de la calle, en perfiles perpendiculares del mosaico de 1936.
  const CENTROS = {
    vargas: [[9301.7, 5664.2], [9305.7, 5640.6], [9394.9, 5148.4], [9401.5, 5113.5], [9405.4, 5093.9]],
    parque: [[10418.5, 7537.8], [10516.4, 7558], [10739.1, 7604.1], [10856.6, 7628.4], [10935.1, 7643.8]],
    sur: [[8785.9, 7239.7], [8776.2, 7288.8], [8767.8, 7327.9], [8757.7, 7368.9], [8737.4, 7479.7]],
    oeste: [[7760.2, 7778], [7690.5, 7759.9], [7511.5, 7769], [7418.4, 7841.2], [7333.6, 7909.8], [7260.6, 7966.7], [7197.3, 8015.7]],
    paraiso: [[7150.7, 8120.1], [7141.4, 8167.1], [7121.7, 8261.1], [7102.9, 8356.4], [7091.5, 8444.4], [7066.5, 8622.7]],
    pastora: [[8424.8, 5233.2], [8145.2, 5032.2], [8044.5, 4791.7], [8024.2, 4739.5], [7988.2, 4648.4], [7717.1, 4557.3], [7666.2, 4549.5], [7618.9, 4541.2]],
  }
  for (const [nombre, centros] of Object.entries(CENTROS)) {
    it(`${nombre}: a menos de un metro del medio de la calle`, () => {
      for (const c of centros) expect(distancia(c, EJES[nombre]), `${c}`).toBeLessThan(1)
    })
  }

  it('no entra en las cuadras que el plano dibuja edificadas', () => {
    // Las esquinas de las cuadras, por dentro de su línea.
    const CUADRAS = [
      ['vargas', 'al oeste del Panteón', [[9330, 5210], [9373, 5210], [9348, 5345], [9330, 5345]]],
      ['vargas', 'al norte del callejón V', [[9330, 5090], [9395, 5090], [9383, 5160], [9330, 5145]]],
      ['parque', 'Monroy–Misericordia', [[10720, 7560], [10950, 7560], [10950, 7635], [10720, 7590]]],
      ['sur', 'al este de San Francisco', [[8800, 7235], [8840, 7235], [8840, 7400], [8772, 7355]]],
      ['sur', 'Pajaritos–La Palma', [[8752, 7460], [8790, 7466], [8790, 7600], [8722, 7600]]],
      ['oeste', 'Pilita–Jesús', [[7440, 7838], [7440, 7900], [7205, 8025], [7300, 7950]]],
      ['pastora', 'al este de la calle de Torrero', [[8022, 4695], [8060, 4695], [8060, 4780], [8054, 4775]]],
      ['pastora', 'al sur de la Plaza La Pastora', [[8080, 5031], [8130, 5034], [8125, 5100], [8075, 5100]]],
      ['pastora', 'al este de La Natividad', [[7605, 4556], [7685, 4568], [7680, 4600], [7600, 4600]]],
    ]
    for (const [eje, cuadra, poligono] of CUADRAS) {
      expect(rieles(EJES[eje], () => true).filter((p) => puntoEnPoligono(p, poligono)), cuadra).toEqual([])
    }
  })
})
