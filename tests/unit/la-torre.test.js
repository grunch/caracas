import { expect, test } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { MARCAS_SEDES } from '../../src/sedes-datos.js'
import { FICHAS_SEDES } from '../../src/sedes-fichas.js'

test('La Torre conserva la esquina genérica hasta 1889 y distingue las dos fachadas posteriores', () => {
  const ids = ['casa-escofet', 'hotel-madrid']
  const edificios = ids.map(id => HITOS.find(h => h.id === id))
  expect(edificios.every(Boolean)).toBe(true)
  expect(edificios.map(h => [h.nace, h.muere, h.partes[0].cuerpos[0].pisos])).toEqual([[4,5,2],[5,0,4]])
  expect(edificios[0].planta[0]).toHaveLength(5)
  expect(edificios[1].planta[0].length).toBeGreaterThan(5)
  for (const h of edificios) {
    expect(MARCAS_SEDES.some(m => m.hito === h.id)).toBe(true)
    expect(FICHAS_SEDES[h.id].textos[0][0]).toBe(h.nace)
    expect(h.planta[0].every(([x,y]) => x >= 9094 && y < 6760)).toBe(true)
  }
})
