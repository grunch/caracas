import {describe,it,expect} from 'vitest'
import {techosBajoPlantas,paresQueFallan,AREA_MINIMA_M2} from '../../tools/techos-bajo-hitos-lib.mjs'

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
  const triangulos=[{techo:1626,puntos:[[8682.05,6687.8],[8775.07,6706.29],[8764.39,6760]]}]
  const planta=[[8774.09,6711.24],[8886.51,6730.15],[8869.91,6828.76],[8757.49,6809.85]]
  const r=techosBajoPlantas(triangulos,[plantaDe('casa-amarilla',[planta])],M2_POR_PX2)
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
