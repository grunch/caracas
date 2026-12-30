import { expect, test } from 'vitest'
import { medirPasos } from '../../tools/rendimiento/pisadas.mjs'
import { caminar, crearHabitantes } from '../../src/graficos/habitantes.js'
import {Group, PerspectiveCamera} from 'three'
import {crearCoords} from '../../src/coords.js'
import {peatonesDeFrente} from '../../src/graficos/peatones.js'
import {SOBRE_PISO_M} from '../../src/pisos-andar.js'

test('los seis cortes identifican el peor pie de cada recorrido en ambos sentidos',()=>{
  const filas=medirPasos(caminar)
  expect(new Set(filas.map(f=>f.epoca))).toEqual(new Set([1,2,3,4,5,6]))
  for(const f of filas) {
    expect(['izquierdo','derecho']).toContain(f.pie)
    expect(f.error).toBeLessThan(.02)
    expect(f.t).toBeGreaterThanOrEqual(0)
  }
  expect(filas).toEqual(medirPasos(caminar))
})
test('el informe detecta una zancada que desaparece al detenerse',()=>{
  const filas=medirPasos((a,t)=>{
    const p=caminar(a,t)
    if(p.paso!==0) p.paso=Math.sign(p.paso)*.9
    return p
  })
  expect(filas.some(f=>f.error>.2)).toBe(true)
})

test.each([false,true])('la pisada cruza la celda de 20 m con un piso tardío sin duplicar el actor, liviano=%s', liviano => {
  const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
  const camara=new PerspectiveCamera(70,1,.1,800)
  camara.position.set(200,1.6,0)
  camara.updateMatrixWorld()
  const frente={origen:[200,-26],eje:[0,1],normal:[1,0],desde:0,hasta:15,semilla:24}
  const celda=()=>({epoca:4,peatones:peatonesDeFrente(frente)})
  const celdas=new Map(), paso={id:1,libre:()=>true}
  const relieve=()=>0
  const pisos=[{marco:{x:8968.2,y:6839,eje:[1,0]},nace:4,muere:5,alto:.3,
    apoyo:'ancla',poligonos:[[[199,-27],[205,-27],[205,-8],[199,-8]]]}]
  let cuadros=0
  const h=crearHabitantes(new Group(),{coords,celdas,liviano,params:new URLSearchParams('capture'),
    pedirCuadro:()=>cuadros++})
  const ver=(e,t,op={})=>{
    h.actualizar(camara,e,relieve,{t,paso,pisos,visible:true,reducido:false,...op})
    return h.actores().filter(a=>a.lugar==='calle')
  }
  try {
    expect(ver(4,0)).toEqual([])
    celdas.set('frente',celda())
    const a=celdas.get('frente').peatones[0]
    let pasoAnterior,cruce
    for(let i=0;i<=60*30;i++){
      const t=i/60, z=caminar(a,t).z
      if(pasoAnterior < -20 && z>=-20){cruce=t;break}
      pasoAnterior=z
    }
    expect(cruce).toBeDefined()
    h.fijarTiempo(cruce-1/60)
    const [calle]=ver(4,1,{pisos:[]})
    expect(calle.y).toBe(0)
    const [antes]=ver(4,2)
    expect(antes.z).toBeLessThan(-20)
    expect(antes.y).toBeCloseTo(.3+SOBRE_PISO_M,6)
    expect(antes.paso).toBe(calle.paso)
    h.fijarTiempo(cruce)
    const durante=ver(4,3)
    expect(durante).toHaveLength(1)
    expect(durante[0].z).toBeGreaterThanOrEqual(-20)
    expect(durante[0].y).toBe(antes.y)
    expect(durante[0].id).toBe(antes.id)
    expect(ver(4,4,{visible:false})).toEqual([])
    expect(ver(4,3604)).toEqual(durante)
    expect(ver(5,3605)).toEqual([])
    celdas.clear()
    celdas.set('recargada',celda())
    expect(ver(4,3606,{reducido:true})).toEqual(durante)
    expect(cuadros).toBe(0)
  } finally { h.liberar() }
})
