import {describe,it,expect} from 'vitest'
import {heredadasEnHitos} from '../../tools/heredadas-hitos-lib.mjs'
import {integrarManzanasEpoca} from '../../tools/manzanas-1843-lib.mjs'

const cuadro=(x,y,l=100,a=l)=>[[x,y],[x+l,y],[x+l,y+a],[x,y+a]]
/** Una ciudad JSON de empacar-ciudad con una casa generada por huella (paleta > 0), con marco y dos alas. */
function ciudad(huellas,vidas){
 const techos=[];let inicio=0
 for(const h of huellas){techos.push([inicio,h.length,1,0,7]);inicio+=h.length}
 return {vertices:huellas.flat(2),techos,vida:vidas,historia:huellas.map(()=>Array(6).fill(16)),paletas:huellas.map(()=>5),
  vuelos:huellas.map(()=>255),marcos:huellas.map((h,i)=>[i,...h[0],1,0,20,20,1,4,i*2,2]),alas:huellas.flatMap(()=>[[2,0,0,20,4],[9,0,4,20,20]])}
}
// Una plaza que nace en 1889 (época 3) con su zona de supresión igual a la planta, como las de plazas-historicas.js
const plaza={id:'plaza',nace:3,muere:0,planta:[cuadro(100,0)],suprime:[cuadro(100,0)]}
const zonaDe=(h,extra={})=>({poligono:h.planta[0],desde:h.nace,hasta:h.muere,...extra})

describe('las casas heredadas que entran en un hito nacido después que ellas (#491)',()=>{
 it('la que entra en la plaza menos de lo que el visor suprime se recorta',()=>{
  // Arrange: la casa de 1772 asoma 4 m (10 % de su huella) dentro de la plaza de 1889
  const datos=ciudad([cuadro(64,0,40)],[[1,3]])
  // Act
  const r=heredadasEnHitos(datos,3,{plantas:[plaza],zonas:[zonaDe(plaza)]})
  // Assert
  expect(r).toEqual([{i:0,recintos:[cuadro(100,0)]}])
 })
 it('la que el visor ya suprime (un cuarto o más) no se toca',()=>{
  const datos=ciudad([cuadro(80,0,40)],[[1,3]])
  expect(heredadasEnHitos(datos,3,{plantas:[plaza],zonas:[zonaDe(plaza)]})).toEqual([])
 })
 it('la de un hito de solar completo no se toca: el visor la suprime con cualquier área en común',()=>{
  const datos=ciudad([cuadro(64,0,40)],[[1,3]])
  expect(heredadasEnHitos(datos,3,{plantas:[plaza],zonas:[zonaDe(plaza,{solarCompleto:true})]})).toEqual([])
 })
 it('la de un hito que todavía no está en pie, o que ya murió, no se toca',()=>{
  const datos=ciudad([cuadro(64,0,40)],[[1,2]])
  expect(heredadasEnHitos(datos,2,{plantas:[plaza],zonas:[zonaDe(plaza)]})).toEqual([])
  const muerto={...plaza,nace:1,muere:2}
  expect(heredadasEnHitos(ciudad([cuadro(64,0,40)],[[1,3]]),3,{plantas:[muerto],zonas:[zonaDe(muerto)]})).toEqual([])
 })
 it('la que solo toca el borde del hito no se toca',()=>{
  const datos=ciudad([cuadro(60,0,40)],[[1,3]])
  expect(heredadasEnHitos(datos,3,{plantas:[plaza],zonas:[zonaDe(plaza)]})).toEqual([])
 })
 it('solo mira las heredadas: la que nace en la época, la que muere antes y la que no es generada quedan como están',()=>{
  const datos=ciudad([cuadro(64,0,40),cuadro(64,0,40),cuadro(64,0,40)],[[3,4],[1,2],[1,3]])
  const sinPaleta={...datos,paletas:[5,5,0]}
  expect(heredadasEnHitos(sinPaleta,3,{plantas:[plaza],zonas:[zonaDe(plaza)]})).toEqual([])
 })
 it('el recinto es la planta y la reserva del hito: la casa que solo entra en la reserva también se recorta',()=>{
  const conReserva={...plaza,planta:[cuadro(120,0,80)],suprime:[cuadro(100,0)]}
  const datos=ciudad([cuadro(64,0,40)],[[1,3]])
  expect(heredadasEnHitos(datos,3,{plantas:[conReserva],zonas:[zonaDe({...conReserva,planta:conReserva.suprime})]}))
   .toEqual([{i:0,recintos:[cuadro(120,0,80),cuadro(100,0)]}])
 })
 it('no toca la entrada',()=>{
  const datos=ciudad([cuadro(64,0,40)],[[1,3]]),antes=structuredClone(datos)
  heredadasEnHitos(datos,3,{plantas:[plaza],zonas:[zonaDe(plaza)]})
  expect(datos).toEqual(antes)
 })
})

describe('integrarManzanasEpoca con las heredadas recortadas por un hito (#491)',()=>{
 it('la casa recortada termina en la época y sigue con la huella nueva, el mismo marco y sin alero',()=>{
  // Arrange
  const datos=ciudad([cuadro(64,0,40)],[[1,3]]),nueva=cuadro(64,0,36,40),antes=structuredClone(datos)
  // Act
  const {ciudad:c,informe}=integrarManzanasEpoca(datos,[],3,{recortadas:new Map([[0,nueva]])})
  // Assert
  expect(datos).toEqual(antes)
  expect(c.vida).toEqual([[1,3],[3,4]])
  expect(c.techos[1]).toEqual([4,4,1,0,7])
  expect(c.vertices.slice(8)).toEqual(nueva.flat())
  expect(c.vuelos).toEqual([255,0])
  expect(c.paletas).toEqual([5,5])
  expect(c.marcos).toEqual([datos.marcos[0],[1,...datos.marcos[0].slice(1)]])
  expect([informe.casasHeredadas,informe.casasRecortadasPorHito]).toEqual([0,1])
 })
 it('la que no deja un resto útil termina en la época, como en una manzana retirada',()=>{
  const datos=ciudad([cuadro(64,0,40)],[[1,3]])
  const {ciudad:c,informe}=integrarManzanasEpoca(datos,[],3,{recortadas:new Map([[0,null]])})
  expect(c.vida).toEqual([[1,3]])
  expect([informe.casasRecortadasPorHito,informe.casasRetiradasPorHito]).toEqual([0,1])
 })
 it('sin recortes hereda como siempre',()=>{
  const datos=ciudad([cuadro(64,0,40)],[[1,3]])
  const {ciudad:c,informe}=integrarManzanasEpoca(datos,[],3)
  expect(c.vida).toEqual([[1,4]])
  expect([informe.casasHeredadas,informe.casasRecortadasPorHito]).toEqual([1,0])
 })
})
