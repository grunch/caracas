import { describe, expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { valoresDelPresupuesto, presupuestoDeEpoca, compararConPresupuesto } from '../../tools/rendimiento/rendimiento-lib.mjs'

const REAL = JSON.parse(readFileSync(new URL('../../tools/rendimiento/presupuesto.json', import.meta.url), 'utf8'))

describe('lo que el presupuesto mira además del centro (#614)', () => {
  test('lee de la medición la vista del valle y la VRAM estimada', () => {
    // Arrange
    const medicion = {
      cuadro: { valle: { triangulos: 6.7e6, llamadas: 778 } },
      vram: { geometriaMB: 440.5, texturasMB: 551.1 },
    }

    // Act
    const valores = valoresDelPresupuesto(medicion)

    // Assert
    expect(valores).toMatchObject({ triangulosValle: 6.7e6, llamadasValle: 778, vramGeometriaMB: 440.5, vramTexturasMB: 551.1 })
  })

  test('lo que no se midió queda en null', () => {
    expect(valoresDelPresupuesto({})).toMatchObject({ triangulosValle: null, llamadasValle: null, vramGeometriaMB: null, vramTexturasMB: null })
  })
})

describe('presupuestoDeEpoca', () => {
  const presupuesto = {
    topes: { casasMs: 6000, triangulosCentro: 5.4e6 }, metas: { casasMs: 5000, triangulosCentro: 2e6 },
    porEpoca: { 1946: { topes: { triangulosCentro: 6.5e6 }, metas: { triangulosCentro: 2.5e6 } } },
  }

  test('una época con topes propios los pone sobre los generales y conserva los demás', () => {
    // Act
    const de1946 = presupuestoDeEpoca(presupuesto, 1946)

    // Assert
    expect(de1946.topes).toEqual({ casasMs: 6000, triangulosCentro: 6.5e6 })
    expect(de1946.metas).toEqual({ casasMs: 5000, triangulosCentro: 2.5e6 })
  })

  test('una época sin topes propios usa los generales', () => {
    expect(presupuestoDeEpoca(presupuesto, 1772).topes).toEqual(presupuesto.topes)
    expect(presupuestoDeEpoca({ topes: { casasMs: 1 } }, 1946).topes).toEqual({ casasMs: 1 })
  })

  test('no cambia el presupuesto que recibe', () => {
    // Arrange
    const antes = JSON.stringify(presupuesto)

    // Act
    presupuestoDeEpoca(presupuesto, 1946)

    // Assert
    expect(JSON.stringify(presupuesto)).toBe(antes)
  })

  test('la comparación de una medición de 1946 usa sus topes', () => {
    // Arrange: 6,3 M de triángulos pasan el tope de 1946 y no el general
    const medicion = { cuadro: { centro: { triangulos: 6.3e6 } } }

    // Act
    const general = compararConPresupuesto(medicion, presupuesto).find((f) => f.clave === 'triangulosCentro')
    const de1946 = compararConPresupuesto(medicion, presupuestoDeEpoca(presupuesto, 1946)).find((f) => f.clave === 'triangulosCentro')

    // Assert
    expect(general.pasa).toBe(false)
    expect(de1946).toMatchObject({ pasa: true, tope: 6.5e6, meta: 2.5e6 })
  })
})

describe('el presupuesto real', () => {
  test('1946 tiene topes propios de triángulos, llamadas y VRAM', () => {
    expect(Object.keys(REAL.porEpoca[1946].topes)).toEqual(
      expect.arrayContaining(['triangulosCentro', 'triangulosValle', 'llamadasValle', 'vramGeometriaMB', 'vramTexturasMB']),
    )
  })

  test('cada tope de época es una clave que la medición sabe leer, y tiene su meta', () => {
    const conocidas = Object.keys(valoresDelPresupuesto({}))
    for (const [año, { topes, metas }] of Object.entries(REAL.porEpoca)) {
      for (const clave of Object.keys(topes)) {
        expect(conocidas, `${año}: ${clave}`).toContain(clave)
        expect(metas[clave], `${año}: meta de ${clave}`).toBeTypeOf('number')
      }
    }
  })

  test('ninguna meta queda por encima de su tope: la guardia es lo medido, la meta lo que se quiere', () => {
    const juegos = [REAL, ...Object.keys(REAL.porEpoca).map((año) => presupuestoDeEpoca(REAL, Number(año)))]
    for (const { topes, metas } of juegos) {
      for (const [clave, tope] of Object.entries(topes)) expect(metas[clave], clave).toBeLessThanOrEqual(tope)
    }
  })
})
