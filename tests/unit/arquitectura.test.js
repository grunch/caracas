import { crearMaterialCiudad } from '../../src/material.js'
import { expect, test, vi } from 'vitest'
import { alzarCasa } from '../../src/alzado.js'
import { planDeTecho } from '../../src/techos.js'
import { medidasFrente, carpinteria } from '../../src/graficos/carpinteria.js'
import { GLSL_FACHADA } from '../../src/shader/fachada.js'
import { RADIO_M } from '../../src/a-pie.js'
import { registrarFrentes, frentesVivos } from '../../src/graficos/frentes.js'
import { empacarHistoria } from '../../src/historia-casa.js'
import { ampliarDetalle } from '../../src/graficos/arquitectura.js'
import { Group } from 'three'

const frente = { desde: 0, hasta: 12, largo: 12, altoPiso: 4.6, pisos: 2, estilo: 0, vuelo: .42, semilla: 74 }
test('la calle y la medianera se distinguen sin añadir atributos', () => {
  const plan = planDeTecho({ ancho: 12, fondo: 9, pisos: 1, estilo: 0, semilla: 42 })
  const caras = []
  alzarCasa({ plan, anillo: [[0,0],[12,0],[12,9],[0,9]], libres: {frente:true} }, {
    vertice(u,v,y,n,p,t) { if (p[1]) caras.push([n[2],t[2]]) }, triangulo() {},
  })
  expect(caras.some(([n,t]) => n === -1 && t > 0)).toBe(true)
  expect(caras.some(([n,t]) => n === 1 && t < 0)).toBe(true)
})
test('la misma tabla de vanos del shader da escala y ritmo a la carpintería', () => {
  expect(medidasFrente(frente)).toMatchObject({ n:3, paso:4, medio:.48, dintel:3.25 })
  expect(medidasFrente({...frente, estilo:4})).toMatchObject({ medio:1.6 })
  expect(GLSL_FACHADA).toContain('tipoDeVano(')
})
test('todas las piezas quedan en su tramo y dentro de la holgura del caminante y del coche', () => {
  for(let estilo=0;estilo<10;estilo++) for(const altoPiso of [2.5,3.6,5]) {
    const f = {...frente,estilo,altoPiso,desde:.5,hasta:10.4}
    const piezas = carpinteria(f)
    expect(piezas.length).toBeGreaterThan(0)
    for(const c of piezas) {
      expect(Math.min(c.w,c.h,c.d)).toBeGreaterThan(0)
      expect(c.x-c.w/2).toBeGreaterThanOrEqual(f.desde-.001)
      expect(c.x+c.w/2).toBeLessThanOrEqual(f.hasta+.001)
      if(c.y-c.h/2<2.4) expect(c.z+c.d/2).toBeLessThanOrEqual(Math.min(RADIO_M,.2))
      if(['can','alero'].includes(c.tipo)) expect(c.z+c.d/2).toBeLessThanOrEqual(f.vuelo+.001)
    }
  }
})
test('los corredores no llevan portones y las medianeras no tienen piezas', () => {
  const tipos = f => carpinteria({...frente,...f}).map(p=>p.tipo)
  expect(tipos({patio:true})).toContain('columna')
  expect(tipos({patio:true})).not.toContain('jamba')
  expect(tipos({medianera:true})).toEqual([])
  expect(tipos({vuelo:0})).not.toContain('can')
  expect(tipos({pisos:1})).not.toContain('losa')
  for(const t of ['losa','soporte','pasamanos','barrote','postigo','panel','herraje','reja','can']) expect(tipos({})).toContain(t)
})


const repetir = v => Array(4).fill(v).flat()
const paquete = {
  atributos: {
    aInfo: repetir([6,83,0,1+256*36]), aHistoria: repetir(empacarHistoria([16,16,17,18,19,20])),
    normal: repetir([0,0,127]), aPared:[0,12,4,12,12,4,12,12,4,0,12,4],
    aVida:repetir([1,0]), aAncla:repetir([30,0]), aTecho:repetir([0,.75,1.34]),
    position:[0,0,0,12,0,0,12,4,0,0,4,0],
  },
  indices:[0,1,2,0,2,3],
}

test('cada paño conserva su sentido, su vuelo y el último byte de 1946', () => {
  const celdas=new Map()
  registrarFrentes(celdas,paquete)
  const leer=e=>[...frentesVivos(celdas.get('0,0'),e)]
  expect(leer(0)).toHaveLength(0)
  expect(leer(1)).toHaveLength(1)
  expect(leer(1)[0].normal[1]).toBe(1)
  expect(leer(1)[0].vuelo).toBeCloseTo(.34)
  expect(leer(2)[0]).toMatchObject({estilo:1,pretil:.75,vuelo:0})
  expect(leer(6)[0]).toMatchObject({estilo:4,pisos:2})
})
test('no reconstruye en reposo, retira el detalle al cambiar de época y no deja baldosas en tinta', () => {
  const grupo=new Group()
  const {U}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  U.uColor.value=1
  const capa=ampliarDetalle({grupo,agregar(){},finalizar(){},actualizar:()=>false,liberar(){}},{U,pedirCuadro(){}})
  const actualizar=(de,a)=>capa.actualizar({position:{x:5,y:4,z:4}},[de,a],()=>0)
  capa.agregar(paquete)
  capa.finalizar()
  expect(actualizar(1,1)).toBe(true)
  expect(capa.cuenta.instancias).toBeGreaterThan(0)
  expect(actualizar(1,1)).toBe(false)
  let liberadas=0
  grupo.children[0].geometry.addEventListener('dispose',()=>liberadas++)
  expect(actualizar(1,2)).toBe(true)
  expect(liberadas).toBe(1)
  expect(actualizar(2,2)).toBe(true)
  U.uColor.value=0
  expect(actualizar(2,2)).toBe(true)
  expect(grupo.children).toHaveLength(0)
  capa.liberar()
})

