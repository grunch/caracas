import { describe, it, expect } from 'vitest'
import { metrosEnCalzada, invasiones, AREA_MINIMA_M2 } from '../../tools/techos-en-calzada-1772-lib.mjs'

const METRO = 0.5 // m por px del plano
const triangulosDeCuadro = (techo, [x0, y0, x1, y1]) => [
  { techo, puntos: [[x0, y0], [x1, y0], [x1, y1]] }, { techo, puntos: [[x0, y0], [x1, y1], [x0, y1]] },
]

describe('la puerta de techos en la calzada de 1772 (#799)', () => {
  it('mide el área de techo a menos de la mitad del núcleo del eje, sumando los triángulos de cada casa', () => {
    // Arrange: eje vertical en x = 100 px; núcleo de 4 m = 4 px a cada lado. La casa 7 entra 4 px (2 m) en el núcleo
    // a lo largo de 40 px (20 m): 2 × 20 = 40 m². La casa 8 queda a 10 px del eje.
    const triangulos = [...triangulosDeCuadro(7, [60, 0, 100, 40]), ...triangulosDeCuadro(8, [0, 0, 90, 40])]

    // Act
    const m2 = metrosEnCalzada(triangulos, [[[100, -100], [100, 200]]], { nucleoM: 4, metro: METRO })

    // Assert
    expect(m2.get(7)).toBeCloseTo(40, 0)
    expect(m2.has(8)).toBe(false)
  })

  it('una casa recortada hasta el borde del núcleo no cuenta, ni cuenta dos veces el cruce de dos ejes', () => {
    const triangulos = [...triangulosDeCuadro(1, [0, 0, 96, 96]), ...triangulosDeCuadro(2, [96, 96, 110, 110])]
    const ejes = [[[100, -50], [100, 250]], [[-50, 100], [250, 100]]]
    const m2 = metrosEnCalzada(triangulos, ejes, { nucleoM: 4, metro: METRO })
    expect(m2.has(1)).toBe(false)
    expect(m2.get(2)).toBeCloseTo((14 * 14 - 6 * 6) * METRO * METRO, 0) // el cuadro 96–110 menos lo que pasa de 104
  })

  it('falla con cualquier casa sobre la calzada desde el mínimo de la fase 3 (1 m²), de mayor a menor', () => {
    expect(AREA_MINIMA_M2).toBe(1)
    const r = invasiones(new Map([[3, 0.75], [4, 12], [5, 1]]))
    expect(r).toEqual([{ techo: 4, m2: 12 }, { techo: 5, m2: 1 }])
  })
})
