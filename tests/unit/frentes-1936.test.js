import {describe,it,expect} from 'vitest'
import {casasDeFila} from '../../tools/manzanas-1772-lib.mjs'
import {integrarManzanasEpoca} from '../../tools/manzanas-1843-lib.mjs'
import {ALA} from '../../src/alas.js'
import {sinArbolesBajoTechos,cortarArbolesBajoTechos} from '../../tools/manzanas-arboles-lib.mjs'

// #559, revisión del dueño: el frente de 1936 es una fila de casas sobre la calle, un lote por casa
describe('casasDeFila: los frentes de 1936',()=>{
 const metro=.5
 // dos lotes de 12 × 10 m (24 × 20 px): la fachada es el primer lado, sobre la calle (y=0)
 const lotes=[[[0,0],[24,0],[24,20],[0,20]],[[24,0],[48,0],[48,20],[24,20]]]
 const m={id:'M5-0000-F0',lotes,reservas:[]}

 it('levanta una casa por lote, con la fachada sobre la calle y el lote entero',()=>{
  // Arrange / Act
  const casas=casasDeFila(m,{metro})
  // Assert
  expect(casas).toHaveLength(2)
  casas.forEach((c,i)=>{
   expect(c.huella).toEqual(lotes[i])
   const [ox,oy,eux,euy,w,d,calles]=c.marco
   expect([ox,oy,eux,euy]).toEqual([lotes[i][0][0],0,1,0])
   expect([w,d]).toEqual([24,20])
   expect(calles).toBe(0) // los costados son medianeras, no esquinas
  })
 })

 it('la crujía de la calle tiene el fondo de una casa, no se aplasta en un lote angosto',()=>{
  const casas=casasDeFila(m,{metro})
  for(const c of casas){
   const frente=c.alas.find(a=>a[0]===ALA.FRENTE)
   expect(frente).toBeTruthy()
   const fondo=(frente[4]-frente[2])*metro
   expect(fondo).toBeGreaterThanOrEqual(5)
   // ninguna ala más angosta que 2,5 m
   for(const a of c.alas.filter(a=>a[0]!==ALA.PATIO&&a[0]!==ALA.SOLAR))expect(Math.min(a[3]-a[1],a[4]-a[2])*metro).toBeGreaterThanOrEqual(2.5)
  }
 })

 it('un lote poco hondo es una sola crujía',()=>{
  const bajo={id:'M5-0001-F0',lotes:[[[0,0],[24,0],[24,14],[0,14]]],reservas:[]}
  const [c]=casasDeFila(bajo,{metro})
  expect(c.alas).toEqual([[ALA.FRENTE,0,0,24,14]])
 })

 it('acepta lotes en el otro sentido de giro',()=>{
  // la calle sigue en y=0, pero el lote crece hacia -y
  const [c]=casasDeFila({id:'x',lotes:[[[0,0],[24,0],[24,-20],[0,-20]]],reservas:[]},{metro})
  expect(c.marco[5]).toBe(20)
  expect(c.huella.slice(0,2).every(([,y])=>y===0)).toBe(true)
 })
})

describe('integrarManzanasEpoca: la fila vieja detrás de un frente',()=>{
 it('retira las casas heredadas que quedan detrás de un frente nuevo',()=>{
  const datos={vertices:[0,0,10,0,10,10,0,10,20,0,30,0,30,10,20,10],techos:[[0,4],[4,4]],vida:[[1,5],[1,5]],historia:[[1,1,1,1,1,1],[1,1,1,1,1,1]],paletas:[3,3],vuelos:[255,255],marcos:[],alas:[]}
  const {ciudad,informe}=integrarManzanasEpoca(datos,[{id:'F',arboles:[],casas:[{huella:[[0,-2],[30,-2],[30,2],[0,2]],pisos:1,semilla:1,paleta:2,marco:[0,-2,1,0,30,4,0,4],alas:[[ALA.FRENTE,0,0,30,4]]}]}],5,{trasFrentes:new Map([[0,null]])})
  expect(informe.casasRetiradasTrasFrente).toBe(1)
  expect(informe.casasHeredadas).toBe(1)
  expect(ciudad.vida).toEqual([[1,5],[1,6],[5,6]])
 })
})

