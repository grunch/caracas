import { expect, it } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'

it('sitúa la casa de 1760 en 1772 y el volumen documentado tras la reforma en 1936', () => {
  const casa = HITOS.find(h => h.id === 'casa-hacienda-la-vega')
  expect(casa?.nace).toBe(1)
  expect(casa.muere).toBe(0)
  expect(casa.partes.filter(p => p.nace === 5).length).toBeGreaterThan(0)
  expect(casa.partes.some(p => !p.nace)).toBe(true)
})
