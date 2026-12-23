import { expect, test } from 'vitest'
import { medirPaso, seleccionarTramos } from '../../tools/medir-paso.mjs'

test('la longitud de la invasión pondera el último tramo, ignora duplicados y distingue los dos rieles', () => {
  const eje = [[0,0],[0,0],[2,0],[2.25,0]]
  const r = medirPaso(eje, .5, (x,y) => x > 2 || y > 0, [0, .5, -.5])
  expect(r.metros).toBeCloseTo(1.125)
  expect(r.ocupados).toEqual([.125, 1.125, .125])
  expect(r.primero).toEqual([2.125, 0])
})

test('la perpendicular gira con la vía y mide metros, no píxeles', () => {
  const r = medirPaso([[2,3],[2,7]], .25, x => x < 0, [0,1])
  expect(r.ocupados).toEqual([0,1])
  expect(r.primero).toBeNull()
  expect(() => medirPaso([[0,0],[0,0]], .5, () => false)).toThrow()
})

test('una muestra, una referencia sin eje o un id erróneo no acreditan paso libre', () => {
  const tramo = { id: 'principal', etapas: [{ estado: 'existente', puntos: [[0,0],[1,0]] }] }
  const tramos = [tramo, { id: 'duda', etapas: [{ estado: 'pendiente' }] }]
  expect(() => seleccionarTramos(tramos, ['principal'], { caja: [0,0,3,3] })).toThrow(/muestra/)
  expect(() => seleccionarTramos(tramos, ['principal','duda'])).toThrow(/duda/)
  expect(() => seleccionarTramos(tramos, ['otro'])).toThrow(/otro/)
  expect(seleccionarTramos(tramos, ['principal'], { conteos: {} })).toEqual([tramo])
})

test('el barrido respeta el calce de cada etapa aunque la fuente conserve puntos provisionales', () => {
  const eje = { estado: 'existente', puntos: [[0,0],[1,0]] }
  const duda = { ...eje, medible: false }
  const tramos = [{ id: 'a', etapas: [duda] }, { id: 'b', etapas: [duda, eje] }]
  expect(() => seleccionarTramos(tramos, ['a'])).toThrow(/sin eje/)
  expect(seleccionarTramos(tramos, ['--todos'])).toEqual([{ id: 'b', etapas: [eje] }])
  expect(tramos[1].etapas).toHaveLength(2)
})
