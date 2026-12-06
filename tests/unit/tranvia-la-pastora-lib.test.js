import { describe, it, expect } from 'vitest'
import { largoDentro, pisado } from '../../tools/tranvia-la-pastora-lib.mjs'

const cuadrado = [[0, 0], [10, 0], [10, 10], [0, 10]]

describe('lo que el eje del tranvía pisa de las manzanas (tools/tranvia-la-pastora-lib.mjs)', () => {
  it('mide el largo de una polilínea dentro de un polígono, en las mismas unidades', () => {
    expect(largoDentro([[-5, 5], [15, 5]], cuadrado)).toBeCloseTo(10, 9)
    expect(largoDentro([[-5, 5], [5, 5]], cuadrado)).toBeCloseTo(5, 9)
    expect(largoDentro([[2, 2], [8, 2], [8, 20]], cuadrado)).toBeCloseTo(14, 9)
    expect(largoDentro([[20, 20], [30, 30]], cuadrado)).toBe(0)
  })

  it('cuenta bien en un polígono cóncavo, que el segmento cruza dos veces', () => {
    const u = [[0, 0], [10, 0], [10, 10], [7, 10], [7, 3], [3, 3], [3, 10], [0, 10]]
    expect(largoDentro([[-1, 6], [11, 6]], u)).toBeCloseTo(6, 9)
  })

  it('pisado suma por manzana en metros, deja fuera las que no toca y ordena de mayor a menor', () => {
    const manzanas = [
      { id: 'A', poligono: cuadrado },
      { id: 'B', poligono: [[20, 0], [40, 0], [40, 10], [20, 10]] },
      { id: 'C', poligono: [[100, 100], [110, 100], [110, 110]] },
    ]
    const r = pisado([[-10, 5], [50, 5]], manzanas, 0.5)
    expect(r.manzanas).toEqual([{ id: 'B', ejeDentroM: 10 }, { id: 'A', ejeDentroM: 5 }])
    expect(r.ejeDentroM).toBe(15)
  })

  it('usa el límite de la manzana cuando lo tiene', () => {
    const r = pisado([[-10, 5], [50, 5]], [{ id: 'A', poligono: [[0, 0], [40, 0], [40, 10], [0, 10]], limite: cuadrado }], 1)
    expect(r.ejeDentroM).toBe(10)
  })
})
