import { expect, test } from 'vitest'
import { FRAGMENTO_ACABADO } from '../../src/shader/acabado.js'
import { gradacion, respuestaDeLuz } from '../../src/graficos/iluminacion.js'

test('separa el grano de tinta de la línea en color y conserva la respuesta del papel', () => {
  const color = gradacion(FRAGMENTO_ACABADO)
  expect(color).toContain('0.115')
  expect(color).toContain('1.0-uColor')
  expect(FRAGMENTO_ACABADO).not.toContain('0.115')
  expect(respuestaDeLuz(.5)).toBeLessThan(.63)
  expect(respuestaDeLuz(.18)).toBeGreaterThan(.2)
  expect(respuestaDeLuz(1)).toBeCloseTo(1)
})
