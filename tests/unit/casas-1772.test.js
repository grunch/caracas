// Cuántas casas lleva una manzana de 1772 (#974, R6 de specs/13): crece desde la plaza sin saltos hasta la media de la
// parroquia Catedral, y nunca parte un solar en casas imposibles.
import { describe, expect, test } from 'vitest'
import { ANCHO_CALLE_1772_M, CASAS_CATEDRAL, RETIRO_CALLE_1772_M, RETIRO_EJES_M, casasDeManzana1772, cantidadPorDistancia } from '../../tools/manzanas-1772-lib.mjs'

const AREA = 13000 // m² de una manzana del damero
const ids = Array.from({ length: 40 }, (_, i) => `U${i}`)
const media = (d) => ids.reduce((s, id) => s + casasDeManzana1772({ id, distancia: d, areaM2: AREA }), 0) / ids.length

describe('casasDeManzana1772', () => {
  test('conserva las casonas de la primera corona', () => {
    for (const d of [110, 140, 169]) expect(Math.abs(media(d) - 9)).toBeLessThanOrEqual(1)
  })

  test('sube sin saltos y no vuelve a bajar', () => {
    const medias = [120, 170, 220, 280, 340, 400, 460, 520, 700, 1000, 1400].map(media)
    medias.slice(1).forEach((m, i) => {
      expect(m).toBeGreaterThanOrEqual(medias[i] - 0.5)
      expect(m - medias[i]).toBeLessThanOrEqual(5)
    })
  })

  test('llega a la media documentada y se queda ahí', () => {
    for (const d of [500, 900, 1400]) expect(Math.abs(media(d) - CASAS_CATEDRAL)).toBeLessThan(1)
  })

  test('una manzana chica lleva menos casas, y un retazo una sola', () => {
    expect(casasDeManzana1772({ id: 'V', distancia: 900, areaM2: 3000 })).toBeLessThan(14)
    expect(casasDeManzana1772({ id: 'V', distancia: 900, areaM2: 150 })).toBe(1)
  })

  test('es reproducible y varía de una manzana a otra', () => {
    const m = { id: 'U7', distancia: 600, areaM2: AREA }
    expect(casasDeManzana1772(m)).toBe(casasDeManzana1772({ ...m }))
    expect(new Set(ids.map((id) => casasDeManzana1772({ ...m, id }))).size).toBeGreaterThan(2)
  })

  test('las demás épocas siguen con su propia cuenta', () => {
    expect(cantidadPorDistancia(253, 'U1772-0079')).toBe(29)
  })
})

describe('el ancho de las calles de 1772 (#970)', () => {
  test('entre fachadas quedan las diez varas de Cisneros: 8,4 m', () => {
    expect(ANCHO_CALLE_1772_M).toBe(8.4)
    expect(2 * (RETIRO_EJES_M + RETIRO_CALLE_1772_M)).toBeCloseTo(ANCHO_CALLE_1772_M, 6)
  })
})
