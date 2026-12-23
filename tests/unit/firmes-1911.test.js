import { GLSL_MANZANAS_MODERNAS } from '../../src/suelo-manzanas-modernas.js'
import { expect, test } from 'vitest'
import { GLSL_FIRMES } from '../../src/shader/firmes.js'
import { GLSL_SUELO } from '../../src/shader/suelo.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { instalarPavimentos } from '../../src/graficos/pavimentos.js'
import { ShaderLib } from 'three'

test('1911 distingue el cemento central del canto en las calles exteriores de la ciudad', () => {
  expect(GLSL_FIRMES).toContain('float cemento = 0.0')
  expect(GLSL_SUELO).toContain('float casco = empedradoEn(hoja * uHoja)')
  expect(GLSL_SUELO).toContain('calzada.x > 0.0 && uFirme[0].w > 0.0')
  expect(GLSL_MANZANAS_MODERNAS).toContain('calle1911 = canales.x * adentro * (1.0 - verde.x)')
  expect(GLSL_SUELO).toContain('vec2 calzada = (vec2(calle1911) + calleDespues) * ciudad')
  expect(GLSL_SUELO).toContain('mix(EMPEDRADO, CEMENTO, casco)')
  expect(GLSL_SUELO).toContain('calzada.y * (1.0 - casco)')
})

test('el acabado de cemento respeta la escala y el agua en el shader ensamblado', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50,50] }, metro: 1, mapa: null })
  instalarPavimentos(ciudad)
  const s = { ...ShaderLib.lambert, uniforms: {} }
  ciudad.material.onBeforeCompile(s)
  expect(s.fragmentShader).toContain('cemento*cerca')
  expect(s.fragmentShader).toContain('*(1.-agua)*(1.-planoViejo)')
})
