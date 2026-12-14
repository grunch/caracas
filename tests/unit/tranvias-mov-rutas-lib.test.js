import { describe, test, expect } from 'vitest'
import { largoPx, unirTramos, orientarCadena, orientarHacia, rumboDe } from '../../tools/tranvias-mov-rutas-lib.mjs'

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

  test('si un tramo puede pegarse de dos formas a una punta, no se pega aunque también toque la otra', () => {
    const semilla = [[0, 0], [100, 0], [1, 0]]
    expect(unirTramos([semilla, [[0, 0], [0.5, 0]]], { toleranciaM: 1, metro: 1 })).toHaveLength(2)
  })

  test('al pegar por delante con hueco, el índice es el del punto anterior al hueco', () => {
    const [ruta] = unirTramos([[[10, 0], [40, 0]], [[0, 0], [4, 0], [9, 0]]], { toleranciaM: 1, metro: 1 })
    expect(ruta.empalmes).toEqual([{ indice: 2, separacionM: 1, otraPuntaM: null }])
  })

  test('al pegar más puntos por delante, los empalmes de antes se corren', () => {
    const tramos = [[[10, 0], [40, 0]], [[40, 0], [60, 0]], [[0, 0], [4, 0], [9, 0]]]
    const [ruta] = unirTramos(tramos, { toleranciaM: 1, metro: 1 })
    expect(ruta.puntos).toEqual([[0, 0], [4, 0], [9, 0], [10, 0], [40, 0], [60, 0]])
    const porHueco = Object.fromEntries(ruta.empalmes.map((e) => [e.separacionM, e.indice]))
    expect(porHueco).toEqual({ 0: 4, 1: 2 })
  })
})

describe('orientarHacia y rumboDe', () => {
  test('pone el extremo cercano al origen al inicio', () => {
    const pts = orientarHacia([[100, 0], [0, 0]], [0, 0])
    expect(pts[0]).toEqual([0, 0])
  })

  test('orientarCadena da la vuelta también a los índices de los empalmes', () => {
    const cadena = {
      puntos: [[60, 0], [41, 0], [40, 0], [10, 0], [0, 0]],
      empalmes: [{ indice: 1, separacionM: 1, otraPuntaM: null }, { indice: 3, separacionM: 0, otraPuntaM: null }],
    }
    const vuelta = orientarCadena(cadena, [0, 0])
    expect(vuelta.puntos[0]).toEqual([0, 0])
    expect(vuelta.empalmes.map((e) => e.indice)).toEqual([2, 1]) // el hueco 40→41 y el punto compartido [10, 0]
    expect(orientarCadena(cadena, [60, 0])).toEqual(cadena)
  })

  test('rumboDe nombra el este y el sur', () => {
    expect(rumboDe(10, 0)).toBe('este')
    expect(rumboDe(0, 10)).toBe('sur')
  })
})
