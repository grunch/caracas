import { expect, test, vi } from 'vitest'
import { Group, PerspectiveCamera } from 'three'
import { crearCoords } from '../../src/coords.js'
import { pasoPeatonal, rejillaDeCasas } from '../../src/a-pie.js'
import { crearHabitantes, caminar } from '../../src/graficos/habitantes.js'
import { peatonesDeFrente, pasoLibre } from '../../src/graficos/peatones.js'

const frente = { origen:[200,-65], eje:[0,1], normal:[1,0], desde:0, hasta:60, semilla:24 }
const calleLibre = pasoPeatonal({celdas:new Map()},{cierra:()=>false})
const coords = crearCoords({ ancho:18600, alto:14800, metro:.5, plaza:[8968.2,6839] })

test('los paseos siguen la cara exterior de cada calle, sin patios ni trayectos superpuestos', () => {
  const gente = peatonesDeFrente(frente)
  expect(gente.length).toBeGreaterThanOrEqual(3)
  expect(gente).toEqual(peatonesDeFrente(frente))
  expect(new Set(gente.map(a => a.k)).size).toBe(gente.length)
  expect(peatonesDeFrente({...frente, patio:true})).toEqual([])
  expect(peatonesDeFrente({...frente, hasta:3})).toEqual([])
  for (const [i,a] of gente.entries()) {
    expect(a.tipo).toBe('persona')
    expect(a.largo).toBeGreaterThan(3)
    if (i) expect(a.z).toBeGreaterThan(gente[i-1].z + gente[i-1].largo + 1)
    for (let t=0; t<50; t+=.5) {
      const {x,z} = caminar(a,t)
      expect(x).toBeGreaterThan(201)
      expect(x).toBeLessThan(202)
      expect(z).toBeGreaterThan(-65)
      expect(z).toBeLessThan(-5)
    }
  }
})

test('se descarta el recorrido entero ante un obstáculo intermedio y se revalida con la rejilla nueva', () => {
  const a = peatonesDeFrente(frente)[0]
  const z = a.z + a.largo / 2
  const casas = {vertices:[201,z,202,z,202,z+.1,201,z+.1], techos:[0,4,0,0]}
  const rejilla = rejillaDeCasas(casas,1,(x,z) => ({x,z}))
  const cauce = vi.fn(() => false)
  const paso = pasoPeatonal(rejilla, {cierra:cauce})
  expect(pasoLibre(a,paso)).toBe(false)
  expect(pasoLibre(a,null)).toBe(false)
  const veces = cauce.mock.calls.length
  expect(pasoLibre(a,paso)).toBe(false)
  expect(cauce).toHaveBeenCalledTimes(veces)
  const vacia = {celdas:new Map()}
  expect(pasoLibre(a,pasoPeatonal(vacia,{cierra:() => false}))).toBe(true)
  expect(pasoLibre(a,pasoPeatonal(vacia,{cierra:() => true}))).toBe(false)
})

test.each([true,false])('se ven peatones lejos de las plazas en las seis épocas, liviano=%s', liviano => {
  const grupo = new Group()
  const camara = new PerspectiveCamera(70,1,.1,800)
  camara.position.set(200,1.6,0)
  camara.updateMatrixWorld()
  const celdas = new Map()
  for(let i=-4; i<=4; i++) {
    celdas.set(i,{peatones:peatonesDeFrente({...frente,origen:[200+2*i,-65]})})
  }
  const h = crearHabitantes(grupo,{coords,liviano,params:new URLSearchParams('capture'),celdas,pedirCuadro:vi.fn()})
  const ver = (e,paso) => h.actualizar(camara,e,()=>0,{visible:true,reducido:true,t:0,paso})
  for(let e=1; e<=6; e++) {
    for(const celda of celdas.values()) celda.epoca=e
    ver(e,calleLibre)
    expect(h.peatones).toBeGreaterThan(2)
    expect(h.peatones).toBeLessThanOrEqual(liviano?6:12)
    expect(grupo.children).toHaveLength(4)
    expect(grupo.children.every(m=>m.count<m.instanceMatrix.count)).toBe(true)
  }
  ver(6,pasoPeatonal({celdas:new Map()},{cierra:()=>true}))
  expect(h.peatones).toBe(0)
  ver(6,calleLibre)
  expect(h.peatones).toBeGreaterThan(0)
  ver(6)
  expect(h.peatones).toBe(0)
  celdas.clear()
  ver(6,calleLibre)
  expect(grupo.children.every(m=>!m.visible)).toBe(true)
  h.liberar()
})

test('los zapatos se apoyan en los triángulos de la calle, incluso con la malla gruesa', () => {
  const grupo = new Group()
  const camara = new PerspectiveCamera(70,1,.1,800)
  camara.position.set(200,1.6,0)
  camara.updateMatrixWorld()
  const U = {uMallaSuelo:{value:{x:10,y:10}},uOla:{value:9000},uAnchoOla:{value:30}}
  const celdas = new Map([[0,{epoca:1,peatones:peatonesDeFrente(frente)}]])
  const h = crearHabitantes(grupo,{coords,U,celdas,params:new URLSearchParams('capture')})
  // El relieve sube entre vértices, pero los vértices del triángulo están en y=0.
  const altura = x => Math.abs(Math.sin((x-coords.hoja.x0)*Math.PI/10))
  h.actualizar(camara,1,altura,{visible:true,reducido:true,t:0,paso:calleLibre})
  expect(h.peatones).toBeGreaterThan(0)
  const ovalos = grupo.children.find(m=>m.name==='Habitantes 1')
  const pies = Array.from({length:ovalos.count},(_,i)=>ovalos.instanceMatrix.array[16*i+13])
  expect(Math.min(...pies)).toBeLessThan(.07)
  expect(Math.min(...pies)).toBeGreaterThan(.05)
  h.liberar()
})
