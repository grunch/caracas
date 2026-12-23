import { expect, test } from 'vitest'
import { estadoCorte } from '../e2e/estado-corte.js'

test('la espera inicial distingue la ausencia del visor de una carga sin casas', () => {
  expect(estadoCorte(4, null)).toMatchObject({ listo: false, casas: false, linea: false })
  const lab = { ready: true, lineaDeTiempo: {} }
  expect(estadoCorte(4, lab)).toMatchObject({ listo: true, casas: false, linea: true })
})

test('el informe distingue la ola de la malla y toma el canal de la época solicitada', () => {
  const U = { uEpocaA: { value: 4 }, uOlaEpoca: { value: 8100 },
    uManzanasModernasCanales: { value: { toArray: () => [1, 1, 0] } } }
  const lab = { ciudad: { U }, detalleColonial: { cuenta: { mallas: 0 } } }
  expect(estadoCorte(6, lab)).toMatchObject({ epoca: 4, ola: 8100, canal: 0, mallas: 0 })
  expect(estadoCorte(5, lab).canal).toBe(1)
})
