import { expect, test } from 'vitest'
import { filasDeFirme, FIRMES_CENTRO } from '../../src/firmes.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { GLSL_SUELO } from '../../src/shader/suelo.js'

test('el guijarro se limita a las tres primeras épocas y al casco inferido', () => {
  expect(FIRMES_CENTRO.map(f => f.anio)).toEqual([1772, 1843, 1889])
  for (const ficha of FIRMES_CENTRO) {
    expect(ficha.material).toBe('empedrado')
    expect(ficha.limite).toBe('inferido')
    expect(ficha.fuente).toMatch(/^https:/)
  }
  for (const anio of [1843, 1889]) expect(filasDeFirme(anio)).toEqual(filasDeFirme(1772))
  expect(filasDeFirme(1936).some(Boolean)).toBe(false)
  expect(GLSL_SUELO).toContain('epoca > 1.5 && epoca < 3.5')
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

test('las calles del damero de 1843 no tapan el empedrado con una losa de tierra', () => {
  expect(HITOS.map(h => h.id)).not.toContain('salida-damero-jesurun')
})
