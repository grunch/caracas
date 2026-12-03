/**
 * La medida de tools/techos-bajo-hitos.mjs, sin efectos: qué casas genéricas tienen techo dentro de la planta de cada
 * hito (#466, #491).
 */
import {ShapeUtils,Vector2} from 'three'
import {compartenArea} from '../src/hitos/suprimir.js'
import {recortarConvexo,areaConSigno} from '../src/poligono.js'

// Menos que esto en común (un decímetro cuadrado) no es un techo dentro de la planta: es un vértice de la planta que cae
// sobre el borde de la casa y queda adentro por la precisión de Float32 del pak. En el release datos-2026-12-03-c49f7c1
// las casas junto a la Casa Amarilla, el Palacio Arzobispal y la Casa Natal compartían menos de 10⁻⁶ m² con su planta y
// la puerta las contaba en las seis épocas (18 pares), y lo mismo una segunda casa de la Plaza La Pastora en 1911. La
// menor casa real dentro de una planta en ese release tenía 1,90 m² (Cementerio General del Sur, 1946).
export const AREA_MINIMA_M2=.01

const cajaDe=p=>{const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
const cajasSePisan=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3]
const triangular=p=>ShapeUtils.triangulateShape(p.map(([x,y])=>new Vector2(x,y)),[]).map(t=>t.map(i=>p[i]))

/** El área común (px²) de un triángulo con un polígono simple, cóncavo o no. */
function areaComun(triangulo,poligono,trozos){
 let s=0
 for(const t of trozos(poligono)){const c=recortarConvexo(triangulo,t);if(c.length>=3)s+=Math.abs(areaConSigno(c))}
 return s
}

/**
 * Map id de planta → Set de techos con al menos AREA_MINIMA_M2 de techo dentro de alguno de sus polígonos (la suma de
 * sus triángulos). `triangulos`: [{techo, puntos: [[px, py]…]}]; `plantas`: [{id, caja, poligonos: [{puntos, caja}]}].
 */
export function techosBajoPlantas(triangulos,plantas,m2PorPx2){
 const cache=new Map(),trozos=p=>{if(!cache.has(p))cache.set(p,triangular(p));return cache.get(p)}
 const areas=new Map(plantas.map(p=>[p.id,new Map()]))
 for(const {techo,puntos} of triangulos){
  const triangulo=puntos.map(([x,y])=>[x,y]),caja=cajaDe(triangulo)
  for(const planta of plantas){
   if(!cajasSePisan(caja,planta.caja))continue
   for(const {puntos:poligono,caja:cajaPoligono} of planta.poligonos){
    if(!cajasSePisan(caja,cajaPoligono)||!compartenArea(triangulo,poligono))continue
    const porTecho=areas.get(planta.id)
    porTecho.set(techo,(porTecho.get(techo)??0)+areaComun(triangulo,poligono,trozos)*m2PorPx2)
   }
  }
 }
 return new Map([...areas].map(([id,porTecho])=>[id,new Set([...porTecho].filter(([,a])=>a>=AREA_MINIMA_M2).map(([t])=>t))]))
}

/** Los pares hito-época que hacen fallar la puerta: cualquier hito en pie con casas genéricas debajo, muera o no (#491). */
export const paresQueFallan=filas=>filas.filter(f=>f.conLosHitos>0)
