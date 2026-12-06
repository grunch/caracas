import { describe, test, expect } from 'vitest'
import {
  TIPO_SOLAR_VACIO, huellasEnPie, marcasDeEdificio, puntoEnTriangulo, queHayBajo, recintosEnEpoca, solaresSinLimite,
  solaresVaciosEnEpoca,
} from '../../tools/solares-vacios-lib.mjs'

// Un solar de 100 × 100 px con una casa en la mitad oeste (dos triángulos de techo) y un patio en el medio de ella.
const huellaOeste = [[0, 0], [50, 0], [50, 100], [0, 100]]
const triangulosOeste = [
  { techo: 7, puntos: [[0, 0, 0], [50, 0, 0], [50, 40, 0]] },
  { techo: 7, puntos: [[0, 0, 0], [50, 40, 0], [0, 40, 0]] },
]
const recintoEste = { id: 'hito-este', poligono: [[60, 0], [100, 0], [100, 100], [60, 100]] }

describe('puntoEnTriangulo', () => {
  test('dentro, en el borde y fuera', () => {
    const t = [[0, 0], [10, 0], [0, 10]]
    expect(puntoEnTriangulo([2, 2], t)).toBe(true)
    expect(puntoEnTriangulo([5, 0], t)).toBe(true)
    expect(puntoEnTriangulo([8, 8], t)).toBe(false)
  })

  test('no depende del sentido de giro', () => {
    expect(puntoEnTriangulo([2, 2], [[0, 0], [0, 10], [10, 0]])).toBe(true)
  })
})

describe('queHayBajo', () => {
  const huellas = [{ techo: 7, poligono: huellaOeste }]

  test('un punto sobre el techo da la casa', () => {
    expect(queHayBajo([10, 10], { triangulos: triangulosOeste, recintos: [], huellas })).toEqual({ techo: 7, hito: null })
  })

  test('un punto en el patio de una casa en pie cuenta como la casa: no es un baldío', () => {
    expect(queHayBajo([25, 70], { triangulos: triangulosOeste, recintos: [], huellas })).toEqual({ techo: 7, hito: null })
  })

  test('un punto en el recinto de un hito da el hito', () => {
    expect(queHayBajo([80, 50], { triangulos: triangulosOeste, recintos: [recintoEste], huellas })).toEqual({ techo: null, hito: 'hito-este' })
  })

  test('un punto en la franja libre entre los dos no tiene nada', () => {
    expect(queHayBajo([55, 50], { triangulos: triangulosOeste, recintos: [recintoEste], huellas })).toEqual({ techo: null, hito: null })
  })
})

describe('huellasEnPie: solo las casas con techo en la época', () => {
  test('una huella por casa, aunque tenga varios triángulos', () => {
    const huellaDe = (t) => (t === 7 ? huellaOeste : null)
    expect(huellasEnPie(triangulosOeste, huellaDe)).toEqual([{ techo: 7, poligono: huellaOeste }])
  })

  test('sin triángulos no hay huellas: una casa que no está en pie no tapa el baldío', () => {
    expect(huellasEnPie([], () => huellaOeste)).toEqual([])
  })
})

describe('marcasDeEdificio', () => {
  const hitos = [{ id: 'h', x: 5, y: 6, nace: 3 }]

  test('deja fuera las marcas con clase (no son edificios) y toma del hito el punto y la época que no traen', () => {
    // Arrange
    const filas = [
      { id: 'plaza', clase: 'espacio', x: 1, y: 1, nace: 1 },
      { id: 'con-hito', hito: 'h' },
      { id: 'suelta', x: 9, y: 9, nace: 2, muere: 5 },
    ]
    // Act
    const marcas = marcasDeEdificio(filas, hitos)
    // Assert
    expect(marcas).toEqual([
      { id: 'con-hito', hito: 'h', punto: [5, 6], nace: 3, muere: 0 },
      { id: 'suelta', hito: null, punto: [9, 9], nace: 2, muere: 5 },
    ])
  })

  test('el punto propio de la marca manda sobre el del hito', () => {
    expect(marcasDeEdificio([{ id: 'm', hito: 'h', x: 1, y: 2 }], hitos)[0].punto).toEqual([1, 2])
  })
})

