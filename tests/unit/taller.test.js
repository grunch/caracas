import {test,expect} from 'vitest'
import {Group,Matrix4,PerspectiveCamera,Vector3} from 'three'
import {crearCoords} from '../../src/coords.js'
import {crearHabitantes} from '../../src/graficos/habitantes.js'
import {crearMaterialCiudad} from '../../src/material.js'
import {matrizDeMarco,crearLienzo} from '../../src/hitos/lienzo.js'
import {armarPuesto,crearTaller, pieza, recuas, puestosPiloto} from '../../src/graficos/taller.js'
import {modelos} from '../../src/graficos/modelos/mercado.js'
import {crearMobiliario,mobiliario,zonas} from '../../src/graficos/comercios.js'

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
    const p=g.getAttribute('position'), indices=g.index.array
    const a=new Vector3(), ab=new Vector3(), ac=new Vector3()
    let menor=Infinity
    for(let i=0;i<indices.length;i+=3){
      a.fromBufferAttribute(p,indices[i])
      ab.fromBufferAttribute(p,indices[i+1]).sub(a)
      ac.fromBufferAttribute(p,indices[i+2]).sub(a)
      menor=Math.min(menor,ab.cross(ac).lengthSq())
    }
    expect(menor).toBeGreaterThan(1e-18)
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
test('en reposo las mulas siguen la carga, el cambio de nivel y la retirada del taller',()=>{
  const grupo=new Group(), lote=new Group()
  const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
  const camara=new PerspectiveCamera(60,1,.1,1000)
  camara.position.set(0,3,25)
  camara.updateMatrixWorld()
  const U={uOla:{value:9000},uAnchoOla:{value:30},uDetalleZona:{value:2}}
  const params=new URLSearchParams('quieto&detalleZona=1&ensayoEpocas&sinDetalle=personas')
  const h=crearHabitantes(grupo,{coords,U,params,pedirCuadro(){}})
  const suelo=()=>0
  function ver(){
    h.actualizar(camara,2,suelo,{t:1,visible:true,reducido:true})
    return grupo.children.reduce((n,m)=>n+m.count,0)
  }
  const simple=ver()
  const visibles=h.actores().filter(a=>a.tipo==='mula').length
  expect(visibles).toBeGreaterThan(0)
  for(const fino of [true,false]){
    U.recuas=recuas(lote,U,modelos,fino)
    expect(ver()).toBeLessThan(simple)
    expect(lote.children[0].visible).toBe(true)
    expect(lote.children[0].count).toBe(visibles)
    U.recuas.liberar()
  }
  U.recuas=null
  expect(ver()).toBe(simple)
  h.liberar()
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
test('una sola malla conserva los otros 46 puestos al cruzar los dos niveles',async()=>{
  const grupo=new Group(), coords={aMundo:()=>({x:0,z:0})}
  const {U}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  U.uDetalleZona={value:2}
  let listo
  const carga=new Promise(resolve=>{listo=resolve})
  const params=new URLSearchParams('realismo=1')
  const muebles=crearMobiliario(grupo,{coords,U,params,pedirCuadro:listo,ampliar:true})
  const ver=d=>muebles.actualizar({x:-11+d,y:2,z:-4},2)
  ver(50)
  const fijos=grupo.getObjectByName('Plaza Bolívar · mobiliario')
  const inversa=matrizDeMarco({x:0,z:0},zonas[0].eje).invert()
  function porPuesto(posiciones,indices){
    const v=new Vector3(), conteo=new Map()
    for(let i=0;i<indices.length;i+=3){
      v.fromArray(posiciones,indices[i]*3).applyMatrix4(inversa)
      const sitio=Math.round(v.x/6.6)+','+Math.round(v.z/8)
      conteo.set(sitio,(conteo.get(sitio)??0)+1)
    }
    return conteo
  }
  const contar=g=>porPuesto(g.attributes.position.array,g.index.array)
  const datos=mobiliario(coords,zonas[0],2)
  const todos=porPuesto(datos.posiciones,datos.indices)
  expect(todos.size).toBe(48)
  const resto=new Map(todos)
  for(const p of puestosPiloto)resto.delete(p.col+',0')
  expect(contar(fijos.geometry)).toEqual(resto)
  ver(39)
  await carga
  for(const d of [39,17,22,47]){
    ver(d)
    expect(grupo.getObjectByName(fijos.name)).toBe(fijos)
    const pareja=grupo.children.filter(m=>m.name==='Pareja del mercado')
    expect(pareja).toHaveLength(1)
    const cuenta=contar(pareja[0].geometry)
    expect([...cuenta.keys()].sort()).toEqual(['-1,0','-2,0'])
    const esperado=new Map()
    if(d<46){
      const lienzo=crearLienzo()
      armarPuesto(lienzo.hito({origen:{x:0,z:0}}),{modelos,fino:d<18},1)
      esperado.set('-2,0',lienzo.datos().indices.length/3)
      const otro=crearLienzo()
      armarPuesto(otro.hito({origen:{x:0,z:0}}),{modelos,fino:d<18},0)
      esperado.set('-1,0',otro.datos().indices.length/3)
    }else for(const k of cuenta.keys())esperado.set(k,todos.get(k))
    expect(cuenta).toEqual(esperado)
  }
  muebles.liberar()
  expect(grupo.children).toHaveLength(0)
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
