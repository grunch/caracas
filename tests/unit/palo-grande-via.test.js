import { expect, test } from 'vitest'
import { ejesDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { reservasDeRamal } from '../../tools/ramal-palo-grande.mjs'
import { heredadasEnHitos } from '../../tools/heredadas-hitos-lib.mjs'

test('la vía se mantiene entre los dos frentes del plano de 1936 desde Jesús hasta plaza Italia', () => {
  const eje = ejesDCN.paloGrande
  expect(eje[0]).toEqual(ejesDCN.oeste.at(-1))
  for (const [x, norte, sur] of [
    [7100, 8078.5, 8098.5], [7050, 8112.5, 8134], [7025, 8129, 8148.5],
    [6975, 8154, 8176.5], [6650, 8326, 8357], [6625, 8342.5, 8373],
    [6550, 8395.5, 8429], [6475, 8488, 8526], [6450, 8522, 8550],
    [6400, 8562, 8593], [6350, 8601, 8630], [6275, 8659.5, 8684],
    [6175, 8710, 8737], [6125, 8729.5, 8754], [6075, 8743.5, 8766.5],
    [6000, 8761.5, 8785.5], [5900, 8785.5, 8810.5],
  ]) {
    const i = eje.findIndex(([a]) => a <= x)
    const [a, b] = eje[i - 1], [c, d] = eje[i]
    const y = b + (x - a) * (d - b) / (c - a)
    expect(Math.abs(y - (norte + sur) / 2) * 0.5, String(x)).toBeLessThanOrEqual(1)
  }
})

test('la reserva vial se aplica a las dos épocas del ramal, sin ocupar el resto del solar', () => {
  for (const e of [1, 2, 3, 4]) expect(reservasDeRamal(e)).toEqual([])
  for (const e of [5, 6]) {
    const plantas = reservasDeRamal(e)
    const datos = {
      vertices: [6348,8614,6353,8614,6353,8623,6348,8623, 6348,8660,6353,8660,6353,8670,6348,8670],
      techos: [[0,4],[4,4]], vida: [[2,e],[2,e]], paletas: [1,1],
    }
    expect(heredadasEnHitos(datos, e, {plantas, zonas:[]}).map(c => c.i)).toEqual([0])
  }
})

test('los árboles que se reponen desde un patio heredado tampoco vuelven a la vía', async () => {
  const { despejarArbolado } = await import('../../tools/ramal-palo-grande.mjs')
  const dentro = { x: 7110, y: 8084, nace: 5, muere: 6 }
  const fuera = { x: 7110, y: 8130, nace: 5, muere: 6 }
  const viejo = { ...dentro, nace: 3, muere: 0 }
  const manzanas = [{ arboles: [dentro, fuera] }]
  const r = despejarArbolado(manzanas, [dentro, fuera, viejo], 5)
  expect(r.manzanas[0].arboles).toEqual([fuera])
  expect(r.arboles).toEqual([fuera, { ...viejo, muere: 5 }])
  expect(despejarArbolado(manzanas, [viejo], 4)).toEqual({ manzanas, arboles: [viejo] })
  expect(manzanas[0].arboles).toHaveLength(2)
})
