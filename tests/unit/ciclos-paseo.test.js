import { test, expect } from 'vitest'
import { verificarCiclo, comprobarSerie, referenciaEstable } from '../../tools/rendimiento/ciclos-paseo.mjs'

const cerca = { aPie: true, filas: [0, 1], posicion: [1, 2, 3], bytes: 200000, nivel: 1 }
const valle = { pendientes: 0, aPie: false, filas: [], posicion: [0, 0, 2500, 0, 1], bytes: 0, nivel: 0, geometrias: 405, texturas: 23 }
test('detecta poses duplicadas, cambios de cámara y memoria retenida al salir', () => {
  verificarCiclo(cerca, cerca, valle)
  for (const cambio of [{ filas: [0, 0] }, { posicion: [1, 2, 4] }, { bytes: 2097153 }]) {
    expect(() => verificarCiclo(cerca, { ...cerca, ...cambio }, valle)).toThrow()
  }
  expect(() => verificarCiclo(cerca, cerca, { ...valle, bytes: 1 })).toThrow()
  expect(() => verificarCiclo(cerca, { ...cerca, nivel: 0 }, valle)).toThrow()
})
test('compara los recursos al volver al valle una vez caliente el visor', () => {
  const serie = Array(10).fill(valle)
  comprobarSerie(serie, valle)
  expect(() => comprobarSerie(serie.slice(1), valle)).toThrow()
  for (const k of ['geometrias', 'texturas']) {
    expect(() => comprobarSerie(serie.map((v, i) => ({ ...v, [k]: v[k] + i })), valle)).toThrow()
  }
})

test('la preparación exige una referencia estable y las diez vueltas respetan ese límite', () => {
  const medida = n => ({ ...valle, geometrias: n })
  const inicial = [449, 452, 521, 589, 597, 597].map(medida)
  expect(referenciaEstable(inicial)).toBe(false)
  expect(referenciaEstable([...inicial, medida(597)])).toBe(true)
  expect(referenciaEstable([valle, valle, { ...valle, texturas: 24 }])).toBe(false)
  expect(referenciaEstable([valle])).toBe(false)
  const serie = Array(10).fill(valle)
  expect(() => comprobarSerie(serie, medida(404))).toThrow(/geometrias/)
  expect(() => comprobarSerie(serie.map((m, i) => i === 5 ? medida(406) : m), valle)).toThrow(/geometrias/)
})

test('el nivel cero de Bajo no basta para demostrar la salida al mapa', () => {
  const bajo = { ...cerca, nivel: 0, bytes: 0, filas: [] }
  verificarCiclo(bajo, bajo, valle)
  for (const cambio of [{ aPie: true }, { posicion: [0, 0, 40, 0, 1] }, { posicion: [0, 0, 2500, 1, 1] }]) {
    expect(() => verificarCiclo(bajo, bajo, { ...valle, ...cambio })).toThrow(/mapa/)
  }
})

test('tres recuentos iguales antes de subir las baldosas no fijan la referencia', () => {
  const esperando = { ...valle, geometrias: 503, pendientes: 94 }
  expect(referenciaEstable([esperando, esperando, esperando])).toBe(false)
  expect(referenciaEstable([esperando, valle, valle])).toBe(false)
  expect(referenciaEstable([esperando, valle, valle, valle])).toBe(true)
})
