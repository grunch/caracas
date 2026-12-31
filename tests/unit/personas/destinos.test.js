import { test,expect,vi } from 'vitest'
import { destinos, transitable } from '../../../src/graficos/personas/destinos.js'

test('ocho accesos exclusivos y estables frente a los bancos, fuera del jardín',()=>{
  const rutas=destinos(4)
  expect(rutas).toHaveLength(8)
  expect(new Set(rutas.map(r=>r.plaza.id)).size).toBe(8)
  expect(destinos(4)).toEqual(rutas)
  expect(destinos(2)).toEqual([])
  for(const a of rutas){
    const [x,,z]=a.plaza.acceso
    expect(Math.hypot(a.x+a.largo*Math.sin(a.giro)-x,a.z+a.largo*Math.cos(a.giro)-z)).toBeLessThan(.001)
    expect(Math.hypot(a.x,a.z)).toBeGreaterThan(16)
  }
})
test('validar todos los segmentos de la ruta una vez por rejilla, con altas tardías',()=>{
  const a=destinos(4)[0]
  const mundo=(x,z)=>[x,z]
  expect(transitable(a,null,mundo)).toBe(false)
  const paso={id:Symbol(),libre:vi.fn(()=>true)}
  expect(transitable(a,paso,mundo)).toBe(true)
  expect(paso.libre.mock.calls.length).toBeGreaterThanOrEqual(a.largo/.10)
  paso.libre.mockClear()
  expect(transitable(a,paso,mundo)).toBe(true)
  expect(paso.libre).not.toHaveBeenCalled()
  const [X,,Z]=a.plaza.acceso
  expect(transitable(a,{id:Symbol(),libre:(x,z)=>Math.hypot(X-x,Z-z)>.04},mundo)).toBe(false)
})

test('el reparto mantiene los mismos actores y la semilla elige un banco por paseo',async()=>{
  const {crearPaseo}=await import('../../../src/graficos/personas/destinos.js')
  const {reparto}=await import('../../../src/graficos/habitantes.js')
  const base=reparto(4)
  const mundo=(x,z)=>[x,z]
  const paso={id:Symbol(),libre:()=>true}
  const paseo=crearPaseo(4,base,mundo,1101)
  const lista=paseo.recorridos(paso)
  expect(lista.map(a=>a.k)).toEqual(base.map(a=>a.k))
  expect(paseo.recorridos(paso)).toBe(lista)
  expect(paseo.recorridos(null)).toBe(base)
  const ids=lista=>lista.filter(a=>a.plaza).map(a=>a.plaza.banco)
  expect(new Set(ids(lista)).size).toBe(4)
  expect(ids(crearPaseo(4,base,mundo,1101).recorridos(paso))).toEqual(ids(lista))
  expect(ids(crearPaseo(4,base,mundo,1102).recorridos(paso))).not.toEqual(ids(lista))
  expect(crearPaseo(2,base,mundo).recorridos(paso)).toBe(base)
  expect(base.every(a=>!a.plaza)).toBe(true)
  const obstaculo={id:Symbol(),libre:()=>false}
  expect(paseo.recorridos(obstaculo).every(a=>!a.plaza)).toBe(true)
})

test('una planta que llega tarde corta también el interior del segmento',()=>{
  const a=destinos(4)[2]
  const X=a.x+Math.sin(a.giro)*a.largo*.5
  const Z=a.z+Math.cos(a.giro)*a.largo*.5
  const libre=(x,z)=>Math.hypot(x-X,z-Z)>.045
  expect(transitable(a,{id:Symbol(),libre:()=>true},(x,z)=>[x,z])).toBe(true)
  expect(transitable(a,{id:Symbol(),libre},(x,z)=>[x,z])).toBe(false)
})
