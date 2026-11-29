import { describe, expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos, zonasDeSupresion } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { hotelMajestic } from '../../src/hitos/datos/majestic.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'

const plano = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(plano)

// El solar documentado: 473 m² (33,96 m de frente a la plaza Monagas × 13,93 m sobre la calle Sur 4, FAC).
const FRENTE_M = 33.96
const FONDO_M = 13.93

const dentro = (pt, pg) => {
  let c = false
  for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) {
    const [xi, yi] = pg[i]
    const [xj, yj] = pg[j]
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

describe('Hotel Majestic (#103)', () => {
  test('vive en 1936 y 1946, con el solar de 473 m² documentado por la FAC', () => {
    expect(HITOS.filter(h => h.id === 'hotel-majestic')).toHaveLength(1)
    expect([hotelMajestic.nace, hotelMajestic.muere]).toEqual([5, 0])
    expect(zonasDeSupresion([hotelMajestic]).map(z => [z.desde, z.hasta])).toEqual([[5, 0]])
    expect(validarHitos([hotelMajestic], plano)).toEqual([])
    const planta = hitosConPlanta().find(h => h.id === 'hotel-majestic').planta
    expect(planta).toHaveLength(1)
    // área del rectángulo en m² (px de 0,5 m): 473 m² ± 1
    const pg = planta[0]
    let a2 = 0
    for (let i = 0; i < pg.length; i++) {
      const [x1, y1] = pg[i]
      const [x2, y2] = pg[(i + 1) % pg.length]
      a2 += x1 * y2 - x2 * y1
    }
    expect(Math.abs(a2 / 2) * 0.25).toBeCloseTo(FRENTE_M * FONDO_M, 0)
  })

  test('el solar cae entero en el relleno discontinuo «resto-sur» del plano de 1946, fuera de lo blanco', () => {
    const ref = JSON.parse(readFileSync('tools/geo/referencias/1946-avenida-bolivar.json', 'utf8'))
    const polys = []
    const walk = o => {
      if (Array.isArray(o)) return o.forEach(walk)
      if (o && typeof o === 'object') {
        if (o.id && o.poligono_mosaico) polys.push(o)
        else Object.values(o).forEach(walk)
      }
    }
    walk(ref)
    const lote = hitosConPlanta().find(h => h.id === 'hotel-majestic').planta[0]
    const restoSur = polys.find(p => p.id === 'resto-sur')
    for (const v of lote) expect(dentro(v, restoSur.poligono_mosaico), `${v}`).toBe(true)
    for (const p of polys.filter(p => p.trazo === 'en blanco' || p.id === 'teatro-municipal')) {
      expect(lote.filter(v => dentro(v, p.poligono_mosaico)), p.id).toEqual([])
    }
  })

  test('construye un volumen finito que nace en 1936 y no muere en 1946', () => {
    const datos = construirHitos([hotelMajestic], coords)
    const rango = datos.rangos.find(r => r.id === 'hotel-majestic')
    expect(rango.hasta - rango.desde).toBeGreaterThan(50)
    expect(rango.hasta - rango.desde).toBeLessThan(3000)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['5/0']))
    // la torre de esquina sube por encima del cuerpo
    let tope = 0
    for (let i = rango.desde; i < rango.hasta; i++) tope = Math.max(tope, datos.posiciones[3 * i + 1])
    expect(tope).toBeGreaterThan(18)
    expect(tope).toBeLessThan(30)
  })

  test('la marca va enlazada al hito y sus textos ya no dicen que el emplazamiento quede pendiente', () => {
    const dato = MARCAS.find(m => m.id === 'hotel-majestic')
    expect(dato.hito).toBe('hotel-majestic')
    expect(dato.x).toBeUndefined()
    expect(dato.y).toBeUndefined()
    expect(dato.dudas).not.toMatch(/pendiente/i)
    expect(dato.dudas).toMatch(/473|33,96/)
    const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find(m => m.id === 'hotel-majestic')
    expect([marca.px, marca.py]).toEqual([hotelMajestic.x, hotelMajestic.y])
    expect(marca.nace).toBe(5)
    const dudas = FICHAS['hotel-majestic'].dudas
    expect(dudas).not.toMatch(/siguen pendientes/)
    expect(dudas).toMatch(/altura|alzado/i)
  })
})
