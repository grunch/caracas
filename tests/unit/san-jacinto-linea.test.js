import { describe, test, expect } from 'vitest'
import { sanJacinto } from '../../src/hitos/datos/san-jacinto.js'
import { plazaVenezolano } from '../../src/hitos/datos/plaza-venezolano.js'
import { compartenArea } from '../../src/hitos/suprimir.js'
import { frentesDeHito } from '../../tools/alineacion-hitos-lib.mjs'
import { tramosDibujables } from '../../tools/calles-epoca-lib.mjs'
import CALLES_1772 from '../../tools/geo/referencias/1772-calles-1936.json' with { type: 'json' }

// #966: el conjunto dominico estaba 13 m detrás de la línea de la calle del norte y 3,7 m delante de la del este, y en
// el hueco del norte quedaban seis restos de casas (techos 3203 a 3208 de datos-2026-12-21-c00660c).
const CALLE_NORTE = 'L1772-0050:X1772-0094-X1772-0110'
const CALLE_ESTE = 'L1772-0019:X1772-0109-X1772-0110'
// a qué distancia del eje de cada calle están las casas del mismo frente, medido con tools/alineacion-hitos.mjs
const LINEA_NORTE_M = 4.6
const LINEA_ESTE_M = 15.6
const TOLERANCIA_M = 0.5 // la de R3
const METRO = 0.5
const RESTOS = [
  [[9519.3, 7079.4], [9545.4, 7084.9], [9544.3, 7090.9], [9518.0, 7085.3]],
  [[9519.3, 7079.4], [9518.0, 7085.3], [9468.9, 7074.7], [9470.1, 7068.9]],
  [[9470.1, 7068.9], [9468.9, 7074.7], [9433.3, 7067.1], [9434.3, 7061.2]],
  [[9481.1, 7071.2], [9434.3, 7061.2], [9435.4, 7055.2], [9482.3, 7065.3]],
  [[9481.1, 7071.2], [9482.3, 7065.3], [9519.9, 7073.3], [9518.6, 7079.2]],
  [[9518.6, 7079.2], [9519.9, 7073.3], [9546.4, 7079.0], [9545.4, 7084.9]],
]

describe('San Jacinto da a sus dos calles (#966)', () => {
  const frentes = frentesDeHito({ poligonos: sanJacinto.planta, triangulos: [], ejes: tramosDibujables(CALLES_1772), metro: METRO })
  const alEje = (tramo) => frentes.find((f) => f.tramo === tramo)?.hitoM

  test('el claustro llega a la línea de fachada de la calle del norte', () => {
    expect(Math.abs(alEje(CALLE_NORTE) - LINEA_NORTE_M)).toBeLessThanOrEqual(TOLERANCIA_M)
  })

  test('el claustro no se sale de la línea de la calle del este', () => {
    expect(Math.abs(alEje(CALLE_ESTE) - LINEA_ESTE_M)).toBeLessThanOrEqual(TOLERANCIA_M)
  })

  test('la reserva se lleva los restos de casas que tapaban el frente', () => {
    RESTOS.forEach((resto, i) => {
      expect(sanJacinto.suprime.some((zona) => compartenArea(resto, zona)), `techo ${3203 + i}`).toBe(true)
    })
  })

  test('no pisa la plaza de San Jacinto', () => {
    const plaza = plazaVenezolano.plantaPorEpoca[0].poligonos
    for (const zona of sanJacinto.suprime) for (const p of plaza) expect(compartenArea(zona, p)).toBe(false)
  })
})
