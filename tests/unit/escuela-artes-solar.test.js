import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { MARCAS } from '../../src/marcas-datos.js'
import { CONTORNO_37_PX } from '../../src/hitos/datos/el-cuno.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'

// La marca de la Escuela de Artes Plásticas (#604, #610) iba en el centro del bloque n.º 37 de Razetti, y ese punto
// cae en el patio de la manzana del modelo: las casas genéricas la rodean por el oeste, el sur y el este desde 1772,
// y el centro nunca tuvo techo (ni antes ni después de suprimir los hitos de El Cuño). tools/solares-vacios.mjs salía
// con 1 en 1936 y 1946. No es un baldío (el DCN pinta la manzana entera edificada): la marca va sobre la fila de casas
// del oeste, dentro del bloque n.º 37. Sin los datos generados, que los tests unitarios no tienen, la casa medida
// queda escrita en docs/el-cuno-georreferencia.json (escuela1936) con el sha256 del ciudad.pak de donde salió.
const leer = (ruta) => JSON.parse(readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8'))
const GEO = leer('docs/el-cuno-georreferencia.json')
const ID = 'escuela-artes-plasticas-cuno'
const marca = MARCAS.find((m) => m.id === ID)

describe('la marca de la Escuela de Artes Plásticas, sobre un techo (#604)', () => {
  test('cae sobre la casa genérica medida, en pie en 1936 y 1946', () => {
    // Arrange
    const { casa } = GEO.escuela1936
    // Act
    const dentro = puntoEnPoligono([marca.x, marca.y], casa.huella_px)
    // Assert
    expect(dentro).toBe(true)
    expect(casa.epocasEnPie).toEqual(expect.arrayContaining([5, 6]))
    expect(GEO.escuela1936.pak_sha256).toMatch(/^[0-9a-f]{64}$/)
  })

  test('sigue dentro del bloque n.º 37 del cuartel de 1911', () => {
    expect(puntoEnPoligono([marca.x, marca.y], CONTORNO_37_PX)).toBe(true)
  })

  test('el centro del bloque, donde estaba, queda fuera de la casa: es el patio de la manzana', () => {
    // Arrange
    const { casa, centroAnterior_px } = GEO.escuela1936
    // Act
    const enCasa = puntoEnPoligono(centroAnterior_px, casa.huella_px)
    // Assert
    expect(enCasa).toBe(false)
    expect([marca.x, marca.y]).not.toEqual(centroAnterior_px)
  })

  test.each([1936, 1946])('el límite R9 de %i da el punto nuevo y sigue como hito pendiente', (año) => {
    // Arrange
    const r9 = leer(`specs/reglas/limites-${año}.json`).marcas.filter((l) => l.regla === 'R9' && l.elemento === ID)
    // Act
    const [limite] = r9
    // Assert
    expect(r9).toHaveLength(1)
    expect(limite.tipo).toBe('hito pendiente')
    expect(limite.evidencia).toMatch(`[${marca.x}, ${marca.y}]`)
  })
})
