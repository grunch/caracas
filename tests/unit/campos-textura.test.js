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

test('en liviano un campo sin variante reducida usa el WebP completo y no vuelve al PNG', () => {
  // Arrange: el índice de un campo al que el pipeline no le generó -2k porque no ahorraba bytes (#477)
  const sinReducido = { 'plano/calles-1772.png': { completo: 'plano/calles-1772.webp' } }

  // Act
  const elegida = rutaCampo('plano/calles-1772.png', sinReducido, true)

  // Assert: medido en el release datos-2026-12-01-1bc80d4, el PNG pesa 404.196 bytes y el WebP completo
  // 110.100, así que caer al PNG haría que el modo que existe para bajar menos bajara 3,7 veces más
  expect(elegida).toBe('plano/calles-1772.webp')
})
