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
  expect(m.fragmentShader).not.toContain('directa+=trasluz')
  expect(m.fragmentShader).toContain('difusa+=base*.96*.31831*trasluz')
  expect(m.fragmentShader).not.toContain('abs(vAlto-1.08)')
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

test('la veta recorre el eje largo de postes, patas y listones en metros',async()=>{
  const {maderaLocal}=await import('../../src/graficos/taller.js')
  const {modelos}=await import('../../src/graficos/modelos/mercado.js')
  for(const nombre of ['poste','traviesa','tablón','cajón']){
    const {position,uv}=maderaLocal(modelos[nombre]).attributes
    const vertical=nombre==='poste'||nombre==='traviesa'
    for(let i=0;i<position.count;i++){
      expect(uv.getX(i)).toBeGreaterThan(4)
      expect(uv.getY(i)).toBeCloseTo(vertical?position.getY(i):position.getX(i),5)
    }
  }
})
