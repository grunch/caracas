import { test,expect } from 'vitest'
import { ShaderLib } from 'three'
import { crearMaterialCiudad } from '../../src/material.js'
import { crearCielo } from '../../src/cielo.js'
import { FRAGMENTO_ACABADO } from '../../src/shader/acabado.js'
import { CARPINTERIA } from '../../src/color-calle.js'
import { carpinteria } from '../../src/graficos/carpinteria.js'
import { instalarLuz, gradacion, respuestaDeLuz } from '../../src/graficos/iluminacion.js'

test('la casa colonial comparte la luz y el cielo lee la dirección del sol de la ciudad',()=>{
 const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
 const cielo=crearCielo({U:ciudad.U})
 const s={...ShaderLib.lambert,uniforms:{}}
 instalarLuz(ciudad,cielo)
 ciudad.material.onBeforeCompile(s)
 expect(s.fragmentShader).not.toMatch(/conSol\s*=\s*iluminarManzana/)
 expect(s.fragmentShader).toMatch(/reflectedLight\.indirectDiffuse\s*\* mix\(vec3\([^)]+\),[^;]+\)\s*\+\s*reflectedLight\.directDiffuse/)
 expect(cielo.malla.material.fragmentShader).toMatch(/uColor[^;]+smoothstep\([^)]+cosSol\)/)
 expect(cielo.malla.material.uniforms.uSol).toBe(ciudad.U.uSol)
})
test('la corrección tonal sólo se aplica una vez y antes del grano',()=>{
 const s=gradacion(FRAGMENTO_ACABADO)
 expect(s.match(/vec3 rebote/g)).toHaveLength(1)
 expect(s.indexOf('vec3 rebote')).toBeGreaterThan(s.indexOf('if (uColor > 0.0 && hayAlgo > 0.5)'))
 expect(s.indexOf('vec3 rebote')).toBeLessThan(s.indexOf('float fibra'))
 expect(s).toContain('float lejania')
})

test('el horizonte se aclara sin virar a crema y la cúpula de tinta conserva su papel', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50,50] }, metro: 1, mapa: null })
  const cielo = crearCielo({ U: ciudad.U })
  const u = cielo.malla.material.uniforms
  const papel = u.uTinta_horizonte.value.clone()
  instalarLuz(ciudad, cielo)
  const arriba = u.uColor_cenit.value
  const abajo = u.uColor_horizonte.value
  expect(arriba.b - arriba.r).toBeGreaterThan(.6)
  expect(abajo.r).toBeGreaterThan(arriba.r)
  expect(abajo.b).toBeGreaterThan(abajo.g)
  expect(abajo.g).toBeGreaterThan(abajo.r)
  expect(u.uTinta_horizonte.value).toEqual(papel)
})

test('la respuesta de la visita normal conserva el negro y el blanco y abre los tonos medios', () => {
  expect(respuestaDeLuz(0)).toBe(0)
  expect(respuestaDeLuz(1)).toBeCloseTo(1)
  expect(respuestaDeLuz(.18)).toBeGreaterThan(.2)
  expect(respuestaDeLuz(.02)).toBeLessThan(.02)
  for (let i = 1; i <= 255; i++) {
    expect(respuestaDeLuz(i / 255)).toBeGreaterThan(respuestaDeLuz((i - 1) / 255))
  }
})

test('las piezas de cerca incluyen los verdes y azules de los postigos de la vivienda', () => {
  const frente = { largo: 12, desde: 0, hasta: 12, altoPiso: 5, pisos: 1, estilo: 0 }
  const tonos = new Set([0, 1, 2, 3].flatMap(semilla =>
    carpinteria({ ...frente, semilla }).filter(p => p.tipo === 'postigo').map(p => p.color)))
  expect(tonos.has(CARPINTERIA.verde)).toBe(true)
  expect(tonos.has(CARPINTERIA.azul)).toBe(true)
})

test('la piedra conserva el contraste de las juntas bajo el cielo azul de la visita', () => {
  const ciudad = crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  const shader = { ...ShaderLib.lambert, uniforms: {} }
  instalarLuz(ciudad)
  ciudad.material.onBeforeCompile(shader)
  expect(shader.fragmentShader).toContain('mix(vec3(.76,.97,1.39), vec3(.63,.62,.76), empedrado)')
})
