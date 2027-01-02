import { test, expect } from 'vitest'
import { glslSuelosPropios } from '../../src/hitos/suelos-propios.js'

const plano = { plaza: [0, 0] }
const poligono = [[0, 0], [5, 0], [0, 5]]

test('antes del primer suelo propio omite los recintos sin cortar la ola de entrada ni la de salida', () => {
  const hito = { x: 2, y: 2, nace: 5, sueloPropio: [poligono],
    sueloPropioPorEpoca: [{ nace: 3, muere: 5, poligono }] }
  const glsl = glslSuelosPropios(plano, 1, [hito])
  const corte = glsl.indexOf('if(e<=2.50000)return false;')
  expect(corte).toBeGreaterThan(glsl.indexOf('float e=epocaAqui(length(p));'))
  expect(corte).toBeLessThan(glsl.indexOf('if(p.x>'))
  expect(glsl).toContain('vivoEn(vec2(3.00000,5.00000),e)')
  expect(glsl).toContain('vivoEn(vec2(5.00000,0.00000),e)')
})

test('un suelo sin fecha rige desde el inicio y la lista vacía genera GLSL válido', () => {
  const hito = { x: 2, y: 2, sueloPropio: [poligono] }
  expect(glslSuelosPropios(plano, 1, [hito])).toContain('if(e<=-0.50000)return false;')
  expect(glslSuelosPropios(plano, 1, [])).toBe('bool bajoSueloPropio(vec2 p){return false;}')
})

test('un recinto solo se recorta con su hito en la escena: los de 1946 llegan aparte', () => {
  const de = (nace) => glslSuelosPropios(plano, 1, [{ x: 2, y: 2, nace, sueloPropio: [poligono] }])
  expect(de(3)).toContain('&&hitoEnEscena(3.00000)')
  expect(de(6)).toContain('&&hitoEnEscena(6.00000)')
})
