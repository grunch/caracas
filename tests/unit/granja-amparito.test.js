import { expect, it } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'

it('White Hall aparece después de 1911 con sus galerías abiertas', () => {
  const casa = HITOS.find(h => h.id === 'granja-amparito')
  expect(casa).toBeDefined()
  expect([casa.nace, casa.muere]).toEqual([5, 0])
  expect(casa.partes.filter(p => p.h > 0)).toHaveLength(2)
  expect(casa.choque).toHaveLength(12)
  expect(casa.verificar.join(' ')).toMatch(/probable/)
})
