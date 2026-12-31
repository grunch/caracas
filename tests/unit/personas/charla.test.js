import { test,expect } from 'vitest'
import { charla } from '../../../src/graficos/personas/charla.js'

test('cada pareja respira por separado y se cede el turno de hablar',()=>{
  const turnos=[0,0]
  for(let i=0;i<720;i++) {
    const ambos=[4,5].map(k=>charla(k,i/60))
    expect(Math.min(...ambos.map(p=>p.gesto))).toBe(0)
    for(const [j,p] of ambos.entries()) {
      expect(Math.abs(p.mirada)).toBeLessThan(.5)
      if(p.gesto>.1)turnos[j]++
    }
  }
  expect(Math.min(...turnos)).toBeGreaterThan(100)
  expect(charla(4,5)).toEqual(charla(4,5))
  expect(charla(4,5)).not.toEqual(charla(10,5))
})

test('cada pareja conserva su metro de separación y mira a su interlocutor',async()=>{
  const {crearPaseo}=await import('../../../src/graficos/personas/destinos.js')
  const {caminar,reparto}=await import('../../../src/graficos/habitantes.js')
  for(const semilla of [1101,1102]){
    const base=reparto(4), p=crearPaseo(4,base,(x,z)=>[x,z],semilla)
    for(const i of [4,10]){
      const [a,b]=base.slice(i,i+2)
      for(const t of [0,2,3,5,9,11]){
        const uno=p.pose(a,t,caminar), dos=p.pose(b,t,caminar)
        expect(Math.hypot(uno.x-dos.x,uno.z-dos.z)).toBeCloseTo(1)
        expect(Math.sin(uno.giro+uno.mirada)).toBeGreaterThan(.95)
        expect(Math.sin(dos.giro+dos.mirada)).toBeLessThan(-.95)
        expect(Math.min(uno.gesto,dos.gesto)).toBe(0)
        expect(uno.respirar).not.toBe(dos.respirar)
      }
    }
  }
  expect(charla(4,1,1101)).not.toEqual(charla(4,1,1102))
})

test('dormir y reanudar sin saltos, sin pedir cuadros ocultos ni con movimiento reducido',async()=>{
  const {vi}=await import('vitest')
  const {crearHabitantes}=await import('../../../src/graficos/habitantes.js')
  const {Group,PerspectiveCamera}=await import('three')
  const {crearCoords}=await import('../../../src/coords.js')
  const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
  const camara=new PerspectiveCamera(100,2,.1,1000)
  camara.position.set(0,6,40)
  camara.updateMatrixWorld()
  const U={uDetalleZona:{value:2},uOla:{value:9000},uAnchoOla:{value:30}}
  const pedirCuadro=vi.fn(), paso={id:1,libre:()=>true}
  const h=crearHabitantes(new Group(),{coords,U,pedirCuadro,params:new URLSearchParams()})
  const suelo=()=>0
  const ver=(t,visible=true,reducido=false)=>{
    h.actualizar(camara,4,suelo,{t,visible,reducido,paso})
    return h.actores()
  }
  ver(0)
  await vi.dynamicImportSettled()
  pedirCuadro.mockClear()
  for(let i=1;i<160;i++)ver(i/10)
  expect(pedirCuadro).toHaveBeenCalledTimes(159)
  pedirCuadro.mockClear()
  const reposo=ver(16)
  expect(ver(55)).toEqual(reposo)
  expect(ver(60,true,true)).toEqual(reposo)
  expect(ver(70,false)).toEqual([])
  expect(ver(100,false)).toEqual([])
  expect(pedirCuadro).not.toHaveBeenCalled()
  expect(ver(240)).toEqual(reposo)
  expect(ver(240.05)).not.toEqual(reposo)
  expect(pedirCuadro).toHaveBeenCalledTimes(2)
  h.liberar()
})

test('dos semillas de la plaza completa durante diez minutos, sin saltos entre vecinos',async()=>{
  const {crearPaseo}=await import('../../../src/graficos/personas/destinos.js')
  const {caminar,reparto}=await import('../../../src/graficos/habitantes.js')
  for(const semilla of [1101,1102]){
    const p=crearPaseo(4,reparto(4),(x,z)=>[x,z],semilla)
    const paso={id:1,libre:()=>true}
    let ultimo=[], minimo=Infinity, mayor=0, usos=0
    for(let i=0;i<18000;i++){
      const t=i/30
      const lista=p.recorridos(paso,t).filter(a=>a.estacion===false).map(a=>{
        const pose=p.pose(a,t,caminar)
        return {a,pose,x:pose.x,z:pose.z,giro:pose.giro}
      })
      if(lista.length!==12)throw Error('Pérdida de un paseante en '+t)
      p.evitarCruces(lista,paso.libre,t)
      for(const [j,v] of lista.entries()){
        const q=ultimo[j]
        if(q){
          mayor=Math.max(mayor,Math.hypot(q.x-v.x,q.z-v.z))
          if(v.pose.accion==='sentado'&&q.pose.accion!=='sentado')usos++
        }
        for(let k=0;k<j;k++)minimo=Math.min(minimo,Math.hypot(lista[k].x-v.x,lista[k].z-v.z))
      }
      ultimo=lista
    }
    expect(minimo).toBeGreaterThan(.5)
    expect(usos).toBeGreaterThan(40)
    expect(mayor).toBeLessThan(.08)
  }
},15000)

test('una semilla no finita no introduce poses inválidas en la escena',()=>{
  expect(charla(4,1,Infinity)).toEqual(charla(4,1,1101))
})
