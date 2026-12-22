import { expect,test,vi } from 'vitest'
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
 expect(hitos.fragmentShader).toContain('epocaAqui(length(vMundo.xz))')
 expect(hitos.fragmentShader).not.toContain('uEpocaAgua')
 for(const clave of ['uAnchoOla','uOlaEpoca','uEpocaDe','uEpocaA']) expect(hitos.uniforms[clave]).toBe(ciudad.U[clave])
 expect(hitos.fragmentShader).toContain('tono = acabadoHito(')
 expect(hitos.fragmentShader).toContain('float detallePiso =')
 expect(s.uniforms.uFlujo).toBe(hitos.uniforms.uFlujo)
 expect(hitos.uniforms.uFlujo.value).toBe(0)
 expect(s.fragmentShader).toContain('firmeDeCalle')
})

test('la corriente vuelve al recuperar el color y respeta el tope por vista',()=>{
 const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[9438,9452]},metro:.5,mapa:null})
 const entorno=instalarPavimentos(ciudad)
 const {U}=ciudad
 U.uEpocaA.value=5
 U.uColor.value=1
 const pedir=vi.fn()
 let t=1000
 vi.stubGlobal('document',{hidden:false})
 vi.stubGlobal('matchMedia',()=>({matches:false}))
 vi.stubGlobal('performance',{now:()=>t})
 try {
   instalarAgua(ciudad,entorno,new URLSearchParams(),pedir)
   const mirar=()=>entorno.agua({position:{x:0,y:0,z:0}})
   mirar()
   expect(pedir).toHaveBeenCalledTimes(1)
   t+=13000
   mirar()
   expect(pedir).toHaveBeenCalledTimes(1)
   U.uColor.value=0
   mirar()
   t+=15000
   U.uColor.value=1
   mirar()
   expect(pedir).toHaveBeenCalledTimes(2)
 } finally { vi.unstubAllGlobals() }
})
