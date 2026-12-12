import { expect, test } from 'vitest'
import { HITOS, construirHitos } from '../../src/hitos.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'

const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
const id = 'estadio-san-agustin'
const hito = HITOS.find(h => h.id === id)
const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find(m => m.id === id)

test('La Yerbera aparece después de 1911 y cuenta el partido solo en 1946', () => {
  expect(marca).toBeDefined()
  expect(vivaEn(marca, 4)).toBe(false)
  expect(nombreEn(marca, 5).nombre).toBe('Stadium San Agustín')
  expect(nombreEn(marca, 6).nombre).toBe('Estadio Cerveza Caracas')
  const texto = epoca => contenidoDeFicha({ marca, ficha: FICHAS[id], epoca }).parrafos.find(p => p.rige).texto
  expect(texto(5)).not.toMatch(/Magallanes/)
  expect(texto(6)).toMatch(/Magallanes.*5–2.*Venezuela/)
})

test('cada fase reserva el campo transitable sin ocupar Sur 13 bis, la casa del sur ni el Catuche', () => {
  expect(hito).toBeDefined()
  expect(hito.planta).toEqual([])
  expect(hito.transitable).toBe(true)
  const zonas = zonasDeSupresion([hito])
  expect(zonas.map(z => [z.desde, z.hasta])).toEqual([[5, 6], [6, 0]])
  for (const { poligono } of zonas) {
    expect(puntoEnPoligono([marca.px, marca.py], poligono)).toBe(true)
    for (const p of [[10839, 8936], [10988, 9079], [11107, 8944]]) {
      expect(puntoEnPoligono(p, poligono)).toBe(false)
    }
  }
  expect(construirHitos([hito], coords).rangos[0].hasta).toBeGreaterThan(0)
})
