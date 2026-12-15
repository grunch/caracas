import { expect, test } from 'vitest'
import { registroDelProyecto } from '../../tools/red-vial.mjs'
import { HITOS } from '../../src/hitos/datos/index.js'

test('la Sucre junto a Las Tinajitas conserva su sección anterior a 1952', async () => {
  const { tramos } = await registroDelProyecto()
  const salida = tramos.find(t => t.id === 'salida:sucre-tinajitas')
  expect(salida?.etapas.map(e => [e.anio, e.ancho_m])).toEqual([[1936, 12.5], [1946, 12.5]])
  const hito = HITOS.find(h => h.id === 'salida-sucre-tinajitas')
  expect([hito.nace, hito.muere]).toEqual([5, 0])
  expect(hito.transitable).toBe(true)
})