describe('integrarManzanasEpoca: la fila vieja recortada (#574)',()=>{
 const datos={vertices:[0,0,10,0,10,10,0,10,20,0,30,0,30,10,20,10],techos:[[0,4],[4,4]],vida:[[1,5],[1,5]],historia:[[1,1,1,1,1,1],[1,1,1,1,1,1]],paletas:[3,4],vuelos:[255,255],marcos:[[0,0,0,1,0,10,10,1,4,0,0],[1,20,0,1,0,10,10,1,4,0,0]],alas:[]}
 it('la casa recortada sigue con su paleta, la huella nueva y un lote que mira a la franja',()=>{
  const huella=[[0,2],[10,2],[10,10],[0,10]],lote=[[0,2],[10,2],[10,10],[0,10]]
  const {ciudad,informe}=integrarManzanasEpoca(datos,[{id:'F',arboles:[],casas:[{huella:[[0,-2],[30,-2],[30,2],[0,2]],pisos:1,semilla:1,paleta:2,marco:[0,-2,1,0,30,4,0,4],alas:[[ALA.FRENTE,0,0,30,4]]}]}],5,{trasFrentes:new Map([[0,{huella,lote}],[1,null]]),metro:1})
  expect(informe.casasRecortadasTrasFrente).toBe(1)
  expect(informe.casasRetiradasTrasFrente).toBe(1)
  // la vieja termina en 1936 y la recortada nace ahí, con su paleta
  const k=ciudad.vida.findIndex(v=>v[0]===5)
  expect(ciudad.paletas[k]).toBe(3)
  const [inicio,n]=ciudad.techos[k]
  expect(ciudad.vertices.slice(inicio*2,(inicio+n)*2)).toEqual(huella.flat())
  const marco=ciudad.marcos.find(m=>m[0]===k)
  expect(marco.slice(1,7)).toEqual([0,2,1,0,10,8])
  const alas=ciudad.alas.slice(marco[9],marco[9]+marco[10])
  expect(alas[0][0]).toBe(ALA.FRENTE)
 })
})

describe('integrarManzanasEpoca: la fila vieja solo cede ante casas nuevas en pie (#574, Codex)',()=>{
 const datos={vertices:[0,0,10,0,10,10,0,10],techos:[[0,4]],vida:[[1,5]],historia:[[1,1,1,1,1,1]],paletas:[3],vuelos:[255],marcos:[[0,0,0,1,0,10,10,1,4,0,0]],alas:[]}
 const casaNueva=huella=>({huella,pisos:1,semilla:1,paleta:2,marco:[0,0,1,0,10,2,0,2],alas:[[ALA.FRENTE,0,0,10,2]]})
 const manzana=casas=>({id:'F',casas,arboles:[]})
 it('si la reserva de un hito se llevó la casa nueva del lote, la vieja no se toca',()=>{
  const {informe}=integrarManzanasEpoca(datos,[manzana([casaNueva([[20,-2],[30,-2],[30,2],[20,2]])])],5,{trasFrentes:new Map([[0,null]]),metro:1})
  expect(informe.casasRetiradasTrasFrente).toBe(0)
  expect(informe.casasHeredadas).toBe(1)
 })
 it('si la casa nueva sigue en pie sobre la vieja, la vieja cede',()=>{
  const {informe}=integrarManzanasEpoca(datos,[manzana([casaNueva([[0,-2],[10,-2],[10,2],[0,2]])])],5,{trasFrentes:new Map([[0,null]]),metro:1})
  expect(informe.casasRetiradasTrasFrente).toBe(1)
 })
})

describe('integrarManzanasEpoca: la fila vieja que además entra en un hito (#574, Codex)',()=>{
 it('si la casa está en trasFrentes y en recortadas, no queda con la parte que pisa el hito: se retira',()=>{
  const datos={vertices:[0,0,10,0,10,10,0,10],techos:[[0,4]],vida:[[1,5]],historia:[[1,1,1,1,1,1]],paletas:[3],vuelos:[255],marcos:[[0,0,0,1,0,10,10,1,4,0,0]],alas:[]}
  const nueva=[{id:'F',arboles:[],casas:[{huella:[[0,-2],[10,-2],[10,2],[0,2]],pisos:1,semilla:1,paleta:2,marco:[0,-2,1,0,10,4,0,4],alas:[[ALA.FRENTE,0,0,10,4]]}]}]
  const huella=[[0,2.8],[10,2.8],[10,10],[0,10]]
  const {ciudad,informe}=integrarManzanasEpoca(datos,nueva,5,{trasFrentes:new Map([[0,{huella,lote:huella}]]),recortadas:new Map([[0,[[0,0],[10,0],[10,6],[0,6]]]]),metro:1})
  expect(informe.casasRecortadasTrasFrente).toBe(0)
  expect(informe.casasRetiradasTrasFrente).toBe(1)
  // solo la vieja (hasta 1936) y la nueva del frente
  expect(ciudad.vida).toEqual([[1,5],[5,6]])
 })
})

describe('las casas de fila y las reservas (#574, CodeRabbit)',()=>{
 it('un lote de 12 × 5 m no desaparece por la reserva de otro lote',()=>{
  const m={id:'F',lotes:[[[0,0],[12,0],[12,5],[0,5]]],reservas:[{poligono:[[30,0],[40,0],[40,5],[30,5]]}]}
  const casas=casasDeFila(m,{metro:1})
  expect(casas).toHaveLength(1)
  expect(casas[0].huella).toEqual([[0,0],[12,0],[12,5],[0,5]])
 })
})

