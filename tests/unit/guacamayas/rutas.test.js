// Las rutas de vuelo (src/guacamayas/rutas.js): curvas recorridas a velocidad pareja, y las salidas y llegadas.
import { describe, test, expect } from 'vitest'
import { crearRuta, enRuta, tramoLibre, sobreElSuelo } from '../../../src/guacamayas/rutas.js'

const PUNTOS = [[0, 50, 0], [40, 55, 10], [80, 52, -10], [120, 60, 0]]
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

describe('una ruta', () => {
  const ruta = crearRuta(PUNTOS)

  test('empieza en el primer punto, termina en el último y pasa cerca de los demás', () => {
    expect(dist(enRuta(ruta, 0).p, PUNTOS[0])).toBeLessThan(1e-6)
    expect(dist(enRuta(ruta, ruta.largo).p, PUNTOS[3])).toBeLessThan(1e-6)
    const muestras = Array.from({ length: 400 }, (_, k) => enRuta(ruta, (ruta.largo * k) / 399).p)
    for (const q of PUNTOS) expect(Math.min(...muestras.map((p) => dist(p, q)))).toBeLessThan(0.6)
  })

  test('se recorre a velocidad pareja', () => {
    const paso = ruta.largo / 200
    for (let k = 0; k < 200; k++) {
      const d = dist(enRuta(ruta, k * paso).p, enRuta(ruta, (k + 1) * paso).p)
      expect(d).toBeGreaterThan(paso * 0.9); expect(d).toBeLessThan(paso * 1.02)
    }
  })

  test('la dirección es unitaria y sigue a la curva; la curvatura dice hacia dónde dobla', () => {
    const { d } = enRuta(ruta, 30)
    expect(Math.hypot(...d)).toBeCloseTo(1, 6)
    expect(d[0]).toBeGreaterThan(0.8)
    const doblaIzquierda = crearRuta([[0, 0, 0], [50, 0, 0], [86, 0, -36], [86, 0, -86]]) // de +x a −z: a su izquierda
    expect(enRuta(doblaIzquierda, doblaIzquierda.largo / 2).curva).toBeGreaterThan(0.004)
  })

  test('más allá de los extremos sigue derecho', () => {
    const { p, d } = enRuta(ruta, ruta.largo + 10)
    expect(dist(p, PUNTOS[3])).toBeCloseTo(10, 3)
    expect(Math.hypot(...d)).toBeCloseTo(1, 6)
  })
})

describe('el tramo libre (despegar y posarse)', () => {
  const t = tramoLibre({ p0: [0, 10, 0], v0: [0, 2, 3], p1: [20, 16, 8], v1: [12, 0, 4], T: 2 })

  test('sale y llega donde y como se le pide', () => {
    expect(t(0).p).toEqual([0, 10, 0]); expect(t(0).v[2]).toBeCloseTo(3, 6)
    t(2).p.forEach((v, e) => expect(v).toBeCloseTo([20, 16, 8][e], 6))
    t(2).v.forEach((v, e) => expect(v).toBeCloseTo([12, 0, 4][e], 6))
  })

  test('la velocidad es la derivada de la posición', () => {
    const h = 1e-4
    for (const s of [0.3, 1, 1.7]) t(s).v.forEach((v, e) => expect(v).toBeCloseTo((t(s + h).p[e] - t(s - h).p[e]) / (2 * h), 2))
  })
})

test('sobreElSuelo levanta la ruta donde el terreno sube, sin escalones', () => {
  const suelo = (x) => (x > 50 && x < 70 ? 25 : 0)
  const puntos = sobreElSuelo(Array.from({ length: 13 }, (_, k) => [k * 10, 30, 0]), suelo, 15)
  for (const [x, y] of puntos) expect(y).toBeGreaterThanOrEqual(suelo(x) + 15)
  const saltos = puntos.slice(1).map((p, k) => Math.abs(p[1] - puntos[k][1]))
  expect(Math.max(...saltos)).toBeLessThan(4)
  expect(puntos[0][1]).toBeCloseTo(30, 6)
})
