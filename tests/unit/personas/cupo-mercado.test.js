import { test,expect } from 'vitest'
import { Group,PerspectiveCamera } from 'three'
import { crearCoords } from '../../../src/coords.js'
import { crearHabitantes } from '../../../src/graficos/habitantes.js'

test('los puestos del fondo no agotan el cupo liviano antes de dibujar a quien está delante',()=>{
  const coords=crearCoords({metro:.5,plaza:[8968.2,6839],ancho:18600,alto:14800})
  const camara=new PerspectiveCamera(60,960/600,.1,300)
  camara.position.set(-5.5,1.65,1.5)
  camara.rotation.y=.68
  camara.updateMatrixWorld()
  const dist=a=>Math.hypot(a.x-camara.position.x,a.z-camara.position.z)
  function ver(liviano){
    const h=crearHabitantes(new Group(),{coords,liviano,pedirCuadro:()=>{},
      params:new URLSearchParams('detalleZona=1&ensayoEpocas&capture')})
    try{
      h.fijarTiempo(7)
      return [1,2,1].map(e=>{
        h.actualizar(camara,e,()=>0,{visible:true,reducido:true})
        return h.actores()
      })
    }finally{h.liberar()}
  }
  const completo=ver(false), liviano=ver(true)
  for(const [i,actores] of liviano.entries()){
    const cerca=completo[i].filter(a=>a.tipo==='persona').sort((a,b)=>dist(a)-dist(b))[0]
    expect(dist(cerca)).toBeLessThan(6)
    expect(actores).toHaveLength(8)
    expect(new Set(actores.map(a=>a.id)).size).toBe(8)
    expect(actores.map(a=>a.id)).toContain(cerca.id)
  }
  expect(liviano[0]).toEqual(liviano[2])
})
