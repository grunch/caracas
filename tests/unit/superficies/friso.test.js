import { it, expect } from 'vitest'
import { DirectionalLight, ShaderLib } from 'three'
import { crearMaterialCiudad } from '../../../src/material.js'
import { configurarSol } from '../../../src/graficos/sol.js'
import { aplicarEntorno } from '../../../src/graficos/entorno-fisico.js'
import { crearMaterialHitos } from '../../../src/hitos/material.js'

it('comparte el pie local del friso y deja libres los huecos, medianeras y techos', () => {
  const ciudad = crearMaterialCiudad({ plano:{ ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  ciudad.U.uDetalleZona = { value:2 }
  configurarSol(ciudad.U,new DirectionalLight())
  const perfil = aplicarEntorno(ciudad,{ mipmaps:[] },{ uniforms:{} },new URLSearchParams('detalleZona=1'))
  function compilar() {
    const s = { ...ShaderLib.lambert, uniforms:{} }
    ciudad.material.onBeforeCompile(s)
    return s
  }
  const s = compilar()
  expect(s.uniforms.uDetalleZona).toBe(ciudad.U.uDetalleZona)
  expect(s.fragmentShader).toContain('vFaldon.z < -.5')
  expect(s.fragmentShader).toContain('vMundo.y-vBase')
  expect(s.fragmentShader).toContain('gFriso')
  expect(s.fragmentShader).toContain('vTecho > .5')
  for (const shader of [s.fragmentShader,crearMaterialHitos(ciudad).fragmentShader]) {
    expect(shader).toContain('void enlucidoLocal(')
  }
  perfil.actualizar(1)
  expect(compilar().fragmentShader).not.toContain('enlucidoLocal')
})
