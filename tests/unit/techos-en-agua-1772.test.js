import { describe, expect, test } from 'vitest'
import { metrosEnAgua } from '../../tools/techos-en-agua-1772-lib.mjs'
import { pruebaDeAgua } from '../../tools/arboles-agua-lib.mjs'

const cuadro = (techo, [x0, y0, x1, y1]) => [
  { techo, puntos: [[x0, y0], [x1, y0], [x1, y1]] }, { techo, puntos: [[x0, y0], [x1, y1], [x0, y1]] },
]

describe('la puerta de techos en el agua de 1772 (#977)', () => {
  test('mide solo lo que cae en el agua, sin contar dos veces la arista común', () => {
    // Arrange: quebrada de x 100 a 112 px (6 m); la casa 7 entra 6 px a lo largo de 40 px: 3 × 20 = 60 m²
    const enAgua = pruebaDeAgua([[[[100, -50], [112, -50], [112, 200], [100, 200]]]])
    // Act
    const m2 = metrosEnAgua([...cuadro(7, [60, 0, 106, 40]), ...cuadro(8, [0, 0, 100, 40])], enAgua, { metro: 0.5 })
    // Assert
    expect(m2.get(7)).toBeCloseTo(60, 0)
    expect(m2.has(8)).toBe(false)
  })
})
