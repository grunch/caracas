import { describe, expect, test } from 'vitest'
import { pruebaDeAgua, retirarArbolesDelAgua } from '../../tools/arboles-agua-lib.mjs'

// una quebrada de norte a sur, x de 100 a 112, con una isla en medio
const QUEBRADA = [[[100, 0], [112, 0], [112, 400], [100, 400]], [[104, 200], [108, 200], [108, 210], [104, 210]]]
const arbol = (x, y, vida = {}) => ({ x, y, r: 6, nace: 0, muere: 0, silvestre: true, ...vida })

describe('los árboles en el agua de una época (#977)', () => {
  test('el que está en el cauce falta solo en esa época', () => {
    const { arboles, retirados } = retirarArbolesDelAgua([arbol(106, 50)], [QUEBRADA], 1)
    expect(retirados).toBe(1)
    expect(arboles.map(({ nace, muere }) => [nace, muere])).toEqual([[0, 1], [2, 0]])
  })

  test('el de la orilla se queda, aunque su copa cuelgue sobre el agua, y el de la isla también', () => {
    const lista = [arbol(98, 50), arbol(106, 205)]
    expect(retirarArbolesDelAgua(lista, [QUEBRADA], 1)).toEqual({ arboles: lista, retirados: 0 })
  })

  test('el que no vive en esa época no se toca; el que solo vivía en ella, no queda', () => {
    const lista = [arbol(106, 50, { nace: 3 }), arbol(106, 60, { nace: 1, muere: 2 })]
    const { arboles, retirados } = retirarArbolesDelAgua(lista, [QUEBRADA], 1)
    expect(retirados).toBe(1)
    expect(arboles).toEqual([lista[0]])
  })

  test('la prueba distingue los cuerpos aunque compartan filas', () => {
    const enAgua = pruebaDeAgua([QUEBRADA, [[[200, 0], [220, 0], [220, 40], [200, 40]]]])
    expect([[106, 10], [150, 10], [210, 10], [210, 60]].map(([x, y]) => enAgua(x, y))).toEqual([true, false, true, false])
  })
})
