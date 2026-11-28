import { describe, test, expect } from 'vitest'
import { crearLienzo, MAT } from '../../src/hitos/lienzo.js'
import { arcoDeTriunfo } from '../../src/hitos/arco-triunfo.js'
import { parteDe } from '../../src/hitos/partes.js'

const MEDIDAS = { ancho: 13, fondo: 5, luz: 4.6, altoArco: 10.5, altoCornisa: 13.5, altoAtico: 4.1 }
const VUELO_M = 0.5

function dibujar(fn) {
  const lienzo = crearLienzo()
  fn(lienzo.hito({ origen: { x: 0, z: 0 } }))
  const d = lienzo.datos()
  const puntos = []
  for (let i = 0; i < d.posiciones.length; i += 3) puntos.push([d.posiciones[i], d.posiciones[i + 1], d.posiciones[i + 2]])
  const materiales = new Set()
  for (let i = 2; i < d.hitos.length; i += 4) materiales.add(d.hitos[i])
  const de = (eje, f) => f(...puntos.map((p) => p[eje]))
  return { puntos, materiales, triangulos: d.indices.length / 3, sano: d.posiciones.every(Number.isFinite) && d.normales.every(Number.isFinite), min: (e) => de(e, Math.min), max: (e) => de(e, Math.max) }
}

describe('arco de triunfo de un vano', () => {
  test('mide lo que se le pide: el ancho a lo largo del eje, el fondo a través y el ático encima de la cornisa', () => {
    // Arrange / Act
    const d = dibujar((p) => arcoDeTriunfo(p, MEDIDAS))

    // Assert
    expect(d.sano).toBe(true)
    expect(d.min(0)).toBeGreaterThanOrEqual(-MEDIDAS.ancho / 2 - VUELO_M - 1e-6)
    expect(d.min(0)).toBeLessThanOrEqual(-MEDIDAS.ancho / 2)
    expect(d.max(0)).toBeLessThanOrEqual(MEDIDAS.ancho / 2 + VUELO_M + 1e-6)
    expect(d.max(0)).toBeGreaterThanOrEqual(MEDIDAS.ancho / 2)
    expect(d.max(2) - d.min(2)).toBeLessThanOrEqual(MEDIDAS.fondo + 2 * VUELO_M + 1e-6)
    expect(d.max(2) - d.min(2)).toBeGreaterThanOrEqual(MEDIDAS.fondo)
    const cima = d.max(1)
    expect(cima).toBeGreaterThan(MEDIDAS.altoCornisa + MEDIDAS.altoAtico)
    expect(cima).toBeLessThan(MEDIDAS.altoCornisa + MEDIDAS.altoAtico + 1.5)
  })

  test('el vano queda abierto de lado a lado: ningún vértice dentro de la luz por debajo del arranque del arco', () => {
    const d = dibujar((p) => arcoDeTriunfo(p, MEDIDAS))
    const arranque = MEDIDAS.altoArco - MEDIDAS.luz / 2
    const dentro = d.puntos.filter(([x, y]) => Math.abs(x) < MEDIDAS.luz / 2 - 0.01 && y < arranque - 0.01)
    expect(dentro).toEqual([])
    // y el arco de medio punto está: hay vértices sobre la curva, entre el arranque y la clave
    const curva = d.puntos.filter(([x, y]) => Math.abs(x) < MEDIDAS.luz / 2 - 0.01 && y > arranque && y <= MEDIDAS.altoArco + 1e-6)
    expect(curva.length).toBeGreaterThan(4)
    for (const [x, y] of curva) expect(Math.hypot(x, y - arranque)).toBeCloseTo(MEDIDAS.luz / 2, 3)
  })

  test('los machones llegan al suelo a los dos lados del vano', () => {
    const d = dibujar((p) => arcoDeTriunfo(p, MEDIDAS))
    const alPie = d.puntos.filter(([, y]) => y < 0.01)
    expect(alPie.some(([x]) => x < -MEDIDAS.luz / 2)).toBe(true)
    expect(alPie.some(([x]) => x > MEDIDAS.luz / 2)).toBe(true)
  })

  test('es de piedra (sillar) y de pocos triángulos', () => {
    const d = dibujar((p) => arcoDeTriunfo(p, MEDIDAS))
    expect(d.materiales).toEqual(new Set([MAT.SILLAR]))
    expect(d.triangulos).toBeLessThan(200)
  })

  test('rechaza un vano que no entra en el frente o que pasa de la cornisa', () => {
    const lienzo = crearLienzo().hito({ origen: { x: 0, z: 0 } })
    expect(() => arcoDeTriunfo(lienzo, { ...MEDIDAS, luz: 13 })).toThrow(/luz/)
    expect(() => arcoDeTriunfo(lienzo, { ...MEDIDAS, altoArco: 14 })).toThrow(/cornisa/)
  })

  test('está registrado como tipo de parte y se corre a (a, b)', () => {
    const d = dibujar((p) => parteDe('arcoDeTriunfo')(p, { ...MEDIDAS, a: 20, b: -7 }))
    expect((d.min(0) + d.max(0)) / 2).toBeCloseTo(20, 3)
    expect((d.min(2) + d.max(2)) / 2).toBeCloseTo(-7, 3)
  })
})
