import { expect, test } from 'vitest'
import { OBRAS_1919 } from '../../src/graficos/pavimentos.js'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

test('solo se infieren materiales a partir de pares de esquinas identificados', () => {
  expect(OBRAS_1919.map(t => t.esquinas)).toEqual([
    ['El Coliseo', 'Corazón de Jesús'], ['Corazón de Jesús', 'Perico'],
    ['Perico', 'San Lázaro'], ['San Roque', 'El Rosario'],
    ['Maderero', 'Puente Nuevo'], ['Aserradero', 'El Silencio'],
  ])
  for (const t of OBRAS_1919) {
    for (const nombre of t.esquinas) expect(esquinas.some(x=>x.nombre===nombre && x.verificado)).toBe(true)
    expect(t.fuente).toMatch(/^https:/)
    expect(t.tramos.length).toBeGreaterThan(0)
    for (const tramo of t.tramos) {
      expect([tramo.desde,tramo.hasta]).toEqual([5,t.esquinas[0] === 'Aserradero' ? 6 : 7])
      expect(tramo.piedra).toBe(t.esquinas[0] === 'Aserradero')
      expect(tramo.confianza).toBe('interpretación')
    }
  }
})
