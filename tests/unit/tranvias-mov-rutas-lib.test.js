import { describe, test, expect } from 'vitest'
import { largoPx, unirTramos, orientarHacia, rumboDe } from '../../tools/tranvias-mov-rutas-lib.mjs'

describe('unirTramos', () => {
  test('une dos tramos cuyas puntas quedan a menos de la tolerancia', () => {
    const a = [[0, 0], [10, 0]]
    const b = [[10.5, 0], [20, 0]] // 0,5 px · metro 1 = 0,5 m
    const [ruta] = unirTramos([a, b], { toleranciaM: 1, metro: 1 })
    expect(ruta.puntos[0]).toEqual([0, 0])
    expect(ruta.puntos.at(-1)).toEqual([20, 0])
    expect(ruta.largoM).toBeCloseTo(20, 0)
    expect(ruta.empalmes).toHaveLength(1)
  })

  test('no inventa un salto mayor que la tolerancia', () => {
    const a = [[0, 0], [10, 0]]
    const b = [[20, 0], [30, 0]]
    const rutas = unirTramos([a, b], { toleranciaM: 1, metro: 1 })
    expect(rutas).toHaveLength(2)
  })

  test('empieza por el tramo más largo', () => {
    const corto = [[0, 0], [2, 0]]
    const largo = [[2.2, 0], [20, 0]]
    const [ruta] = unirTramos([corto, largo], { toleranciaM: 1, metro: 1 })
    expect(largoPx(ruta.puntos)).toBeGreaterThan(15)
  })
})

describe('orientarHacia y rumboDe', () => {
  test('pone el extremo cercano al origen al inicio', () => {
    const pts = orientarHacia([[100, 0], [0, 0]], [0, 0])
    expect(pts[0]).toEqual([0, 0])
  })

  test('rumboDe nombra el este y el sur', () => {
    expect(rumboDe(10, 0)).toBe('este')
    expect(rumboDe(0, 10)).toBe('sur')
  })
})
