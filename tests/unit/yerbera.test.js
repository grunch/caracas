import { expect, test } from 'vitest'
import { choca, rejillaDeCasas } from '../../src/a-pie.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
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

test('solo chocan las cinco tribunas de cada etapa y el diamante queda abierto', () => {
  const plantas = hitosConPlanta().filter(h => h.id === id)
  expect(plantas.map(h => [h.nace, h.muere, h.planta.length])).toEqual([[5, 6, 5], [6, 0, 5]])
  const bloqueado = (e, x, y) => {
    const rejilla = rejillaDeCasas({ techos: [] }, e, coords.aMundo, plantas)
    const p = coords.aMundo(x, y)
    return choca(rejilla, p.x, p.z)
  }
  for (const { nace, planta } of plantas) {
    const recinto = zonasDeSupresion([hito]).find(z => z.desde === nace).poligono
    for (const poligono of planta) {
      for (const punto of poligono) expect(puntoEnPoligono(punto, recinto)).toBe(true)
      const centro = [0, 1].map(i => poligono.reduce((s, p) => s + p[i], 0) / poligono.length)
      expect(bloqueado(nace, ...centro)).toBe(true)
      expect(bloqueado(4, ...centro)).toBe(false)
    }
    expect(bloqueado(nace, 10937, 8854)).toBe(false)
    expect(bloqueado(nace, 10958, 8886)).toBe(false)
  }
  expect(bloqueado(5, 10883, 8980)).toBe(false)
  expect(bloqueado(6, 10883, 8980)).toBe(true)
})

test('la malla conserva el palco doble en 1936 y cubre las alas solo en 1946', () => {
  const { vidas, posiciones } = construirHitos([hito], coords)
  const altura = (epoca, zona) => {
    let max = 0
    for (let i = 0; i < vidas.length / 2; i++) {
      const nace = vidas[2 * i], muere = vidas[2 * i + 1]
      if (epoca < nace || (muere && epoca >= muere)) continue
      const { px, py } = coords.aPixel(posiciones[i * 3], posiciones[i * 3 + 2])
      if (zona(px, py)) max = Math.max(max, posiciones[i * 3 + 1])
    }
    return max
  }
  const todo = () => true
  const lateral = (x, y) => x < 10920 && y > 8870 && y < 8920
  expect(altura(4, todo)).toBe(0)
  expect(altura(5, todo)).toBeGreaterThan(altura(6, todo))
  expect(altura(5, lateral)).toBeLessThan(5)
  expect(altura(6, lateral)).toBeGreaterThan(7)
})
