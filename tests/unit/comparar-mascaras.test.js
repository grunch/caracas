import { expect, test } from 'vitest'
import { comparar, ensayo } from '../../tools/rendimiento/comparar-mascaras.mjs'

test('al ampliar se interpolan en el centro de cada texel los datos RGB aun con alfa cero', () => {
  const chica = { width: 2, height: 1, data: [255,0,0,0, 0,255,0,0] }
  const grande = { width: 4, height: 1, data: [255,0,0,0, 191,64,0,0, 64,191,0,0, 0,255,0,0] }
  expect(comparar(grande, chica).agua).toEqual({ positivos: 2, perdidos: 0, añadidos: 0, errorMedio: 0 })
  expect(comparar(grande, chica).vegetacion.errorMedio).toBe(0)
})

test('el informe distingue los bordes de manzana y la estimación de patios', () => {
  const grande = { width: 1, height: 2, data: [0,0,0,0, 0,0,255,255] }
  const chica = { width: 1, height: 1, data: [0,0,0,255] }
  const resultado = comparar(grande, chica)
  expect(resultado.manzana.añadidos).toBe(1)
  expect(resultado.edificado.perdidos).toBe(1)
  expect(resultado.patio.añadidos).toBe(2)
})

test('los dos tamaños se generan de las clases y patios originales y el agua conserva el canal R', async () => {
  const datos = new Uint8Array(16 * 8).fill(7)
  const resultado = await ensayo({ datos, ancho: 16, alto: 8 }, new Uint8Array(datos.length), 8)
  expect(resultado.canales.agua.positivos).toBe(32)
  expect(resultado.canales.agua.perdidos).toBe(0)
  expect(resultado.canales.manzana.positivos).toBe(0)
  expect(resultado.chica.length).toBeGreaterThan(0)
})
