import { expect, test } from 'vitest'
import { entreQuebradas, FIRMES_CENTRO, GLSL_FIRMES } from '../../src/firmes.js'
import { GLSL_SUELO } from '../../src/shader/suelo.js'

test('el guijarro se limita a las tres primeras épocas y al casco inferido', () => {
  expect(FIRMES_CENTRO.map(f => f.anio)).toEqual([1772, 1843, 1889])
  for (const ficha of FIRMES_CENTRO) {
    expect(ficha.material).toBe('empedrado')
    expect(ficha.limite).toBe('inferido')
    expect(ficha.fuente).toMatch(/^https:/)
  }
  expect(entreQuebradas([9060, 6860])).toBe(true)
  expect(entreQuebradas([10994, 7386])).toBe(false)
  expect(GLSL_FIRMES).toContain('smoothstep(3.25, 3.5, epoca)')
})

test('sin campo de manzanas no se rellena la ciudad ni se dibuja una cuneta de 1772 en 1889', () => {
  expect(GLSL_SUELO).toContain('calleDelXIX')
  expect(GLSL_SUELO).toContain('distanciaAlEje = 1.5')
  expect(GLSL_SUELO).toContain('calleAncha * (1.0 - verde)')
})

test('una ola sin un canal activo no convierte los patios en calles', async () => {
  const { GLSL_SUELO_MANZANAS } = await import('../../src/shader/suelo-manzanas.js')
  expect(GLSL_SUELO_MANZANAS).toContain('calleDelXIX = uManzanasOn * adentro * dot(rige.yz, vec2(1.0) - verde.yz)')
  expect(GLSL_SUELO).not.toContain('uManzanasOn * (1.0 - verde)')
})
