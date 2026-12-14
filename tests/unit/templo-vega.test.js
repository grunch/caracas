import { expect, it } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'

it('distingue el templo colonial de las reconstrucciones tras 1812', () => {
  const templo = HITOS.find(h => h.id === 'templo-vega')
  expect(templo).toBeDefined()
  expect([templo.nace, templo.muere]).toEqual([1, 0])
  expect(templo.planta).toHaveLength(3)
  expect(templo.partes.filter(p => p.tipo === 'cuerpo').every(p => p.techo === 'dos')).toBe(true)
  expect(templo.verificar.join(' ')).toMatch(/margen/)
})
