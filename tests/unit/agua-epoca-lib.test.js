import { describe, expect, test } from 'vitest'
import { coberturaDeAgua, cuerposDeAgua, intercalar, unirCajas } from '../../tools/agua-epoca-lib.mjs'

const CAJA = [0, 0, 40, 40]
const suma = (campo) => campo.reduce((a, b) => a + b, 0)

describe('el agua de una época en texeles', () => {
  test('cuenta lo que cubre de cada texel, también a medias', () => {
    // Arrange: 10 × 10 texeles de 4 px; una franja de 6 px de ancho que cruza de norte a sur
    const franja = [[[10, 0], [16, 0], [16, 40], [10, 40]]]
    // Act
    const campo = coberturaDeAgua([franja], CAJA, 10, 10)
    // Assert
    expect([...campo.slice(0, 5)]).toEqual([0, 0, 0.5, 1, 0])
    expect(suma(campo)).toBeCloseTo((6 * 40) / 16, 5)
  })

  test('el hueco de un cuerpo queda seco y dos cuerpos encimados no pasan de 1', () => {
    const conIsla = [[[0, 0], [40, 0], [40, 40], [0, 40]], [[12, 12], [28, 12], [28, 28], [12, 28]]]
    const campo = coberturaDeAgua([conIsla, [[[0, 0], [8, 0], [8, 8], [0, 8]]]], CAJA, 10, 10)
    expect(campo[5 * 10 + 5]).toBe(0)
    expect(campo[0]).toBe(1)
  })

  test('dos cuerpos encimados cuentan una vez; dos separados en el mismo texel, los dos', () => {
    const medio = [[[0, 0], [2, 0], [2, 40], [0, 40]]]
    expect(coberturaDeAgua([medio, medio], CAJA, 10, 10)[0]).toBeCloseTo(0.5, 5)
    const orillas = [[[[0, 0], [1, 0], [1, 40], [0, 40]]], [[[3, 0], [4, 0], [4, 40], [3, 40]]]]
    expect(coberturaDeAgua(orillas, CAJA, 10, 10)[0]).toBeCloseTo(0.5, 5)
  })

  test('lo que se sale de la caja se recorta sin error', () => {
    const campo = coberturaDeAgua([[[[-100, 16], [200, 16], [200, 20], [-100, 20]]]], CAJA, 10, 10)
    expect(suma(campo)).toBeCloseTo(10, 5)
    expect(campo[4 * 10]).toBe(1)
  })

  test('las calles y el agua van cada una en su canal', () => {
    expect([...intercalar(Uint8Array.of(7, 255, 9), [0, 1, 0.51])]).toEqual([7, 0, 0, 255, 255, 0, 9, 128, 0])
  })

  test('una referencia incompleta o con coordenadas rotas es un error claro', () => {
    const buena = { caja: CAJA, lecho: [[[[0, 0], [1, 0], [1, 1]]]], agua_1936: [] }
    expect(cuerposDeAgua(buena)).toHaveLength(1)
    expect(() => cuerposDeAgua({ ...buena, lecho: undefined })).toThrow(/falta lecho/)
    expect(() => cuerposDeAgua({ ...buena, lecho: [[[[0, 0], [1, 'x'], [1, 1]]]] })).toThrow(/coordenada/)
  })

  test('la caja cubre las calles y el agua', () => {
    expect(unirCajas([5, 5, 10, 20], [0, 8, 7, 30])).toEqual([0, 5, 10, 30])
  })
})
