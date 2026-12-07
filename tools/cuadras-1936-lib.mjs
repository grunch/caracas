/**
 * Las cuadras que el plano de 1936 parte en unidades propias y que el modelo heredaba enteras de un plano anterior
 * (#639; tools/geo/referencias/1936-cuadras.json). Lógica pura, sin efectos: en la época de la cuadra, las heredadas
 * que caen en su zona se quitan (sus casas y sus árboles mueren en esa época) y tools/geo/manzanas_modernas.py pone
 * en su lugar las unidades del plano, que las épocas siguientes heredan.
 */
import {areaConSigno,recortarConvexo} from '../src/poligono.js'

/** La parte del área de una heredada que tiene que caer en la zona para que la cuadra la sustituya. */
export const FRACCION_DENTRO=.5

const area=p=>Math.abs(areaConSigno(p))

function esConvexa(p){
 let signo=0
 for(let i=0;i<p.length;i++){
  const [a,b,c]=[p[i],p[(i+1)%p.length],p[(i+2)%p.length]]
  const giro=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])
  if(Math.abs(giro)<1e-9)continue
  if(signo&&Math.sign(giro)!==signo)return false
  signo=Math.sign(giro)
 }
 return true
}

/** Las cuadras que se parten en la época `epoca` (1 a 6): solo en la suya; después se heredan sus unidades. */
export const cuadrasDeEpoca=(cuadras,epoca)=>cuadras.filter(c=>c.epoca===epoca)

/**
 * {quedan, sustituidas}: las manzanas que siguen y las que una cuadra de la época sustituye, con lo que hace falta
 * para matar sus casas y sus árboles ({id, cuadra, poligono, limite, huecos, areaM2}). Una manzana se sustituye si
 * al menos FRACCION_DENTRO del área de su límite (el retirado, si lo tiene; si no, su polígono) cae en la zona.
 */
export function sustituidasPorCuadras(manzanas,cuadras){
 for(const c of cuadras)if(!esConvexa(c.zona))throw new Error(`cuadra ${c.id}: la zona no es convexa`)
 if(!cuadras.length)return {quedan:manzanas,sustituidas:[]}
 const quedan=[],sustituidas=[]
 for(const m of manzanas){
  const p=m.limite??m.poligono,total=area(p)
  const cuadra=total>0&&cuadras.find(c=>area(recortarConvexo(p,c.zona))>=FRACCION_DENTRO*total)
  if(!cuadra){quedan.push(m);continue}
  sustituidas.push({id:m.id,cuadra:cuadra.id,poligono:m.poligono,...(m.limite?{limite:m.limite}:{}),huecos:m.huecos??[],areaM2:m.areaDespuesM2??m.areaM2})
 }
 return {quedan,sustituidas}
}
