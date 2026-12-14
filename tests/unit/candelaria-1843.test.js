import { expect, test } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

test('en 1843 el paso de Candelaria dobla hacia el Anauco y termina en la orilla', async () => {
  const hito = HITOS.find(h => h.id === 'salida-anauco-1843')
  expect(hito && [hito.nace, hito.muere, hito.transitable]).toEqual([2, 3, true])
  const { tramos } = await registroDelProyecto()
  const etapa = tramos.find(t => t.id === 'candelaria:1843').etapas[0]
  expect(etapa.puntos[0]).toEqual([11340, 7175])
  expect(etapa.puntos.at(-1)).toEqual([11530, 7224])
  expect(etapa.puntos.length).toBeGreaterThan(3)
})

test('el acceso de la cuadra 156 acaba en el borde edificado junto a la w', async () => {
  const hito = HITOS.find(h => h.id === 'salida-valle-1843')
  expect(hito && [hito.nace, hito.muere, hito.transitable]).toEqual([2, 3, true])
  const { tramos } = await registroDelProyecto()
  const etapa = tramos.find(t => t.id === 'acceso-valle:1843').etapas[0]
  expect(etapa.puntos.at(-1)).toEqual([9716, 9318])
})
