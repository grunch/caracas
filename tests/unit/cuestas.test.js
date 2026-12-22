import { expect, test } from 'vitest'
import { GLSL_RELIEVE, baseEnCuesta } from '../../src/relieve.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { ShaderLib } from 'three'

test('un ala de patio no se hunde al subir la cuesta ni levanta el acceso (#982)', () => {
  const centro = 36
  for (const piso of [33, 36, 37, 38.31, 39.5, 40.8, 84]) {
    const base = baseEnCuesta(centro, piso)
    expect(base + 2.3).toBeGreaterThan(piso)
    expect(base).toBeLessThanOrEqual(Math.max(centro, piso))
    if (piso <= 37) expect(base).toBe(centro)
  }
})

test('el shader conserva el pie y corrige juntos el alero y la referencia de fachada', () => {
  const { material } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  const s = { ...ShaderLib.lambert, uniforms: {} }
  material.onBeforeCompile(s)
  expect(GLSL_RELIEVE).toContain('max(base, local - 1.3)')
  expect(GLSL_RELIEVE).toContain('esPie ? min(s, local) - 0.5 : baseEnCuesta(s, local)')
  expect(s.vertexShader).toContain('vBase = baseEnCuesta(vBase, sueloEn(enMundo.xz))')
})
