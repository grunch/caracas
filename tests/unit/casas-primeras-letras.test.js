import { expect, it } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'

it('el comedor y el módulo de servicio aparecen tras las reformas del siglo XX', () => {
  const casa = HITOS.find(h => h.id === 'casas-primeras-letras')
  expect(casa).toBeDefined()
  expect([casa.nace, casa.muere]).toEqual([1, 0])
  const servicio = casa.partes.find(p => p.ancho === 3.2)
  expect([servicio.nace, servicio.largo, servicio.techo]).toEqual([5, 12.6, 'plano'])
  expect(casa.plantaPorEpoca.find(f => f.nace === 5).poligonos).toHaveLength(2)
})
