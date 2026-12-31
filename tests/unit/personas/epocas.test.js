import { test, expect } from 'vitest'
import { Group, PerspectiveCamera } from 'three'
import { indumentaria } from '../../../src/graficos/personas/vestuario.js'
import { crearPaseantes } from '../../../src/graficos/personas/instancias.js'
import { caminar, reparto } from '../../../src/graficos/habitantes.js'
import { ZONA } from '../../../src/graficos/personas/siluetas.js'

test('las seis épocas siguen las convenciones de la figura lejana y mantienen la identidad',()=>{
  for(const e of [1,2,3,4,5,6])for(let k=0;k<60;k++){
    const traje=indumentaria(k,e)
    expect(traje.falda).toBe(k%3===1)
    expect(traje.paleta.piel).toBe(indumentaria(k,4).paleta.piel)
    expect(traje.tocado==='descubierto').toBe(e>=5 && k%4===0)
    expect(traje.tocado==='ancho').toBe(e<3)
    expect(traje.tocado==='copa').toBe(e===3 && k%2===0 && !traje.falda)
    expect(traje).toEqual(indumentaria(k,e))
  }
})

test('al cambiar de año se retira la ropa incompatible, sin perder la pose ni acumular lotes',()=>{
  const grupo=new Group(), modelo=crearPaseantes(grupo)
  const cam=new PerspectiveCamera(60,1,.1,300), a=reparto(4)[0]
  const cerca=[{a,x:0,y:0,z:-3,giro:0,pose:caminar(a,1)}]
  const anchos=[], alturas=[]
  for(const e of [1,2,3,4,5,6,4,1]){
    modelo.actualizar(cerca,cam,700,2,null,null,e)
    expect(grupo.children).toHaveLength(1)
    const {zona,position}=grupo.children[0].geometry.attributes
    const ids=Array.from(zona.array,(z,i)=>z===ZONA.sombrero?i:-1).filter(i=>i>=0)
    expect(ids.length>0).toBe(e<=4)
    anchos.push(Math.max(...ids.map(i=>position.getX(i))))
    alturas.push(Math.max(...ids.map(i=>position.getY(i))))
  }
  expect(anchos[0]).toBeGreaterThan(anchos[3])
  expect(alturas[2]).toBeGreaterThan(alturas[3])
  expect(anchos[0]).toBe(anchos.at(-1))
  modelo.liberar()
})
