import { expect, test } from 'vitest'
import { rutaCampo } from '../../src/campos-textura.js'

const campos = { 'plano/suelo-manzanas.png': { completo: 'plano/suelo-manzanas.webp', reducido: 'plano/suelo-manzanas-2k.webp' }, 'plano/crece.png': { completo: 'plano/crece.webp', reducido: 'plano/crece-2k.webp' } }

test('elige el nivel reducido de distancias en liviano y mantiene compatibilidad con releases anteriores', () => {
  expect(rutaCampo('plano/suelo-manzanas.png', campos, true)).toBe('plano/suelo-manzanas-2k.webp')
  expect(rutaCampo('plano/suelo-manzanas.png', campos, false)).toBe('plano/suelo-manzanas.webp')
  expect(rutaCampo('plano/suelo-manzanas.png', {}, true)).toBe('plano/suelo-manzanas.png')
})

test('crecimiento conserva la rejilla usada por el buscador y el retiro de árboles', () => {
  expect(rutaCampo('plano/crece.png', campos, true)).toBe('plano/crece.webp')
})
