import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'

test('la sección de España se limita a las dos cuadras medidas en el DCN', () => {
  const tramo = salidas.find(([id]) => id === 'espana-central')
  expect(tramo?.slice(2,4)).toEqual([1936,12.7])
  expect(tramo[4][0]).toEqual([1965,5160])
  expect(tramo[4].at(-1)).toEqual([1912,5400])
  expect(HITOS.find(h => h.id === 'salida-espana-central')?.nace).toBe(5)
})
