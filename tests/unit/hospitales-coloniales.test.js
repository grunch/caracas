import { describe, expect, test } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos, zonasDeSupresion } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { hospitalCivilHoyo } from '../../src/hitos/datos/hospital-civil-hoyo.js'
import { hospitalCaridad } from '../../src/hitos/datos/hospital-caridad.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'

const plano = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(plano)

/** ¿Está el punto dentro del polígono? (par-impar; px del mosaico de 1936) */
const dentro = ([x, y], poligono) => {
  let adentro = false
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, yi] = poligono[i]
    const [xj, yj] = poligono[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) adentro = !adentro
  }
  return adentro
}

/** Fracción de la planta de `a` que cae dentro de alguna planta de `b`, por muestreo de 0,5 px. */
const solape = (a, b) => {
  const puntos = a.flat()
  const [x0, x1] = [Math.min(...puntos.map(p => p[0])), Math.max(...puntos.map(p => p[0]))]
  const [y0, y1] = [Math.min(...puntos.map(p => p[1])), Math.max(...puntos.map(p => p[1]))]
  let celdas = 0
  let cruzadas = 0
  for (let x = x0; x <= x1; x += 0.5) {
    for (let y = y0; y <= y1; y += 0.5) {
      if (!a.some(p => dentro([x, y], p))) continue
      celdas++
      if (b.some(p => dentro([x, y], p))) cruzadas++
    }
  }
  return celdas ? cruzadas / celdas : 0
}

describe('Hospital Civil para hombres de la esquina del Hoyo (#351)', () => {
  test('se registra una sola vez y vive de 1843 a 1889', () => {
    expect(HITOS.filter(h => h.id === 'hospital-civil-hoyo')).toHaveLength(1)
    expect([hospitalCivilHoyo.nace, hospitalCivilHoyo.muere]).toEqual([2, 4])
    expect(zonasDeSupresion([hospitalCivilHoyo]).map(z => [z.desde, z.hasta])).toEqual([[2, 4]])
    expect(validarHitos([hospitalCivilHoyo], plano)).toEqual([])
  })

  test('cae en el solar de Mestre n.º 29: al norte de la Cárcel y en la esquina de El Hospital', () => {
    const planta = hospitalCivilHoyo.planta
    // La calle Unión: el frente va sobre la línea de fachada norte de la manzana U1843-0264-A0 (px 8563,7, 8337,4 a
    // 8774,2, 8375,6 en el informe de 1889 del release datos-2026-12-01-1bc80d4), nunca al norte de ella, que es la
    // calzada. Antes el frente quedaba 14 m al norte, encima de la calle. La esquina noroeste, a menos de 15 m de la
    // esquina de El Hospital del plano de 1936 (px 8560,6, 8328,4).
    const [fx, fy] = [8774.2 - 8563.7, 8375.6 - 8337.4]
    const alSur = ([x, y]) => ((x - 8563.7) * -fy + (y - 8337.4) * fx) / Math.hypot(fx, fy) * 0.5
    for (const punto of planta.flat()) expect(alSur(punto)).toBeGreaterThanOrEqual(-0.5)
    expect(Math.min(...planta.flat().map(([x, y]) => Math.hypot(x - 8560.6, y - 8328.4) * 0.5))).toBeLessThan(15)
    // El Hoyo queda al este, no debajo: la casa de particulares de esa esquina no se modela.
    expect(planta.some(p => dentro([8781, 8379.5], p))).toBe(false)
    // Ni un trozo del hospital pisa la Cárcel de La Rotunda, que en 1889 ya está en pie.
    const rotunda = hitosConPlanta().filter(h => h.id === 'rotunda').flatMap(h => h.planta)
    expect(solape(planta, rotunda)).toBe(0)
  })

  test('construye cuatro crujías alrededor de un patio, en una malla finita', () => {
    const datos = construirHitos([hospitalCivilHoyo], coords)
    const rango = datos.rangos.find(r => r.id === 'hospital-civil-hoyo')
    expect(rango.hasta - rango.desde).toBeGreaterThan(120)
    expect(rango.hasta - rango.desde).toBeLessThan(1500)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['2/4']))
    expect(hospitalCivilHoyo.patio).toBe(true)
  })

  test('tiene marca y ficha enlazadas al hito, sin pasarse de 1889', () => {
    const marca = MARCAS.find(m => m.id === 'hospital-civil-hoyo')
    expect(marca.hito).toBe('hospital-civil-hoyo')
    expect([marca.nace, marca.muere]).toEqual([2, 4])
    expect(FICHAS['hospital-civil-hoyo'].textos.map(([desde]) => desde)).toEqual([2, 3])
    expect(FICHAS['hospital-civil-hoyo'].dudas).toMatch(/Cuartel del Hoyo/)
  })
})

