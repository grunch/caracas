import {describe,it,expect} from 'vitest'
import {techosBajoPlantas,paresQueFallan,AREA_MINIMA_M2} from '../../tools/techos-bajo-hitos-lib.mjs'
import {compartenArea} from '../../src/hitos/suprimir.js'

const cuadro=(x,y,l=100)=>[[x,y],[x+l,y],[x+l,y+l],[x,y+l]]
function caja(p){const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
const plantaDe=(id,poligonos)=>({id,poligonos:poligonos.map(puntos=>({puntos,caja:caja(puntos)})),caja:caja(poligonos.flat())})
const M2_POR_PX2=.25 // 1 px = 0,5 m

describe('la puerta de techos-bajo-hitos (#466, #491)',()=>{
 it('cuenta el techo que tiene área dentro de la planta',()=>{
  // Arrange: un triángulo de techo con 50 px² (12,5 m²) dentro de la planta
  const triangulos=[{techo:3,puntos:[[90,0],[110,0],[90,10]]}]
  // Act
  const r=techosBajoPlantas(triangulos,[plantaDe('h',[cuadro(100,0)])],M2_POR_PX2)
  // Assert
  expect([...r.get('h')]).toEqual([3])
 })
 it('no cuenta el techo que solo toca la planta con un vértice corrido por la precisión de Float32',()=>{
  // la casa junto a la Casa Amarilla: un vértice de la planta 3·10⁻⁶ px² adentro del techo (release datos-2026-12-03-c49f7c1)
  // (el triángulo del techo y la planta tal cual salen de cubiertasDeEpoca y de hitosConPlanta en 1772)
  const triangulo=[[8775.068316650391,6706.294143676758],[8680.239306640626,6696.932037353516],[8773.252947998048,6715.424911499023]]
  const planta=[[8774.085288019001,6711.236232457593],[8886.505408638977,6730.14962664769],[8869.914711980999,6828.763767542407],[8757.494591361023,6809.85037335231]]
  expect(compartenArea(triangulo,planta)).toBe(true) // la prueba de antes la contaba
  const r=techosBajoPlantas([{techo:1626,puntos:triangulo}],[plantaDe('casa-amarilla',[planta])],M2_POR_PX2)
  expect(r.get('casa-amarilla').size).toBe(0)
 })
 it('suma el área de los triángulos de un mismo techo antes de compararla con el mínimo',()=>{
  const lado=Math.sqrt(AREA_MINIMA_M2/M2_POR_PX2)*1.2 // el cuadrado entero pasa el mínimo; cada mitad, no
  const triangulos=[{techo:5,puntos:[[100,0],[100+lado,0],[100+lado,lado]]},{techo:5,puntos:[[100,0],[100+lado,lado],[100,lado]]}]
  const plantas=[plantaDe('h',[cuadro(100,0)])]
  expect([...techosBajoPlantas(triangulos,plantas,M2_POR_PX2).get('h')]).toEqual([5])
  expect(techosBajoPlantas(triangulos.slice(0,1),plantas,M2_POR_PX2).get('h').size).toBe(0)
 })
 it('mide contra plantas cóncavas sin contar el hueco de la L',()=>{
  const ele=[[0,0],[100,0],[100,20],[20,20],[20,100],[0,100]]
  const enElHueco=[{techo:9,puntos:[[50,50],[90,50],[50,90]]}]
  expect(techosBajoPlantas(enElHueco,[plantaDe('h',[ele])],M2_POR_PX2).get('h').size).toBe(0)
 })
 it('falla con cualquier hito en pie que tenga casas debajo, muera o no',()=>{
  const filas=[{hito:'a',año:1889,muere:0,conLosHitos:2},{hito:'b',año:1911,muere:5,conLosHitos:1},{hito:'c',año:1911,muere:0,conLosHitos:0}]
  expect(paresQueFallan(filas).map(f=>f.hito)).toEqual(['a','b'])
 })
})