test('los frentes transferidos sin la geometría conservan todos los tramos', () => {
  const frentes = new Map(), recibidos = new Map()
  registrarFrentes(frentes, paquete)
  registrarFrentes(recibidos, {frentes: structuredClone(frentes)})
  registrarFrentes(recibidos, {frentes: structuredClone(frentes)})
  expect([...frentesVivos(recibidos.get('0,0'),1)]).toHaveLength(2)
})

test('dos faldones contiguos no dejan el balcón del medio sin volumen',()=>{
  const a=paquete.atributos, atributos=Object.fromEntries(Object.entries(a).map(([k,v])=>[k,[...v,...v]]))
  atributos.position=[0,0,0,6,0,0,6,4,0,0,4,0,6,0,0,12,0,0,12,4,0,6,4,0]
  atributos.aPared=[0,12,4,6,12,4,6,12,4,0,12,4,6,12,4,12,12,4,12,12,4,6,12,4]
  const celdas=new Map()
  registrarFrentes(celdas,{atributos,indices:[...paquete.indices,...paquete.indices.map(i=>i+4)]})
  const frentes=[...frentesVivos(celdas.get('0,0'),1)]
  const losas=frentes.flatMap(f=>carpinteria({...f,pisos:2,estilo:0})).filter(c=>c.tipo==='losa')
  expect(losas.map(c=>c.x)).toEqual([2,6,10])
})

test('el hueco conserva marco y baranda pintados aún en espera de sus piezas',()=>{
  expect(GLSL_FACHADA).not.toContain('uVolumen')
})
test('los canes y el alero quedan debajo de la caída efectiva de la teja',()=>{
  const f={...frente,caida:.28}
  for(const c of carpinteria(f).filter(c=>['alero','can'].includes(c.tipo)))
    expect(c.y+c.h/2).toBeLessThanOrEqual(f.pisos*f.altoPiso-f.caida+.0001)
})
test('el primer vano de una pared de cien metros recibe detalle fino cerca de su extremo',()=>{
 const {U}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
 U.uColor.value=1
 const grupo=new Group()
 const capa=ampliarDetalle({grupo,agregar(){},finalizar(){},actualizar:()=>false,liberar(){}},{U,pedirCuadro(){}})
 const a=structuredClone(paquete)
 a.atributos.position=[0,0,0,100,0,0,100,4,0,0,4,0]
 a.atributos.aPared=[0,100,4,100,100,4,100,100,4,0,100,4]
 capa.agregar(a)
 capa.finalizar()
 capa.actualizar({position:{x:2,y:12,z:-30}},[1,1],()=>0)
 const cerca=capa.cuenta.instancias
 capa.actualizar({position:{x:50,y:12,z:-30}},[1,1],()=>0)
 expect(cerca).toBe(capa.cuenta.instancias)
 capa.liberar()
})

test.each(['tinta','Hoy'])('pasar a %s descarta la cola de fachadas y al volver se rehace',modo=>{
  const {U}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  U.uColor.value=1
  const grupo=new Group()
  const capa=ampliarDetalle({grupo,agregar(){},finalizar(){},actualizar:()=>false,liberar(){}},{U,pedirCuadro(){}})
  const actualizar=()=>capa.actualizar({position:{x:5,y:4,z:4}},[1,1],()=>0)
  const otro=structuredClone(paquete)
  otro.atributos.position=otro.atributos.position.map((v,i)=>i%3===0?v+32:v)
  capa.agregar(paquete)
  capa.agregar(otro)
  capa.finalizar()
  let t=0
  const reloj=vi.spyOn(performance,'now').mockImplementation(()=>t+=5)
  try { actualizar() } finally { reloj.mockRestore() }
  expect(capa.cuenta).toMatchObject({pendientes:true,baldosas:1})
  if(modo==='Hoy') U.uHoy.value=1
  else U.uColor.value=0
  actualizar()
  expect(capa.cuenta).toMatchObject({pendientes:false,baldosas:0,instancias:0})
  U.uHoy.value=0
  U.uColor.value=1
  actualizar()
  if(capa.cuenta.pendientes) actualizar()
  expect(capa.cuenta).toMatchObject({pendientes:false,baldosas:2})
  capa.liberar()
})

test('la carpintería espera también la ola del centro de una casa profunda',()=>{
  const {U}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  U.uColor.value=1
  U.uAnchoOla.value=20
  const grupo=new Group()
  const capa=ampliarDetalle({grupo,agregar(){},finalizar(){},actualizar:()=>false,liberar(){}},{U,pedirCuadro(){}})
  const largo=structuredClone(paquete)
  largo.atributos.aInfo=repetir([82,83,0,257])
  const frentes=new Map()
  registrarFrentes(frentes,largo)
  capa.agregar(paquete)
  capa.agregar({frentes:structuredClone(frentes)})
  capa.finalizar()
  const actualizar=()=>capa.actualizar({position:{x:5,y:4,z:4}},[1,2],()=>0)
  U.uOlaEpoca.value=85
  actualizar()
  expect(capa.cuenta.baldosas).toBe(0)
  U.uOlaEpoca.value=120
  actualizar()
  expect(capa.cuenta.baldosas).toBe(1)
  capa.liberar()
})
