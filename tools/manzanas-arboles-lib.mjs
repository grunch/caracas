import {puntoEnPoligono} from '../src/hitos/suprimir.js'
/** Cambia solo el intervalo de la época indicada (1772 por defecto): los árboles de las demás épocas conservan posición, tamaño y semilla. */
export function arbolesParaManzanas(arboles,nuevos,manzanas,{epoca=1}={}){
 // El descarte por caja evita recorrer cientos de polígonos para cada árbol del valle.
 const zonas=manzanas.map(m=>{const p=m.limite??m.poligono;return{m,p,x0:Math.min(...p.map(v=>v[0])),x1:Math.max(...p.map(v=>v[0])),y0:Math.min(...p.map(v=>v[1])),y1:Math.max(...p.map(v=>v[1]))}})
 const dentro=a=>zonas.some(({m,p,x0,x1,y0,y1})=>a.x>=x0&&a.x<=x1&&a.y>=y0&&a.y<=y1&&puntoEnPoligono([a.x,a.y],p)&&!(m.huecos??[]).some(h=>puntoEnPoligono([a.x,a.y],h)))
 const salida=[]
 for(const a of arboles){
  const fin=a.muere||Infinity
  if(a.nace>epoca||fin<=epoca||!dentro(a)){salida.push(a);continue}
  if(a.nace<epoca)salida.push({...a,muere:epoca})
  if(epoca<6&&fin>epoca+1)salida.push({...a,nace:epoca+1})
 }
 const propios=manzanas.filter(m=>m.arboles).flatMap(m=>m.arboles)
 if(manzanas.every(m=>m.arboles)){salida.push(...propios);return salida}
 for(const a of nuevos)if(a.nace===epoca&&a.muere===epoca+1&&dentro(a))salida.push(a)
 return salida
}

const cajasDe=techos=>techos.map(p=>({p,x0:Math.min(...p.map(v=>v[0])),x1:Math.max(...p.map(v=>v[0])),y0:Math.min(...p.map(v=>v[1])),y1:Math.max(...p.map(v=>v[1]))}))
const bajoAlguno=cajas=>a=>cajas.some(({p,x0,x1,y0,y1})=>a.x>=x0&&a.x<=x1&&a.y>=y0&&a.y<=y1&&puntoEnPoligono([a.x,a.y],p))

/** El arbolado sin lo que cae bajo uno de `techos` desde `epoca` en adelante (la casa recortada sigue en pie): el árbol
 * que vivía antes muere en `epoca`, y el que nace en `epoca` o después no entra. Devuelve un arreglo nuevo. */
export function cortarArbolesBajoTechos(arboles,techos,epoca){
 if(!techos.length)return arboles
 const bajo=bajoAlguno(cajasDe(techos))
 return arboles.flatMap(a=>{
  if(!bajo(a)||(a.muere&&a.muere<=epoca))return [a]
  return a.nace<epoca?[{...a,muere:epoca}]:[]
 })
}

/** Las manzanas sin los árboles que caen bajo uno de `techos` (polígonos): los del patio viejo de una casa recortada,
 * donde se levantó su crujía nueva (#574). Devuelve manzanas nuevas; las que no pierden ninguno quedan iguales. */
export function sinArbolesBajoTechos(manzanas,techos){
 if(!techos.length)return manzanas
 const cajas=cajasDe(techos),bajo=bajoAlguno(cajas)
 return manzanas.map(m=>{if(!m.arboles?.some(bajo))return m;return {...m,arboles:m.arboles.filter(a=>!bajo(a))}})
}

/** ¿Está el pie del árbol en alguna calle? `ejes` en px, `anchoM` de pared a pared, `metro` m por px. */
function enAlgunaCalle({ejes,anchoM,metro}){
 const radio=anchoM/2/metro
 const tramos=ejes.flatMap(e=>e.slice(1).map((b,k)=>({a:e[k],b})))
 return ({x,y})=>tramos.some(({a,b})=>{
  if(x<Math.min(a[0],b[0])-radio||x>Math.max(a[0],b[0])+radio||y<Math.min(a[1],b[1])-radio||y>Math.max(a[1],b[1])+radio)return false
  const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,t=l2?Math.min(1,Math.max(0,((x-a[0])*dx+(y-a[1])*dy)/l2)):0
  return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<radio
 })
}
const enPie=(a,epoca)=>a.nace<=epoca&&(!a.muere||a.muere>epoca)

/** Los árboles en pie en `epoca` con el pie en una calle (#978). */
export function arbolesEnCalzada(arboles,{epoca,...calles}){
 const enCalle=enAlgunaCalle(calles)
 return arboles.filter(a=>enPie(a,epoca)&&enCalle(a))
}

/** El arbolado sin los que están en una calle de `epoca`, también silvestres y del plano de 1936 (#978): el que atraviesa
 * la época pierde solo ese tramo, y las demás quedan como estaban (R12). Devuelve un arreglo nuevo. */
export function sinArbolesEnCalzada(arboles,{epoca,...calles}){
 const quitar=new Set(arbolesEnCalzada(arboles,{epoca,...calles}))
 return arboles.flatMap(a=>{
  if(!quitar.has(a))return [a]
  const antes=a.nace<epoca?[{...a,muere:epoca}]:[]
  return !a.muere||a.muere>epoca+1?[...antes,{...a,nace:epoca+1}]:antes
 })
}
