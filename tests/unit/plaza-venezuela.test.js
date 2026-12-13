import { expect, test } from 'vitest'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { suprimirTechos, zonasDeSupresion } from '../../src/hitos/suprimir.js'
import { HITOS } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { normalizarMarcas, vivaEn, nombreEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'

const id = 'plaza-venezuela'
const coords = crearCoords({ ancho: 18600, alto: 14800, metro: .5, plaza: [8968.2, 6839] })
const plaza = HITOS.find(h => h.id === id)

test('la Plaza Monumental aparece solo en la última época', () => {
  const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find(m => m.id === id)
  expect(MARCAS.find(m => m.id === id)).toMatchObject({ clase: 'espacio', nace: 6 })
  expect([1, 2, 3, 4, 5, 6].filter(e => vivaEn(marca, e))).toEqual([6])
  expect(nombreEn(marca, 6).nombre).toBe('Plaza Monumental')
  expect(lugaresDe([plaza])[0].alias).toContain('Plaza Venezuela')
  expect(FICHAS[id].textos.map(([e]) => e)).toEqual([6])
  expect(FICHAS[id].hoy).toMatch(/Plaza Venezuela.*1954.*1968.*Metro.*2009/)
})

test('la ficha dice que los venados en 1946 son una hipótesis', () => {
  // El panel muestra las dudas de la ficha, no las de la marca (src/fichas.js).
  const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find(m => m.id === id)
  expect(contenidoDeFicha({ marca, ficha: FICHAS[id], epoca: 6 }).dudas).toMatch(/venados en 1946 es una hipótesis/)
})

test('el óvalo queda al este del parque y la calzada se puede recorrer', () => {
  expect(plaza).toMatchObject({ nace: 6, x: 15408, y: 8783 })
  const parque = HITOS.find(h => h.id === 'los-caobos')
  const este = Math.max(...parque.partes[0].triangulos.flat().map(([x]) => parque.x + 2 * x))
  expect(plaza.partes[1].triangulos.length).toBeGreaterThan(0)
  expect(plaza.partes[1].triangulos.flat().every(([x, z]) => plaza.x - 2 * Math.hypot(x, z) > este)).toBe(true)
  expect(plaza.choque).toEqual(plaza.planta)
})

test('la calzada retira la casa del cruce solo desde 1946 y conserva el lote vecino', () => {
  const datos = {
    vertices: [15445, 8766, 15450, 8766, 15450, 8772, 15445, 8772,
      15500, 8726, 15505, 8726, 15505, 8732, 15500, 8732],
    techos: [0, 4, 0, 0, 4, 4, 0, 0],
    vida: [5, 5],
  }
  expect([...suprimirTechos(datos, zonasDeSupresion([plaza]))]).toEqual([5 + 8 * 6, 5])
})