describe('recintosEnEpoca', () => {
  const plantas = [
    { id: 'viejo', nace: 1, muere: 3, planta: [[[0, 0], [1, 0], [1, 1]]], suprime: [] },
    { id: 'nuevo', nace: 3, muere: 0, planta: [[[2, 2], [3, 2], [3, 3]]], suprime: [[[0, 0], [9, 0], [9, 9]]] },
  ]

  test('la planta y el recinto de las etapas en pie, ni antes de nacer ni después de morir', () => {
    expect(recintosEnEpoca(plantas, 2).map((r) => r.id)).toEqual(['viejo'])
    expect(recintosEnEpoca(plantas, 3).map((r) => r.id)).toEqual(['nuevo', 'nuevo'])
  })
})

describe('solaresVaciosEnEpoca', () => {
  const contexto = { epoca: 4, triangulos: triangulosOeste, recintos: [recintoEste], huellas: [{ techo: 7, poligono: huellaOeste }] }

  test('devuelve solo las marcas vivas cuyo punto no cae sobre nada', () => {
    // Arrange
    const marcas = [
      { id: 'sobre-casa', hito: null, punto: [10, 10], nace: 1, muere: 0 },
      { id: 'sobre-hito', hito: null, punto: [80, 50], nace: 1, muere: 0 },
      { id: 'baldio', hito: null, punto: [55, 50], nace: 1, muere: 0 },
      { id: 'baldio-muerta', hito: null, punto: [55, 50], nace: 1, muere: 3 },
      { id: 'baldio-futura', hito: null, punto: [55, 50], nace: 5, muere: 0 },
    ]
    // Act
    const vacios = solaresVaciosEnEpoca(marcas, contexto)
    // Assert
    expect(vacios).toEqual([{ id: 'baldio', epoca: 4 }])
  })

  test('la marca de un hito en pie no se mide: va en el marco de su modelo; si el hito no está en pie, sí', () => {
    const marcas = [{ id: 'con-hito', hito: 'h', punto: [55, 50], nace: 1, muere: 0 }]
    expect(solaresVaciosEnEpoca(marcas, { ...contexto, hitosEnPie: new Set(['h']) })).toEqual([])
    expect(solaresVaciosEnEpoca(marcas, { ...contexto, hitosEnPie: new Set() })).toEqual([{ id: 'con-hito', epoca: 4 }])
  })
})

describe('solaresSinLimite: el vacío solo se admite dicho en su límite R9', () => {
  const años = [1578, 1772, 1843, 1889, 1911, 1936, 1946]
  const vacios = [{ id: 'a', epoca: 4 }, { id: 'b', epoca: 4 }, { id: 'c', epoca: 5 }, { id: 'd', epoca: 4 }]
  const limites = {
    1911: [
      { regla: 'R9', elemento: 'a', tipo: TIPO_SOLAR_VACIO, motivo: 'en ruinas' },
      { regla: 'R9', elemento: 'b', tipo: 'hito pendiente', motivo: 'sin alzado' },
      { regla: 'R9', elemento: 'd', tipo: TIPO_SOLAR_VACIO, motivo: '  ' },
    ],
    1936: [{ regla: 'R13', elemento: 'c', tipo: TIPO_SOLAR_VACIO, motivo: 'otra regla' }],
  }

  test('falta el de otro tipo, el de motivo vacío y el de otra regla; el de su año y tipo con motivo, no', () => {
    expect(solaresSinLimite(vacios, limites, años)).toEqual([
      { id: 'b', epoca: 4, año: 1911 }, { id: 'c', epoca: 5, año: 1936 }, { id: 'd', epoca: 4, año: 1911 },
    ])
  })

  test('un año sin archivo de límites no admite ningún vacío', () => {
    expect(solaresSinLimite([{ id: 'a', epoca: 1 }], {}, años)).toEqual([{ id: 'a', epoca: 1, año: 1772 }])
  })
})
