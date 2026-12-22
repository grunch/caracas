import { expect,test } from 'vitest'
import { ShaderLib } from 'three'
import { crearMaterialCiudad } from '../../src/material.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'
import { instalarPavimentos } from '../../src/graficos/pavimentos.js'
import { corriente, instalarAgua } from '../../src/graficos/riberas.js'

test('la corriente se limita al tramo acreditado, con reserva inmóvil',()=>{
 for(const e of [1,2,3,4,5,6]){
  expect(corriente(9440,9452,e)).toBe(e>=3 && e<=5)
  expect(corriente(14328,8032,e)).toBe(false)
 }
})
test('puentes y orillas comparten fase sin crear otra superficie ni textura',()=>{
 const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
 const entorno=instalarPavimentos(ciudad)
 const hitos=crearMaterialHitos({U:ciudad.U})
 expect(hitos.fragmentShader).not.toContain('tono=caudal(')
 expect(hitos.fragmentShader).not.toContain('acabadoHito(')
 instalarAgua(ciudad,entorno,new URLSearchParams('quieto'),()=>{})
 entorno.hitos(hitos)
 const s={...ShaderLib.lambert,uniforms:{}}
 ciudad.material.onBeforeCompile(s)
 expect(s.fragmentShader).toContain('return riberaEn(')
 expect(hitos.fragmentShader).toContain('tono=caudal(')
 expect(hitos.fragmentShader).toContain('tono = acabadoHito(')
 expect(hitos.fragmentShader).toContain('float detallePiso =')
 expect(s.uniforms.uFlujo).toBe(hitos.uniforms.uFlujo)
 expect(hitos.uniforms.uFlujo.value).toBe(0)
 expect(s.fragmentShader).toContain('firmeDeCalle')
})
