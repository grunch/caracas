// La lógica pura que encadena los tramos de vía en una ruta por línea y época (#554, T82.TREN.1).
import { describe, test, expect } from 'vitest'
import {
  largoPx, distanciaAPolilinea, recortar, encadenar, abscisa, cruzaPoligono,
} from '../../tools/trenes-rutas-lib.mjs'

describe('medidas sobre una polilínea', () => {
  test('el largo es la suma de los lados', () => {
    expect(largoPx([[0, 0], [3, 4], [3, 10]])).toBe(11)
  })

  test('la distancia a una polilínea es la del lado más cercano, con las puntas incluidas', () => {
    const via = [[0, 0], [10, 0], [10, 10]]
    expect(distanciaAPolilinea([5, 3], via)).toBe(3)
    expect(distanciaAPolilinea([13, 5], via)).toBe(3)
    expect(distanciaAPolilinea([-4, 3], via)).toBe(5)
  })

  test('la abscisa es el largo recorrido hasta la proyección del punto', () => {
    const via = [[0, 0], [10, 0], [10, 10]]
    expect(abscisa(via, [4, 2])).toBe(4)
    expect(abscisa(via, [12, 6])).toBe(16)
  })
})

describe('recortar una vía entre dos puntos', () => {
  const via = [[0, 0], [10, 0], [20, 0], [30, 0]]

  test('entre dos vértices, en el sentido de la vía', () => {
    expect(recortar(via, [10, 0], [30, 0])).toEqual([[10, 0], [20, 0], [30, 0]])
  })

  test('al revés si el primero va después, y con puntos dentro de un lado', () => {
    expect(recortar(via, [25, 0], [5, 0])).toEqual([[25, 0], [20, 0], [10, 0], [5, 0]])
  })

  test('falla si un punto no está sobre la vía', () => {
    expect(() => recortar(via, [10, 3], [30, 0])).toThrow(/no está sobre la vía/)
  })
})

describe('encadenar los tramos de una ruta', () => {
  const opciones = { tolerancia: 3, metro: 1, otrasPuntas: [] }

  test('une tramos que comparten la punta sin repetir el punto y da vuelta el que viene al revés', () => {
    const ruta = encadenar([
      { puntos: [[0, 0], [10, 0]], fuente: 'a' },
      { puntos: [[20, 0], [10, 0]], fuente: 'b' },
    ], opciones)
    expect(ruta.puntos).toEqual([[0, 0], [10, 0], [20, 0]])
    expect(ruta.tramos).toEqual([{ fuente: 'a', largoM: 10 }, { fuente: 'b', largoM: 10 }])
    expect(ruta.empalmes).toEqual([{ indice: 1, separacionM: 0, otraPuntaM: null }])
    expect(ruta.ocultos).toEqual([])
    expect(ruta.largoM).toBe(20)
  })

  test('un empalme con separación deja el lado que lo cruza y lo cuenta en el largo', () => {
    const ruta = encadenar([
      { puntos: [[0, 0], [10, 0]], fuente: 'a' },
      { puntos: [[12, 0], [20, 0]], fuente: 'b' },
    ], { ...opciones, otrasPuntas: [[10, 5]] })
    expect(ruta.puntos).toEqual([[0, 0], [10, 0], [12, 0], [20, 0]])
    expect(ruta.empalmes).toEqual([{ indice: 1, separacionM: 2, otraPuntaM: 5 }])
    expect(ruta.largoM).toBe(20)
  })

  test('falla si la punta más cercana queda fuera de la tolerancia', () => {
    expect(() => encadenar([
      { puntos: [[0, 0], [10, 0]], fuente: 'a' },
      { puntos: [[14, 0], [20, 0]], fuente: 'b' },
    ], opciones)).toThrow(/b no encadena: 4\.0 m > 3 m/)
  })

  test('falla si otra punta cae dentro de la tolerancia: el empalme sería ambiguo', () => {
    expect(() => encadenar([
      { puntos: [[0, 0], [10, 0]], fuente: 'a' },
      { puntos: [[11, 0], [20, 0]], fuente: 'b' },
    ], { ...opciones, otrasPuntas: [[10, 2]] })).toThrow(/b: empalme ambiguo/)
  })

  test('un tramo oculto va en línea recta hasta su punta y el siguiente empieza ahí', () => {
    const ruta = encadenar([
      { puntos: [[0, 0], [10, 0]], fuente: 'a' },
      { oculto: 'tunel', hasta: [10, 30], fuente: 'túnel' },
      { puntos: [[10, 40], [10, 30]], fuente: 'b' },
    ], opciones)
    expect(ruta.puntos).toEqual([[0, 0], [10, 0], [10, 30], [10, 40]])
    expect(ruta.ocultos).toEqual([{ desde: 1, hasta: 2, tipo: 'tunel', fuente: 'túnel', largoM: 30 }])
    expect(ruta.largoM).toBe(50)
  })

  test('no empieza con un tramo oculto', () => {
    expect(() => encadenar([{ oculto: 'tunel', hasta: [1, 1], fuente: 't' }], opciones)).toThrow(/empieza/)
  })
})

describe('cruzar una planta', () => {
  const cuadro = [[0, 0], [10, 0], [10, 10], [0, 10]]

  test('un lado que atraviesa o que tiene una punta dentro la cruza', () => {
    expect(cruzaPoligono([-5, 5], [15, 5], cuadro)).toBe(true)
    expect(cruzaPoligono([5, 5], [20, 5], cuadro)).toBe(true)
  })

  test('uno que pasa por fuera no', () => {
    expect(cruzaPoligono([-5, -1], [15, -1], cuadro)).toBe(false)
    expect(cruzaPoligono([12, 0], [12, 10], cuadro)).toBe(false)
  })
})