describe('Hospital de la Caridad para mujeres, junto a San Pablo (#350)', () => {
  test('se registra una sola vez y vive de 1772 a 1889', () => {
    expect(HITOS.filter(h => h.id === 'hospital-caridad')).toHaveLength(1)
    expect([hospitalCaridad.nace, hospitalCaridad.muere]).toEqual([1, 4])
    expect(zonasDeSupresion([hospitalCaridad]).map(z => [z.desde, z.hasta])).toEqual([[1, 4]])
    expect(validarHitos([hospitalCaridad], plano)).toEqual([])
  })

  test('cae en la faja n.º 26 bis de Mestre, al oeste de donde estuvo San Pablo, sin pisar otro hito', () => {
    const planta = hospitalCaridad.planta
    // el rótulo «26 bis» del plano de 1889 calzado (px 8240, 7680) queda dentro
    expect(planta.some(p => dentro([8240, 7680], p))).toBe(true)
    // el frente da a la calle, como en Mestre: sobre la línea de fachada norte de la manzana U1772-0051 (px 8168,5,
    // 7596,7 a 8396,9, 7650,2, en los informes de 1772 y 1843 del release datos-2026-12-01-1bc80d4), sin pasarla
    const [fx, fy] = [8396.9 - 8168.5, 7650.2 - 7596.7]
    const alSur = ([x, y]) => ((x - 8168.5) * -fy + (y - 7596.7) * fx) / Math.hypot(fx, fy) * 0.5
    const distancias = planta.flat().map(alSur)
    expect(Math.min(...distancias)).toBeGreaterThanOrEqual(-0.5)
    expect(Math.min(...distancias)).toBeLessThan(1)
    // la faja mide 18 × 50 m: el área de la planta, en m² (0,25 m² por píxel)
    const area = planta.reduce((s, p) => s + Math.abs(p.reduce((t, [x, y], i) => {
      const [x2, y2] = p[(i + 1) % p.length]
      return t + x * y2 - x2 * y
    }, 0)) / 2, 0) * 0.25
    expect(area).toBeCloseTo(900, 0)
    // toda la planta queda al oeste de la iglesia de San Pablo y del Teatro Municipal, que la sucede
    const vecinos = hitosConPlanta().filter(h => ['san-pablo', 'teatro-municipal', 'mercado-san-pablo'].includes(h.id))
    expect(vecinos).toHaveLength(3)
    for (const v of vecinos) expect(solape(planta, v.planta)).toBe(0)
    const xMax = Math.max(...planta.flat().map(([x]) => x))
    const xIglesia = Math.min(...vecinos.find(v => v.id === 'san-pablo').planta.flat().map(([x]) => x))
    expect(xMax).toBeLessThan(xIglesia)
  })

  test('construye cuatro crujías alrededor de un patio, en una malla finita', () => {
    const datos = construirHitos([hospitalCaridad], coords)
    const rango = datos.rangos.find(r => r.id === 'hospital-caridad')
    expect(rango.hasta - rango.desde).toBeGreaterThan(120)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['1/4']))
  })

  test('tiene marca y ficha enlazadas al hito, sin pasarse de 1889', () => {
    const marca = MARCAS.find(m => m.id === 'hospital-caridad')
    expect(marca.hito).toBe('hospital-caridad')
    expect([marca.nace, marca.muere]).toEqual([1, 4])
    expect(FICHAS['hospital-caridad'].textos.map(([desde]) => desde)).toEqual([1, 3])
    expect(FICHAS['hospital-caridad'].dudas).toMatch(/1814/)
  })
})
