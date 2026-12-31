import { test, expect } from 'vitest'
import { Vector3 } from 'three'
import { caminar, reparto } from '../../../src/graficos/habitantes.js'
import { poseHumana } from '../../../src/graficos/personas/ciclos.js'
import { crearMarcha } from '../../../src/graficos/personas/marcha.js'

test('la marcha comparte matrices solo en el paso regular y conserva los apoyos',()=>{
  const marcha=crearMarcha()
  const a=reparto(4).find(a=>a.tipo==='persona' && a.largo>4)
  const talla=.93+.025*(a.k%5)
  let tomas=0, error=0
  const resultado=new Vector3()
  for(const hz of [24,30,60]){
    for(let i=0;i<3*hz;i++){
      const p=caminar(a,i/hz)
      const m=marcha.leer(p,a.largo,talla)
      if(!m) continue
      tomas++
      const referencia=poseHumana(p)
      for(const [h,x,y,z] of [[2,0,1.77,0],[5,-.09,0,.179],[10,.09,0,-.075],
        [6,-.24,1.077,0],[11,.24,1.077,0],[7,-.24,.69,.058],[12,.24,.69,.058]]){
        const q=new Vector3(x,y,z).applyMatrix4(referencia[h])
        error=Math.max(error,resultado.set(x,y,z).applyMatrix4(m[h]).distanceTo(q))
      }
    }
  }
  expect(tomas).toBeGreaterThan(90)
  expect(error).toBeLessThan(.003)
  expect(marcha.bytes()).toBeLessThanOrEqual(65536)
})

test('no sustituye los pivotes, los gestos ni la corrección individual del piso',()=>{
  const marcha=crearMarcha()
  const p={paso:0,fase:1,peso:-.035,caderas:0,hombros:0,mirada:0}
  expect(marcha.bytes()).toBe(0)
  for(const extra of [{pies:[{},{}]},{correcciones:[.015,0]},{inclinaciones:[.02,0]},
    {asiento:1},{inclinacion:.02},{gesto:.25},{mirada:.15},{peso:.05},{fase:.3}]){
    expect(marcha.leer({...p,...extra},5.8,1)).toBeNull()
  }
  expect(marcha.bytes()).toBe(0)
  expect(marcha.leer(p,5.8,1)).toHaveLength(13)
  const tamano=marcha.bytes()
  expect(tamano).toBeGreaterThan(0)
  marcha.leer({...p,fase:-1,peso:.035},5.8,1)
  expect(marcha.bytes()).toBe(tamano)
})

test('a 240 muestras de referencia por ciclo se conserva la flexión de rodilla',async()=>{
  const {medirCiclos}=await import('../../../tools/rendimiento/ciclos.mjs')
  const informe=medirCiclos(24)
  expect(informe.poses).toBe(1200)
  expect(informe.peor.errorM).toBeLessThan(.0005)
  expect(informe.pieM).toBeLessThan(.00001)
})

test('la tabla no arrastra la fase de otra persona ni avanza con el reloj en pausa',()=>{
  const marcha=crearMarcha()
  function leer(t){
    const paso=1-2*Math.abs(2*t-1),fase=Math.sin(t*2*Math.PI)
    const matrices=marcha.leer({paso,fase,peso:-.035*fase,caderas:-.135*paso,hombros:.16*paso},5.8,1)
    return matrices.flatMap(m=>m.elements)
  }
  const inicial=leer(.215)
  for(const t of [.33,.337,.78,.781,.97,.01,.215,.215])expect(leer(t).every(Number.isFinite)).toBe(true)
  expect(leer(.215)).toEqual(inicial)
  marcha.liberar()
  expect(marcha.bytes()).toBe(0)
  expect(leer(.215)).toEqual(inicial)
})
