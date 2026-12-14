import { expect, it } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { MARCAS_SEDES } from '../../src/sedes-datos.js'

it("Edificio Puente Anauco se incorpora en 1946 con su parcela propia", () => {
  const hito = HITOS.find(h => h.id === 'edificio-anauco-residencial')
  expect(hito).toBeDefined()
  expect([hito.nace, hito.muere]).toEqual([6, 0])
  expect(hito.planta[0].length).toBe(9)
  expect(hito.partes[0].cuerpos[0].pisos).toBe(4)
  expect(MARCAS_SEDES.find(m => m.id === hito.id).hito).toBe(hito.id)
})
