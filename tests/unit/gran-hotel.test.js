import { expect, it } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'

it('releva el Gran Hotel por el Teatro Ávila en el mismo solar', () => {
  const hotel = HITOS.find(h => h.id === 'gran-hotel-caracas')
  const teatro = HITOS.find(h => h.id === 'teatro-avila')
  expect(hotel).toBeDefined()
  expect([hotel.x, hotel.y, hotel.nace, hotel.muere]).toEqual([teatro.x, teatro.y, 3, teatro.nace])
  expect(hotel.partes.map(p => p.nace)).toEqual([3, 4])
  expect(hotel.partes.map(p => p.muere)).toEqual([4, 6])
})
