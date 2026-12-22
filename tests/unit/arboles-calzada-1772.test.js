import { describe, test, expect } from 'vitest'
import { arbolesEnCalzada, sinArbolesEnCalzada } from '../../tools/manzanas-arboles-lib.mjs'

// una calle de este a oeste por y = 100 px; 0,5 m por px: 4,2 m son 8,4 px
const calle = { ejes: [[[0, 100], [200, 100]]], anchoM: 8.4, metro: 0.5, epoca: 1 }
const arbol = (x, y, nace, muere = 0, extra = {}) => ({ x, y, r: 4, nace, muere, ...extra })

describe('sinArbolesEnCalzada: ningún árbol en pie sobre las calles de 1772 (#978)', () => {
  test('el de 1772 que nace y muere en la época se va', () => {
    expect(sinArbolesEnCalzada([arbol(50, 103, 1, 2)], calle)).toEqual([])
  })

  test('el que atraviesa la época deja solo ese tramo: antes y después sigue igual (R12)', () => {
    const viejo = arbol(50, 100, 0, 0, { silvestre: true })
    expect(sinArbolesEnCalzada([viejo], calle)).toEqual([{ ...viejo, muere: 1 }, { ...viejo, nace: 2 }])
    expect(viejo.muere).toBe(0) // no toca el original
  })

  test('no toca los de otras épocas ni los que están fuera de la calle', () => {
    const quedan = [arbol(50, 100, 2), arbol(50, 100, 0, 1), arbol(50, 109, 1, 2), arbol(230, 100, 1, 2)]
    expect(sinArbolesEnCalzada(quedan, calle)).toEqual(quedan)
  })
})

test('arbolesEnCalzada los cuenta sobre los datos servidos', () => {
  const lista = [arbol(50, 101, 1), arbol(50, 109, 1), arbol(50, 101, 2)]
  expect(arbolesEnCalzada(lista, calle)).toEqual([lista[0]])
})