describe('integrarManzanasEpoca: la casa nueva cuenta con la holgura (#574, CodeRabbit)',()=>{
 it('la heredada que empieza 0,4 m detrás de la casa nueva también cede',()=>{
  // la casa nueva llega a y = 2; la vieja empieza en y = 2,4, con la fachada hacia y menor (ev = +y)
  const datos={vertices:[0,2.4,10,2.4,10,12,0,12],techos:[[0,4]],vida:[[1,5]],historia:[[1,1,1,1,1,1]],paletas:[3],vuelos:[255],marcos:[[0,0,2.4,1,0,10,9.6,1,4,0,0]],alas:[]}
  const nueva=[{id:'F',arboles:[],casas:[{huella:[[0,-2],[10,-2],[10,2],[0,2]],pisos:1,semilla:1,paleta:2,marco:[0,-2,1,0,10,4,0,4],alas:[[ALA.FRENTE,0,0,10,4]]}]}]
  const huella=[[0,2.8],[10,2.8],[10,12],[0,12]]
  const {informe}=integrarManzanasEpoca(datos,nueva,5,{trasFrentes:new Map([[0,{huella,lote:huella}]]),metro:1})
  expect(informe.casasRecortadasTrasFrente).toBe(1)
 })
})

describe('los árboles bajo la casa recortada (#574, Codex)',()=>{
 it('integrarManzanasEpoca devuelve los techos de las alas de cada recortada, sin el patio ni el solar',()=>{
  const datos={vertices:[0,0,10,0,10,10,0,10],techos:[[0,4]],vida:[[1,5]],historia:[[1,1,1,1,1,1]],paletas:[3],vuelos:[255],marcos:[[0,0,0,1,0,10,10,1,4,0,0]],alas:[]}
  const nueva=[{id:'F',arboles:[],casas:[{huella:[[0,-2],[10,-2],[10,2],[0,2]],pisos:1,semilla:1,paleta:2,marco:[0,-2,1,0,10,4,0,4],alas:[[ALA.FRENTE,0,0,10,4]]}]}]
  const huella=[[0,2.8],[10,2.8],[10,10],[0,10]]
  const {informe}=integrarManzanasEpoca(datos,nueva,5,{trasFrentes:new Map([[0,{huella,lote:huella}]]),metro:1})
  expect(informe.techosRecortadosTrasFrente.length).toBeGreaterThan(0)
  // la crujía nueva arranca en la fachada nueva (y = 2,8)
  expect(informe.techosRecortadosTrasFrente.some(t=>t.some(([,y])=>Math.abs(y-2.8)<1e-9))).toBe(true)
 })
 it('sinArbolesBajoTechos quita de las manzanas los árboles que caen bajo un techo, sin tocar el original',()=>{
  const manzanas=[{id:'M',arboles:[{x:5,y:5,r:2,nace:5,muere:6},{x:50,y:50,r:2,nace:5,muere:6}]}]
  const salida=sinArbolesBajoTechos(manzanas,[[[0,0],[10,0],[10,10],[0,10]]])
  expect(salida[0].arboles).toEqual([{x:50,y:50,r:2,nace:5,muere:6}])
  expect(manzanas[0].arboles).toHaveLength(2)
 })
})

describe('el árbol bajo una recortada no vuelve en la época siguiente (#574)',()=>{
 it('cortarArbolesBajoTechos lo deja morir en la época y quita el tramo que vuelve después',()=>{
  const techos=[[[0,0],[10,0],[10,10],[0,10]]]
  const arboles=[{x:5,y:5,r:2,nace:4,muere:5},{x:5,y:5,r:2,nace:6,muere:0},{x:5,y:5,r:2,nace:1,muere:0},{x:50,y:50,r:2,nace:1,muere:0}]
  expect(cortarArbolesBajoTechos(arboles,techos,5)).toEqual([{x:5,y:5,r:2,nace:4,muere:5},{x:5,y:5,r:2,nace:1,muere:5},{x:50,y:50,r:2,nace:1,muere:0}])
 })
})

describe('los techos de la recortada siguen su huella (#574, CodeRabbit)',()=>{
 it('con una huella trapezoidal, el techo no cubre la esquina del rectángulo que queda fuera de la huella',()=>{
  const datos={vertices:[0,0,10,0,10,10,0,10],techos:[[0,4]],vida:[[1,5]],historia:[[1,1,1,1,1,1]],paletas:[3],vuelos:[255],marcos:[[0,0,0,1,0,10,10,1,4,0,0]],alas:[]}
  const nueva=[{id:'F',arboles:[],casas:[{huella:[[0,-2],[10,-2],[10,2],[0,2]],pisos:1,semilla:1,paleta:2,marco:[0,-2,1,0,10,4,0,4],alas:[[ALA.FRENTE,0,0,10,4]]}]}]
  const lote=[[0,2.8],[10,2.8],[10,10],[0,10]],huella=[[0,2.8],[10,2.8],[10,10],[4,10]]
  const {informe}=integrarManzanasEpoca(datos,nueva,5,{trasFrentes:new Map([[0,{huella,lote}]]),metro:1})
  // (1, 9,5) cae en el rectángulo del lote pero fuera de la huella: no queda bajo ningún techo
  expect(sinArbolesBajoTechos([{id:'M',arboles:[{x:1,y:9.5,r:1,nace:5,muere:6}]}],informe.techosRecortadosTrasFrente)[0].arboles).toHaveLength(1)
 })
})
