import { describe, expect, test } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos, zonasDeSupresion } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { hospitalLinares } from '../../src/hitos/datos/hospital-linares.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'

const plano = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(plano)

/** ¿Está el punto dentro del polígono, o a menos de `tol` px de su borde? (px del mosaico de 1936) */
const dentro = ([x, y], poligono, tol = 0) => {
  let adentro = false
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, yi] = poligono[i]
    const [xj, yj] = poligono[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) adentro = !adentro
  }
  if (adentro || tol === 0) return adentro
  return poligono.some(([xi, yi], i) => {
    const [xj, yj] = poligono[(i + 1) % poligono.length]
    const [dx, dy] = [xj - xi, yj - yi]
    const t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(x - xi - t * dx, y - yi - t * dy) <= tol
  })
}

const recintoDe = (epoca) => hospitalLinares.suprimePorEpoca
  .find(f => f.nace <= epoca && (f.muere === 0 || epoca < f.muere)).poligono

describe('Hospital Linares, Militar y de la Cruz Roja (#352)', () => {
  test('es un solo hito, en pie de 1911 a 1946, con una planta por plano', () => {
    expect(HITOS.filter(h => h.id === 'hospital-linares')).toHaveLength(1)
    expect([hospitalLinares.nace, hospitalLinares.muere]).toEqual([4, 0])
    expect(validarHitos([hospitalLinares], plano)).toEqual([])
    expect(zonasDeSupresion([hospitalLinares]).map(z => [z.desde, z.hasta])).toEqual([[4, 5], [5, 0]])
    const etapas = hitosConPlanta().filter(h => h.id === 'hospital-linares')
    expect(etapas.map(e => [e.nace, e.muere, e.planta.length])).toEqual([[4, 5, 2], [5, 0, 11]])
  })

  test('cae entre Cervecería y Paradero, donde el plano de 1936 rotula «Hospital Militar»', () => {
    // el rótulo «Hospital Militar» del plano DCN de 1936 (px 12290–12330, 7290–7360) queda sobre el edificio
    expect(dentro([12305, 7320], recintoDe(5))).toBe(true)
    // la letra f de Razetti (px 12367, 7175) queda fuera, al norte, como en el plano
    expect(dentro([12367, 7175], recintoDe(4))).toBe(false)
    // al oeste de la quebrada Anauco: el cauce del plano de 1936 pasa por px 12400 a esa altura
    for (const [x] of recintoDe(5)) expect(x).toBeLessThan(12400)
  })

  test('cada parte cae dentro del recinto de su época (el cuerpo diagonal, girado hacia la quebrada)', () => {
    const datos = construirHitos([hospitalLinares], coords)
    const rango = datos.rangos.find(r => r.id === 'hospital-linares')
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const fuera = []
    for (let i = rango.desde; i < rango.hasta; i++) {
      const { px, py } = coords.aPixel(datos.posiciones[3 * i], datos.posiciones[3 * i + 2])
      if (!dentro([px, py], recintoDe(datos.vidas[2 * i]), 1)) fuera.push([px, py, datos.vidas[2 * i]])
    }
    expect(fuera).toEqual([])
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['4/5', '5/0']))
  })

  test('tiene marca con su nombre en cada época y ficha enlazada', () => {
    const marca = MARCAS.find(m => m.id === 'hospital-linares')
    expect(marca.hito).toBe('hospital-linares')
    expect(marca.nombres.map(([desde]) => desde)).toEqual([4, 5, 6])
    expect(marca.nombres[0][1]).toMatch(/Militar/)
    expect(marca.nombres[1][1]).toMatch(/Cruz Roja/)
    expect(FICHAS['hospital-linares'].textos.map(([desde]) => desde)).toEqual([4, 5])
  })
})
