import {test,expect} from 'vitest'
import {penumbra} from '../../src/graficos/penumbra.js'
import {crearMaterialCiudad} from '../../src/material.js'
import {crearMaterialHitos} from '../../src/hitos/material.js'
import {aplicarEntorno} from '../../src/graficos/entorno-fisico.js'
import {Color} from 'three'

function fuente(comparar=''){
  const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  ciudad.U.uLuzSol={value:new Color()}
  aplicarEntorno(ciudad,{mipmaps:[]},{uniforms:{}},new URLSearchParams('detalleZona=1&ensayoEpocas&realismo=1'+comparar),true)
  return crearMaterialHitos({U:ciudad.U})
}
test('el suelo del mercado recibe el cuerpo y la sombra con separación variable',()=>{
  const m=fuente()
  expect(m.defines.SOMBRAS_PASEO).toBe(1)
  expect(m.fragmentShader).toContain(penumbra)
  expect(m.fragmentShader).toContain('sol=penumbraLocal(')
  expect(m.fragmentShader).toContain('contactoMercado(vMundo)')
  expect(m.fragmentShader).toContain('sombraActor(vMundo')
})
test('se puede retirar la penumbra sin activar las sombras de cuerpo',()=>{
  const m=fuente('&sinDetalle=penumbra')
  expect(m.fragmentShader).not.toContain(penumbra)
  expect(m.defines.SOMBRAS_PASEO).toBeUndefined()
})
