import { expect, test } from 'vitest'
import { compararTandas } from '../../tools/ci/comparar-tandas.mjs'

const pesos = { a: 10, b: 8, c: 6, d: 5, e: 4, f: 2, g: 1 }
const intento = (id, ms) => ({ archivo: id, id, ms, inicio: 1, intento: 0, estado: 'passed' })
function serie() {
  return ['ag', 'b', 'c', 'd', 'e', 'f'].map((grupo, i) => ({
    run: '11', intento: '1', sha: 'x', evento: 'push', muestra: 'y', version: '1', estado: 'passed',
    tanda: i + 1, esperadas: [...grupo], intentos: [...grupo].map(id => intento(id, pesos[id] * 1000)),
  }))
}

test('las tres simulaciones conservan los archivos y sus duraciones observadas', () => {
  const resultado = compararTandas(serie(), pesos)
  expect(resultado.map(r => r.cantidad)).toEqual([4, 5, 6])
  expect(resultado.map(r => r.maximoMs)).toEqual([10000, 10000, 10000])
  expect(resultado.map(r => r.totalMs)).toEqual([36000, 36000, 36000])
  expect(resultado[2].brechaMs).toBe(7000)
})

test('un omitido no genera duración y el reintento cuenta con su espera', () => {
  const informes = serie()
  informes[0].intentos[1].estado = 'skipped'
  informes[0].intentos[0].estado = 'failed'
  informes[0].intentos.push({ ...intento('a', 2000), intento: 1, inicio: 14001 })
  expect(compararTandas(informes, pesos)[2]).toMatchObject({ totalMs: 41000, maximoMs: 16000, brechaMs: 14000 })
})

test('rechaza archivos partidos, informes ausentes y mezclas de intentos o muestras', () => {
  for (const cambio of [{ intento: '2' }, { muestra: 'z' }, { intentos: [] }, { tanda: 4 }, { estado: 'failed' }]) {
    const informes = serie()
    Object.assign(informes[0], cambio)
    expect(() => compararTandas(informes, pesos)).toThrow()
  }
  const informes = serie()
  informes[1].intentos[0].archivo = 'a'
  expect(() => compararTandas(informes, pesos)).toThrow()
  expect(() => compararTandas(serie().slice(1), pesos)).toThrow()
})
