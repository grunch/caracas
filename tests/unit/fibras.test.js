import {test,expect} from 'vitest'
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

test('la tierra, los palos, las cestas y la lona varían en metros y solo en Alto',()=>{
  const m=fuente()
  expect(m.defines.FIBRAS_MERCADO).toBe(1)
  expect(m.fragmentShader).toContain('fibraLocal(base,n,variacion,oclusion)')
  expect(m.fragmentShader).toContain('directa+=trasluz')
  expect(m.fragmentShader).toContain('solEn(vMundo,-n)')
  expect(m.fragmentShader).toContain('uDetalleZona>1.5')
  expect(m.fragmentShader).toContain('fwidth')
  expect(m.fragmentShader).toContain('granoSuelo')
})
test('la comparación retira el trabajo del shader incluso con luz indirecta',()=>{
  const m=fuente('&sinDetalle=fibras')
  expect(m.defines.FIBRAS_MERCADO).toBeUndefined()
  expect(m.fragmentShader).not.toContain('fibraLocal')
})
