import { test, expect, vi } from 'vitest'
import { Group, PerspectiveCamera } from 'three'
import { crearCoords } from '../../../src/coords.js'
import { crearHabitantes } from '../../../src/graficos/habitantes.js'
import { coberturaEpocas } from '../../../src/graficos/despliegue.js'

test('la ampliación respeta el corte local y el enlace del ensayo',()=>{
  for(const [consulta,validado,ampliar] of [
    ['',false,false], ['',true,true], ['detalleZona=0',true,false],
    ['ensayoEpocas',false,false], ['detalleZona=1&ensayoEpocas',false,true],
    ['detalleZona=0&ensayoEpocas',false,false], ['detalleZona=1',false,false],
  ])expect(coberturaEpocas(new URLSearchParams(consulta),validado)).toBe(ampliar)
})

async function visita(validado,consulta=''){
  const grupo=new Group()
  const coords=crearCoords({metro:.5,plaza:[8968.2,6839],ancho:18600,alto:14800})
  const camara=new PerspectiveCamera(60,960/600,.1,300)
  const U={uOla:{value:1e5},uAnchoOla:{value:1},uDetalleZona:{value:0}}
  const params=new URLSearchParams(consulta)
  const h=crearHabitantes(grupo,{U,coords,params,ampliar:coberturaEpocas(params,validado),pedirCuadro:()=>{}})
  const resultados=[]
  try{
    const suelo=()=>0
    for(const e of [1,2,3,4,5,6,2]){
      camara.position.set(e<3?-5.5:-8.5,1.65,e<3?1.5:29)
      camara.rotation.y=e<3?.68:-.09
      camara.updateMatrixWorld()
      const fila=[]
      for(const nivel of [0,1,2,0]){
        U.uDetalleZona.value=nivel
        const cuadro=()=>h.actualizar(camara,e,suelo,{visible:true,reducido:true})
        cuadro()
        await vi.dynamicImportSettled()
        cuadro()
        let n=0
        grupo.traverseVisible(m=>{if(m.name.startsWith('Paseantes '))n+=m.count})
        const actores=h.actores().map(a=>[a.id,a.x,a.z])
        expect(n).toBeLessThanOrEqual(6*nivel)
        fila.push({n,actores})
      }
      expect(fila[3]).toEqual(fila[0])
      expect(fila[1].actores).toEqual(fila[2].actores)
      resultados.push(fila)
    }
    return resultados
  }finally{h.liberar()}
}

test('en las seis épocas solo se articulan figuras cercanas con detalle y Bajo restaura el reparto',async()=>{
  const normal=await visita(true)
  const piloto=await visita(false)
  const sin=await visita(true,'sinDetalle=personas')
  for(const [i,fila] of normal.entries()){
    expect(fila[0]).toEqual(piloto[i][0])
    for(const nivel of [1,2]){
      expect(fila[nivel].n).toBeGreaterThan(0)
      expect(piloto[i][nivel].n>0).toBe(i===3)
      expect(sin[i][nivel]).toEqual(piloto[i][0])
    }
  }
  expect(normal[1]).toEqual(normal.at(-1))
})

test('un solo peatón de calle a media distancia inicia la carga en Alto',async()=>{
  const grupo=new Group()
  const coords=crearCoords({metro:.5,plaza:[8968.2,6839],ancho:18600,alto:14800})
  const camara=new PerspectiveCamera(60,960/600,.1,300)
  camara.position.set(200,1.65,200)
  camara.updateMatrixWorld()
  const U={uOla:{value:1e5},uAnchoOla:{value:1},uDetalleZona:{value:1}}
  const peatones=[{x:200,z:186,largo:1,giro:0,k:0,tipo:'persona'}]
  const celdas=new Map([[1,{epoca:2,peatones}]])
  const h=crearHabitantes(grupo,{U,coords,celdas,params:new URLSearchParams(),ampliar:true,pedirCuadro:()=>{}})
  const paso={id:1,libre:()=>true}
  const suelo=()=>0
  try{
    for(const nivel of [1,2,0]){
      U.uDetalleZona.value=nivel
      const cuadro=()=>h.actualizar(camara,2,suelo,{visible:true,reducido:true,paso})
      cuadro()
      await vi.dynamicImportSettled()
      cuadro()
      expect(h.peatones).toBe(1)
      const lotes=grupo.children.filter(m=>m.name.startsWith('Paseantes ') && m.visible)
      expect(lotes).toHaveLength(nivel===2?1:0)
    }
  }finally{h.liberar()}
})
