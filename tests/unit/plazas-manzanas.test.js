import {describe,it,expect} from 'vitest'
import {plazasDeReferencia,aperturasComoRecortes,sueloDeHitos,abrirPlazas} from '../../tools/plazas-manzanas.mjs'
import {integrarManzanasEpoca} from '../../tools/manzanas-1843-lib.mjs'

const cuadro=(x,y,l=100)=>[[x,y],[x+l,y],[x+l,y+l],[x,y+l]]

describe('las plazas del plano de la época abren las manzanas heredadas (specs/13, R7; #245)',()=>{
 it('de la referencia solo cuentan las unidades plaza aprobadas',()=>{
  // Arrange: una plaza aprobada, una pendiente y una huerta
  const referencia={unidades:[
   {id:'U1843-0249',ocupacion:'plaza',estado:'aprobada',poligono:cuadro(0,0)},
   {id:'U1843-0232',ocupacion:'plaza',estado:'pendiente',poligono:cuadro(200,0)},
   {id:'U1843-0001',ocupacion:'huerta',estado:'aprobada',poligono:cuadro(400,0)},
  ]}
  // Act
  const plazas=plazasDeReferencia(referencia)
  // Assert
  expect(plazas).toEqual([{id:'U1843-0249',poligono:cuadro(0,0)}])
 })

 it('una referencia sin unidades no da plazas',()=>{
  expect(plazasDeReferencia({})).toEqual([])
 })

 it('las aperturas toman la forma de los recortes, con la plaza como quien abre',()=>{
  // Arrange
  const aperturas=[{manzana:'U1772-0052',plaza:'U1843-0249',poligono:cuadro(0,0),areaM2:3716}]
  // Act
  const recortes=aperturasComoRecortes(aperturas)
  // Assert: aplicarAjustes y casaEnZonas los tratan como cualquier recorte; la plaza no muere nunca
  expect(recortes).toEqual([{manzana:'U1772-0052',hito:'plaza:U1843-0249',poligono:cuadro(0,0),areaM2:3716}])
 })
})

describe('lo que los hitos le dicen a la apertura (revisión de #412)',()=>{
 const hitos=[
  {id:'plaza-bolivar',nace:1,muere:0,transitable:true,planta:[cuadro(0,0)],suprime:[cuadro(0,0)]},
  {id:'parque-carabobo',nace:3,muere:0,transitable:true,planta:[cuadro(500,0)],suprime:[]},
  {id:'san-pablo',nace:1,muere:3,planta:[cuadro(300,0)],suprime:[cuadro(290,0,120)]},
  {id:'teatro-municipal',nace:3,muere:0,planta:[cuadro(300,200)],suprime:[]},
 ]
 it('la plaza con modelo sale de una propiedad del hito (transitable), no de un id',()=>{
  // Act: 1889 es la época 3: ya está el Parque Carabobo, que también es suelo abierto
  const {modeladas}=sueloDeHitos(hitos,3)
  // Assert
  expect(modeladas).toEqual([cuadro(0,0),cuadro(500,0)])
  expect(sueloDeHitos(hitos,2).modeladas).toEqual([cuadro(0,0)])
 })
 it('los recintos son los de los hitos en pie que no son suelo abierto: la zona que suprimen, o su planta',()=>{
  expect(sueloDeHitos(hitos,2).recintos).toEqual([cuadro(290,0,120)])
  expect(sueloDeHitos(hitos,3).recintos).toEqual([cuadro(300,200)])
 })
 it('sin plazas no hay nada que abrir',()=>{
  const ms=[{id:'A',poligono:cuadro(0,0)}]
  expect(abrirPlazas(ms,[],.5)).toEqual({manzanas:ms,zonas:[],aperturas:[]})
 })
 it('las casas heredadas que mata una plaza se cuentan aparte de las que retira un hito',()=>{
  // Arrange: tres casas generadas en 1772 que terminan en 1843; un hito retira la primera y una plaza abre la segunda
  const d={vertices:[...cuadro(0,0,20).flat(),...cuadro(300,0,20).flat(),...cuadro(600,0,20).flat()],techos:[[0,4,1,0,1],[4,4,1,0,2],[8,4,1,0,3]],
   vida:[[1,2],[1,2],[1,2]],historia:[1,2,3].map(()=>Array(6).fill(16)),paletas:[5,5,5],vuelos:[0,0,0],marcos:[],alas:[]}
  // Act
  const {ciudad,informe}=integrarManzanasEpoca(d,[],2,{retiradas:[{limite:cuadro(0,0),huecos:[]}],abiertas:[{poligono:cuadro(300,0),huecos:[]}]})
  // Assert: las dos mueren en 1843; la tercera sigue
  expect(ciudad.vida).toEqual([[1,2],[1,2],[1,3]])
  expect([informe.casasRetiradasPorHito,informe.casasRetiradasPorPlaza,informe.casasHeredadas]).toEqual([1,1,1])
 })
})
