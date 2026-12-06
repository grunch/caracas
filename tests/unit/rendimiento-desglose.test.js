import { describe, expect, test } from 'vitest'
import { desglosarCuadro, resumirGeometria } from '../../tools/rendimiento/rendimiento-lib.mjs'

describe('desglosarCuadro', () => {
  // un cuadro de 1000 triángulos y 10 llamadas: 600 y 6 del pase principal, 400 y 4 del de sombras
  const todo = { t: 1000, c: 10 }
  const sinSombras = { t: 600, c: 6 }

  test('separa el pase principal del de sombras en el total', () => {
    // Act
    const { total } = desglosarCuadro({ todo, sinSombras, sinCada: [] })

    // Assert
    expect(total).toEqual({
      triangulos: 1000, llamadas: 10,
      principal: { triangulos: 600, llamadas: 6 },
      sombras: { triangulos: 400, llamadas: 4 },
    })
  })

  test('atribuye a cada categoría lo que deja de dibujarse al esconderla, por pase', () => {
    // Arrange: sin los árboles el cuadro baja a 300 (200 del principal); sin el suelo, a 900 (500 del principal)
    const sinCada = [
      { categoria: 'arboles', conSombras: { t: 300, c: 4 }, sinSombras: { t: 200, c: 3 } },
      { categoria: 'suelo', conSombras: { t: 900, c: 9 }, sinSombras: { t: 500, c: 5 } },
    ]

    // Act
    const { categorias } = desglosarCuadro({ todo, sinSombras, sinCada })

    // Assert
    expect(categorias.arboles).toEqual({
      principal: { triangulos: 400, llamadas: 3 },
      sombras: { triangulos: 300, llamadas: 3 },
    })
    expect(categorias.suelo).toEqual({
      principal: { triangulos: 100, llamadas: 1 },
      sombras: { triangulos: 0, llamadas: 0 },
    })
  })

  test('suma las piezas de la escena que comparten categoría', () => {
    // Arrange: dos objetos sueltos de la misma categoría
    const sinCada = [
      { categoria: 'otros', conSombras: { t: 990, c: 9 }, sinSombras: { t: 590, c: 5 } },
      { categoria: 'otros', conSombras: { t: 980, c: 9 }, sinSombras: { t: 590, c: 6 } },
    ]

    // Act
    const { categorias } = desglosarCuadro({ todo, sinSombras, sinCada })

    // Assert
    expect(categorias.otros).toEqual({
      principal: { triangulos: 20, llamadas: 1 },
      sombras: { triangulos: 10, llamadas: 1 },
    })
  })

  test('no devuelve entradas para lo que no dibuja nada', () => {
    // Arrange: esconderla no cambia el cuadro
    const sinCada = [{ categoria: 'cielo', conSombras: todo, sinSombras }]

    // Act
    const { categorias } = desglosarCuadro({ todo, sinSombras, sinCada })

    // Assert
    expect(categorias).toEqual({})
  })
})

describe('resumirGeometria', () => {
  const MB = 1048576

  test('suma los bytes de cada atributo por categoría y por nombre', () => {
    // Arrange: 1 MB de posiciones y medio de normales en bytes
    const atributos = [
      { categoria: 'casas', nombre: 'position', cuenta: MB / 12, porElemento: 3, bytesPorValor: 4 },
      { categoria: 'casas', nombre: 'normal', cuenta: MB / 6, porElemento: 3, bytesPorValor: 1 },
      { categoria: 'hitos', nombre: 'position', cuenta: MB / 4, porElemento: 4, bytesPorValor: 2 },
    ]

    // Act
    const resumen = resumirGeometria(atributos)

    // Assert
    expect(resumen.casas).toEqual({ MB: 1.5, atributos: { position: 1, normal: 0.5 }, supuestos: 0 })
    expect(resumen.hitos).toEqual({ MB: 2, atributos: { position: 2 }, supuestos: 0 })
  })

  test('junta los atributos del mismo nombre de varias mallas de la categoría', () => {
    // Arrange: dos baldosas
    const atributos = [
      { categoria: 'casas', nombre: 'aTecho', cuenta: MB / 16, porElemento: 4, bytesPorValor: 4 },
      { categoria: 'casas', nombre: 'aTecho', cuenta: MB / 16, porElemento: 4, bytesPorValor: 4 },
    ]

    // Act
    const resumen = resumirGeometria(atributos)

    // Assert
    expect(resumen.casas.atributos.aTecho).toBe(2)
  })

  test('supone 4 bytes por valor cuando no se sabe, y cuenta cuántos supuso', () => {
    // Arrange: un atributo que soltó su arreglo sin dejar anotado su tipo
    const atributos = [{ categoria: 'hitos', nombre: 'aUv', cuenta: MB / 8, porElemento: 2, bytesPorValor: null }]

    // Act
    const resumen = resumirGeometria(atributos)

    // Assert
    expect(resumen.hitos).toEqual({ MB: 1, atributos: { aUv: 1 }, supuestos: 1 })
  })

  test('sin atributos, un resumen vacío', () => {
    expect(resumirGeometria([])).toEqual({})
  })
})
