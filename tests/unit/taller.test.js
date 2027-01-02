import {test,expect} from 'vitest'
import {Group,Matrix4} from 'three'
import {crearTaller, pieza, recuas, puestosPiloto} from '../../src/graficos/taller.js'
import {modelos} from '../../src/graficos/modelos/mercado.js'
import {mobiliario,zonas} from '../../src/graficos/comercios.js'

test('el puesto vecino mantiene su paso, con caída real y dos densidades',()=>{
  expect(puestosPiloto.map(p=>p.col)).toEqual([-2,-1])
  for(const k of [0,1]){
    const fina=pieza(modelos['lona'+k]), media=pieza(modelos['lona'+k+'m'])
    expect(fina.index.count).toBeGreaterThan(media.index.count)
    for(const g of [fina,media]){
      g.computeBoundingBox()
      expect(g.boundingBox.max.x).toBeCloseTo(2.3,1)
      expect(g.boundingBox.min.y).toBeGreaterThan(2.12)
      expect(g.boundingBox.max.y-g.boundingBox.min.y).toBeGreaterThan(.6)
      expect(g.attributes.normal.getY(Math.floor(g.attributes.normal.count/2))).toBeGreaterThan(.6)
    }
  }
})
test('todas las piezas se apoyan en triángulos no degenerados y usan coordenadas en metros',()=>{
  for(const d of Object.values(modelos)){
    const g=pieza(d)
    const n=g.getAttribute('normal')
    expect(g.index.array.every(i=>i<n.count)).toBe(true)
    expect(g.index.count%3).toBe(0)
    expect(Array.from({length:n.count},(_,i)=>Math.hypot(n.getX(i),n.getY(i),n.getZ(i))).every(l=>Math.abs(l-1)<.001)).toBe(true)
    expect(g.getAttribute('uv').count).toBe(n.count)
  }
})
test('la mula conserva los cuatro apoyos, con un lote por nivel y retirada completa',()=>{
  const grupo=new Group(), m=recuas(grupo,{},modelos,true)
  m.iniciar()
  m.actor(new Matrix4(),.8,.014)
  m.terminar()
  expect(grupo.children).toHaveLength(1)
  expect(grupo.children[0].count).toBe(1)
  expect(new Set(grupo.children[0].geometry.attributes.articulacion.array)).toEqual(new Set([-2,-1,0,1,2,3]))
  m.liberar()
  expect(grupo.children).toHaveLength(0)
})
test('la carga tardía no tapa una época posterior ni se pide en Medio',async()=>{
  let dar,cargas=0
  const U={uPuestos:{value:0},uDetalleZona:{value:1}}
  const t=crearTaller(U,()=>{},()=>{cargas++;return new Promise(resolve=>{dar=resolve})})
  const ojo={x:0,y:2,z:0}
  expect(t.actualizar(ojo,2)).toBe(null)
  expect(cargas).toEqual(0)
  U.uDetalleZona.value=2
  t.actualizar(ojo,2)
  t.actualizar(ojo,4)
  dar({modelos})
  await Promise.resolve()
  expect(t.actualizar(ojo,4)).toBe(null)
  expect(U.uPuestos.value).toBe(0)
})
test('los dos puestos no sustituyen los demás ni se duplican en el nivel intermedio',()=>{
  for(const fino of [false,true]){
    const datos=mobiliario({aMundo:()=>({x:0,z:0})},zonas[0],2,false,{modelos,fino})
    expect(datos.indices.length).toBeGreaterThan(6000)
    expect(datos.indices.reduce((a,b)=>Math.max(a,b),0)).toBeLessThan(datos.posiciones.length/3)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
  }
})

test('el contador incluye la mesa sin instancias y la recua sin superar seis MiB',async()=>{
  const {memoriaZona}=await import('../../src/graficos/memoria-zona.js')
  const {Mesh}=await import('three')
  const {geometriaHitos}=await import('../../src/hitos/geometria.js')
  const grupo=new Group()
  const m=new Mesh(geometriaHitos(mobiliario({aMundo:()=>({x:0,z:0})},zonas[0],2,false,{modelos,fino:true})))
  m.userData.detalleZona={}
  grupo.add(m)
  const base=memoriaZona(grupo).bytes
  recuas(grupo,{},modelos,true)
  expect(memoriaZona(grupo).bytes).toBeGreaterThan(base)
  expect(memoriaZona(grupo).bytes).toBeLessThan(6*1024**2)
})
