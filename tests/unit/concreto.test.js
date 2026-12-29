import { expect, test } from 'vitest'
import { ShaderLib } from 'three'
import { crearMaterialCiudad } from '../../src/material.js'
import { ANCHO_JUNTA_M, JUNTA_VISIBLE_PX, LADO_LOSA_M } from '../../src/graficos/concreto.js'
import { instalarPavimentos } from '../../src/graficos/pavimentos.js'
import { CEMENTO } from '../../src/shader/firmes.js'

const enPantalla = (lineal) => 255 * (1.055 * lineal ** (1 / 2.4) - 0.055)

test('el concreto es un gris medio: ni cal ni asfalto', () => {
  // 1948-commons-hotel-majestic y 1950-commons-gradillas-a-sociedad: calzada gris, más oscura que las fachadas claras
  for (const canal of CEMENTO.map(enPantalla)) {
    expect(canal).toBeGreaterThan(140)
    expect(canal).toBeLessThan(170)
  }
  expect(CEMENTO[0]).toBeGreaterThan(CEMENTO[2]) // apenas cálido, como el resto del suelo
})

test('las juntas de las losas se ven a pie y se apagan antes de formar rayas de lejos', () => {
  const [entera, nada] = JUNTA_VISIBLE_PX // metros por píxel
  expect(entera).toBeGreaterThanOrEqual(0.08)
  expect(nada).toBeLessThan(LADO_LOSA_M / 4)
  expect(ANCHO_JUNTA_M).toBeLessThan(0.05)
})

test('el casco y las obras de 1919 comparten el mismo acabado en el shader ensamblado', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  instalarPavimentos(ciudad)
  const s = { ...ShaderLib.lambert, uniforms: {} }
  ciudad.material.onBeforeCompile(s)
  expect(s.fragmentShader.match(/float concretoGastado\(/g)).toHaveLength(1)
  expect(s.fragmentShader).toContain('mix(1.,concretoGastado(p,uv,px),cemento*cerca)')
  expect(s.fragmentShader).toContain('firme=CEMENTO*concretoGastado(p,')
})

test('en 1946 la hoja del plano no apaga el acabado de las calles en modo color', () => {
  // la hoja de 1946 se carga sola y tapa el papel (planoViejo); el suelo de color sale de las manzanas modernas
  const ciudad = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  instalarPavimentos(ciudad)
  const s = { ...ShaderLib.lambert, uniforms: {} }
  ciudad.material.onBeforeCompile(s)
  const firme = s.fragmentShader.slice(s.fragmentShader.indexOf('vec3 firmeDeCalle('), s.fragmentShader.indexOf('vec3 sueloColor('))
  expect(firme).toContain('float tapado=planoViejo*(1.-modernasActivas(epoca));')
  expect(firme.match(/planoViejo/g)).toHaveLength(1)
  expect(s.fragmentShader.indexOf('float modernasActivas(')).toBeLessThan(s.fragmentShader.indexOf('vec3 firmeDeCalle('))
})
