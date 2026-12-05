import { describe, test, expect } from 'vitest'
import { MARCAS } from '../../src/marcas-datos.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'

// #565 y #566: el rótulo del Ministerio de Hacienda caía sobre un baldío de 1889 a 1946. El hito del convento muere
// en 1889 y las casas genéricas de la cuadra se heredan de 1772, cuando el convento ocupaba el solar: nada lo
// volvía a edificar. Lo que se exige acá es que en cada una de esas épocas el punto de la marca caiga en la planta o
// el recinto de un hito en pie (sin los datos generados, que los tests unitarios no tienen; la medición con las
// casas es tools/solares-vacios.mjs).
const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)

describe('#565: la esquina noreste de Carmelitas no queda baldía', () => {
  const marca = MARCAS.find((m) => m.id === 'carmelitas')
  const punto = [marca.x, marca.y]
  const etapas = hitosConPlanta()

  test.each([3, 4, 5, 6].map((e) => [AÑOS_DE_EPOCA[e], e]))('en %i el punto de la marca cae en un hito en pie', (_, e) => {
    // Arrange
    const vivos = etapas.filter((h) => enPie(h, e))
    // Act
    const debajo = vivos.filter((h) => [...h.planta, ...(h.suprime ?? [])].some((p) => puntoEnPoligono(punto, p)))
    // Assert
    expect(debajo.map((h) => h.id)).not.toEqual([])
  })

  test('el hito que la representa no se superpone con el convento: nace cuando él muere', () => {
    const convento = HITOS.find((h) => h.id === 'carmelitas')
    const representan = etapas.filter((h) => h.id !== 'carmelitas' && [...h.planta, ...(h.suprime ?? [])].some((p) => puntoEnPoligono(punto, p)))
    expect(representan.length).toBeGreaterThan(0)
    for (const h of representan) expect(h.nace).toBeGreaterThanOrEqual(convento.muere)
  })
})
