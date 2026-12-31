import { it, expect } from 'vitest'
import { ShaderLib, DirectionalLight } from 'three'
import { crearMaterialCiudad } from '../../../src/material.js'
import { configurarSol } from '../../../src/graficos/sol.js'
import { aplicarEntorno } from '../../../src/graficos/entorno-fisico.js'
import { profundidad, desplazamiento } from '../../../src/graficos/superficies/vanos.js'

it('el fondo queda centrado de frente y su desplazamiento rasante está acotado en ambos sentidos', () => {
  expect(desplazamiento(0,1)).toBe(0)
  for (const lateral of [.15,.5,.9,1]) {
    expect(desplazamiento(-lateral,.01)).toBe(-desplazamiento(lateral,.01))
    expect(desplazamiento(lateral,.01)).toBeLessThanOrEqual(profundidad)
  }
})

it('solo toca el interior ya abierto, antes de reja y marco, con una sola declaración del perfil', () => {
  const ciudad = crearMaterialCiudad({ plano:{ ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  configurarSol(ciudad.U,new DirectionalLight())
  aplicarEntorno(ciudad,{ mipmaps:[] },{ uniforms:{} },new URLSearchParams('detalleZona=1'))
  const s = { ...ShaderLib.lambert, uniforms:{} }
  ciudad.material.onBeforeCompile(s)
  const gl = s.fragmentShader
  expect(gl.match(/uniform float uDetalleZona;/g)).toHaveLength(1)
  const i = gl.indexOf('huecoLocal(adentro')
  expect(i).toBeGreaterThan(gl.indexOf('sinFriso(lleno(caja(q, e)'))
  expect(i).toBeLessThan(gl.indexOf('enrejado(c, k, estilo'))
  expect(gl).toContain('vFaldon.z < -.5')
  expect(gl).toContain('es(tipo,VIDRIERA)')
})
