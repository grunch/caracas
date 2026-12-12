import { expect, test } from 'vitest'
import { epocasEnPie } from '../../src/vida.js'
import { HITOS, construirHitos } from '../../src/hitos.js'
import { zonasDeSupresion, puntoEnPoligono, suprimirTechos } from '../../src/hitos/suprimir.js'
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

test('el techo central se oculta solo desde 1936 y las casas de la ribera siguen visibles', () => {
  const casa = (x, y) => [x, y, x + 8, y, x + 8, y + 8, x, y + 8]
  const vidas = suprimirTechos({
    vertices: Float32Array.from([...casa(10980, 8910), ...casa(10987, 9075)]),
    techos: Uint32Array.from([0, 4, 1, 0, 4, 4, 1, 0]),
    vida: [4, 4],
  }, zonasDeSupresion([hito]))
  expect(epocasEnPie(vidas[0])).toBe(1 << 4)
  expect(epocasEnPie(vidas[1])).toBe((1 << 4) | (1 << 5) | (1 << 6))
})
