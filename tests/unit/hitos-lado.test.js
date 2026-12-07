import { describe, test, expect } from 'vitest'
import { ladoDeBaldosasDeHitos, datosDeHitos } from '../../src/hitos-pedido.js'
import { LADO_BALDOSA_HITOS_M, repartirHitosEnBaldosas } from '../../src/hitos/baldosas-hitos.js'
import { LADO_BALDOSA_M } from '../../src/baldosas.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const PLANO = { ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] }

describe('el lado de las baldosas de los hitos (#614, fase 1.5)', () => {
  test('los hitos van en baldosas más grandes que las casas: menos llamadas de dibujo', () => {
    expect(LADO_BALDOSA_HITOS_M).toBeGreaterThan(LADO_BALDOSA_M)
    expect(ladoDeBaldosasDeHitos(false)).toBe(LADO_BALDOSA_HITOS_M)
  })

  test('el juego de 1946 (El Silencio) sigue en las de las casas: su detalle se elige por baldosa (src/hitos/detalle.js)', () => {
    expect(ladoDeBaldosasDeHitos(true)).toBe(LADO_BALDOSA_M)
  })

  test('los hitos de siempre quedan en menos baldosas que con el lado de las casas, con los mismos triángulos', { timeout: 60_000 }, () => {
    // Act
    const datos = datosDeHitos(PLANO)
    const chicas = repartirHitosEnBaldosas(datos, LADO_BALDOSA_M)

    // Assert
    expect(datos.baldosas.length).toBeLessThan(chicas.baldosas.length / 2)
    expect(datos.indicesPorBaldosa.length).toBe(chicas.indices.length)
  })
})
