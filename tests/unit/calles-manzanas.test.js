import {describe,it,expect} from 'vitest'
import {partirPorCalles,franjasComoRecortes,zonasDeFranjas,resumenDePartidas,esDelPlano,huellasHeredadas,CALLE_1936,EPOCA_DEL_PLANO} from '../../tools/calles-manzanas.mjs'
import {integrarManzanasEpoca} from '../../tools/manzanas-1843-lib.mjs'

const cuadro=(x,y,l=100)=>[[x,y],[x+l,y],[x+l,y+l],[x,y+l]]
const manzana=(id,x,y,extra={})=>({id,poligono:cuadro(x,y),limite:cuadro(x,y),huecos:[],areaM2:2500,reservas:[],...extra})

describe('en 1936 y 1946 las calles del plano de 1936 que cruzan una manzana heredada la parten (specs/13, R13; #245)',()=>{
 it('antes de 1936 las calles del plano no parten nada',()=>{
  // Arrange
  const ms=[manzana('A',0,0)],calzada=[{poligono:cuadro(40,-10,8),huecos:[]}]
  // Act: 1911 es la época 4; no llega a llamar a Python
  const r=partirPorCalles(ms,calzada,.5,EPOCA_DEL_PLANO-1)
  // Assert
  expect(r).toEqual({manzanas:ms,zonas:[],aperturas:[],partidas:{},casas:new Set()})
  expect(r.manzanas).toBe(ms)
 })

 it('sin calzada no hay nada que partir',()=>{
  const ms=[manzana('A',0,0)]
  expect(partirPorCalles(ms,[],.5,EPOCA_DEL_PLANO).manzanas).toBe(ms)
 })

 it('la época del plano es 1936',()=>{
  expect([1772,1843,1889,1911,1936,1946][EPOCA_DEL_PLANO-1]).toBe(1936)
 })

 it('las franjas toman la forma de los recortes, con la calle como quien abre',()=>{
  const franjas=[{manzana:'U1772-0051',poligono:cuadro(0,0),areaM2:722}]
  expect(franjasComoRecortes(franjas)).toEqual([{manzana:'U1772-0051',hito:CALLE_1936,poligono:cuadro(0,0),areaM2:722}])
 })

 it('las zonas sin árboles de las franjas conservan sus huecos',()=>{
  const franjas=[{manzana:'A',poligono:cuadro(0,0),huecos:[cuadro(10,10,80)],areaM2:900},{manzana:'B',poligono:cuadro(200,0),areaM2:2500}]
  expect(zonasDeFranjas(franjas)).toEqual([{id:'A',hito:CALLE_1936,poligono:cuadro(0,0),huecos:[cuadro(10,10,80)]},{id:'B',hito:CALLE_1936,poligono:cuadro(200,0),huecos:[]}])
 })

 it('el resumen agrupa las partes nuevas por la manzana de la que salen',()=>{
  const ms=[manzana('A',0,0),manzana('A-R1',200,0,{recortadaDe:'A'}),manzana('A-R2',400,0,{recortadaDe:'A'}),manzana('B',0,200),manzana('B-R1',200,200,{recortadaDe:'B'})]
  expect(resumenDePartidas(ms)).toEqual({A:['A-R1','A-R2'],B:['B-R1']})
 })

 it('las manzanas que levantó el plano de 1936 o el de 1946 no se parten; las de planos anteriores sí',()=>{
  expect(['M5-1344-A0','M6-0001-A0','M5-1344-A0-R1'].map(id=>esDelPlano({id}))).toEqual([true,true,true])
  expect(['U1772-0051','V1772-36902-0-0','U1843-0306-A0','M1889-0034-A0','M4-0541-A0'].map(id=>esDelPlano({id}))).toEqual([false,false,false,false,false])
  expect(esDelPlano({id:'x',recortadaDe:'M5-0001-A0'})).toBe(true)
 })

 describe('las casas atravesadas en la calle mueren en la época',()=>{
  // tres casas: generada en 1889 y heredada en 1936; del plano (paleta 0); generada que ya terminó en 1911
  const datos=()=>({vertices:[...cuadro(0,0,20).flat(),...cuadro(300,0,20).flat(),...cuadro(600,0,20).flat(),...cuadro(900,0,20).flat()],
   techos:[[0,4,1,0,1],[4,4,1,0,2],[8,4,1,0,3],[12,4,1,0,4]],vida:[[3,5],[0,0],[3,4],[4,5]],
   historia:[1,2,3,4].map(()=>Array(6).fill(16)),paletas:[5,0,5,5],vuelos:[0,0,0,0],marcos:[],alas:[]})
  it('las candidatas son las casas generadas que la época hereda, con su índice',()=>{
   expect(huellasHeredadas(datos(),5)).toEqual([[0,cuadro(0,0,20)],[3,cuadro(900,0,20)]])
  })
  it('la casa señalada no pasa a la época y se cuenta aparte de las que retira un hito',()=>{
   // Arrange
   const d=datos(),antes=structuredClone(d)
   // Act: la calle se lleva la casa 0; la 3 se hereda
   const {ciudad,informe}=integrarManzanasEpoca(d,[],5,{calles:new Set([0])})
   // Assert
   expect(d).toEqual(antes)
   expect(ciudad.vida[0]).toEqual([3,5]) // termina en 1936
   expect(ciudad.vida).toContainEqual([4,6]) // la otra sigue hasta 1946
   expect([informe.casasRetiradasPorCalle,informe.casasRetiradasPorHito,informe.casasHeredadas]).toEqual([1,0,1])
  })
 })
})
