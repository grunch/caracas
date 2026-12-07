import { describe, test, expect } from 'vitest'
import { BALDOSAS_DEL_CENTRO, MARGEN_CENTRO_M, RUTA_PAK_DEL_CENTRO, esDelCentro, cajaDelCentro } from '../../src/ciudad-centro.js'
import { LADO_BALDOSA_M, repartirEnBaldosas } from '../../src/baldosas.js'

describe('el centro de la ciudad: las cuatro baldosas que rodean la plaza (#614, fase 3.2)', () => {
  test('son las cuatro baldosas que tocan el origen, y `esDelCentro` las reconoce por su id', () => {
    // Arrange: una casa en cada cuadrante junto a la plaza y una lejos
    const casas = [[10, 10], [-10, 10], [10, -10], [-10, -10], [900, 10]].map((centro) => ({ huella: true, centro }))

    // Act
    const ids = repartirEnBaldosas(casas).map((b) => b.id)

    // Assert
    expect(ids.filter(esDelCentro).sort()).toEqual([...BALDOSAS_DEL_CENTRO].sort())
    expect(esDelCentro('1,0')).toBe(false)
    expect(BALDOSAS_DEL_CENTRO).toHaveLength(4)
  })

  test('el pak del centro vive junto al de la ciudad', () => {
    expect(RUTA_PAK_DEL_CENTRO).toBe('datos/ciudad-centro.pak')
  })

  test('la caja del recorte, en píxeles del plano: las cuatro baldosas más el margen de las vecinas', () => {
    // Act
    const caja = cajaDelCentro({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })

    // Assert
    const medio = (LADO_BALDOSA_M + MARGEN_CENTRO_M) / 0.5
    expect(caja).toEqual([8968.2 - medio, 6839 - medio, 8968.2 + medio, 6839 + medio])
  })

  test('el margen cubre con holgura lo que mira una casa de sus vecinas (con 32 m ya salen idénticas)', () => {
    expect(MARGEN_CENTRO_M).toBeGreaterThanOrEqual(64)
  })

  test('la caja no se sale de la hoja', () => {
    expect(cajaDelCentro({ ancho: 1000, alto: 800, metro: 1, plaza: [100, 700] })).toEqual([0, 124, 676, 800])
  })
})
