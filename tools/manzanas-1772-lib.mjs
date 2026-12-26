/** Adaptador del planificador aprobado en miraflores al formato nativo de casas de Caracas. */
import {planificarManzana,azarDeSemilla,PERFIL_COLONIAL} from '../src/manzanas/plan.js'
import {puntoEnPerimetro} from '../src/manzanas/perimetro.js'
import {areaConSigno,recortarConvexo} from '../src/poligono.js'
import {seSolapan} from '../src/hitos/suprimir.js'
import {codificarPaleta} from '../src/manzanas/paleta.js'
import {ajustarSolarAReservas} from './manzanas-reservas-lib.mjs'
import {conFrentes} from './frentes-1772-lib.mjs'
import {esCuna1772,SOLAR_MINIMO_M2} from '../src/manzanas/cunas-1772.js'
import {ALA,CALLE} from '../src/alas.js'

export const RETIRO_EJES_M=3 // mismo retiro inferido de tools/geo/vectorizar.py; no es una medida histórica
// Calles de 1772 con 10 varas entre fachadas: «sus Calles muy derechas de diez Varas de ancho, iguales todas en simetría»
// (J. L. de Cisneros, 1764, p. 57; docs/casas-1772.md). Vara de 0,836 m (#970). Es el mínimo de R4 en esa época.
export const ANCHO_CALLE_1772_M=8.4
export const RETIRO_CALLE_1772_M=Math.round((ANCHO_CALLE_1772_M/2-RETIRO_EJES_M)*100)/100 // lo que se retira de más cada frente
export const RADIO_ENTORNO_PLAZA_M=200
export function cantidadPorDistancia(distancia,id){
 const rnd=azarDeSemilla(`densidad-1772-${id}`)
 const base=Math.max(8,Math.round(32-24*Math.min(1,Math.max(0,distancia)/1400)+(rnd()-.5)*4))
 // Ajuste visual solicitado: primera corona de manzanas, redondeando a casas enteras.
 return distancia<=RADIO_ENTORNO_PLAZA_M?Math.round(Math.round(Math.round(base*.7)*.7)*.6):base
}
// Las casas de una manzana de 1772 (#974). La media de la parroquia Catedral no crece hacia la plaza: 19,6 a 21,9 viviendas
// por manzana en los tres primeros anillos en 1766 y 21,0 a 22,4 en 1778 (R. Salazar Bravo, «Fragmentaciones urbanas»,
// UCV, 2018, cuadro 2, p. 63; docs/casas-1772.md). Las casonas de la primera corona son un ajuste visual pedido por el
// responsable, por debajo de esa media (13 a 25): desde ahí se sube sin escalón.
export const CASAS_CATEDRAL=21
const CASAS_CORONA=9,FIN_CORONA_M=170,FIN_RAMPA_M=480
const AREA_MANZANA_M2=13000 // la mediana de las del damero en el sitio

export function casasDeManzana1772({id,distancia,areaM2}){
 const rnd=azarDeSemilla(`casas-1772-${id}`),t=Math.min(1,Math.max(0,(distancia-FIN_CORONA_M)/(FIN_RAMPA_M-FIN_CORONA_M)))
 const enteras=CASAS_CORONA+(CASAS_CATEDRAL-CASAS_CORONA)*t+(rnd()-.5)*(2+4*t)
 return Math.max(1,Math.min(48,Math.floor(areaM2/SOLAR_MINIMO_M2),Math.round(enteras*Math.sqrt(Math.min(1.5,areaM2/AREA_MANZANA_M2)))))
}
const centro=p=>[0,1].map(k=>p.reduce((s,v)=>s+v[k],0)/p.length)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const cruz=(a,b)=>a[0]*b[1]-a[1]*b[0]
export function retraerCuadra(p,d){
 if(areaConSigno(p)<0)p=[...p].reverse()
 const lineas=p.map((a,i)=>{const b=p[(i+1)%p.length],v=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...v);return {a:[a[0]-v[1]/l*d,a[1]+v[0]/l*d],v}})
 return lineas.map((b,i)=>{const a=lineas[(i+lineas.length-1)%lineas.length],den=cruz(a.v,b.v);if(Math.abs(den)<1e-8)throw new Error('esquina degenerada');const t=cruz([b.a[0]-a.a[0],b.a[1]-a.a[1]],b.v)/den;return [a.a[0]+t*a.v[0],a.a[1]+t*a.v[1]]})
}
export function seleccionarManzanas1772({red,unidades,plaza,metro,hitos=[],frentes=[],todas=false}){
 const nodos=new Map(red.nodos.map(n=>[n.id,n.mosaico])),manzanas=[],omitidas=[]
 const reservas=hitos.filter(h=>(h.nace??0)<=1&&(!(h.muere??0)||h.muere>1)).flatMap(h=>(h.suprime?.length?h.suprime:h.planta??[]).map(poligono=>({id:h.id,poligono})))
 for(const u of unidades){
  if((!todas&&u.estado!=='aprobada')||!(todas?['continua','parcial','aislada','conjunto_especial']:['continua','conjunto_especial']).includes(u.ocupacion)){omitidas.push({id:u.id,motivo:`${u.estado}/${u.ocupacion}`});continue}
  try{
   const ejes=u.nodos?.map(n=>nodos.get(n));if(ejes?.length!==4||ejes.some(p=>!p))throw new Error('sin cuatro esquinas identificadas')
   const poligono=conFrentes(retraerCuadra(ejes,RETIRO_EJES_M/metro),frentes.filter(f=>f.unidad===u.id),{metro})
   const giros=poligono.map((a,i)=>{const b=poligono[(i+1)%4],c=poligono[(i+2)%4];return cruz([b[0]-a[0],b[1]-a[1]],[c[0]-b[0],c[1]-b[1]])})
   if(giros.some(v=>v<=0))throw new Error('contorno no convexo')
   const lados=poligono.map((p,i)=>dist(p,poligono[(i+1)%4])*metro)
   if(lados.some(l=>l<(todas?5:60)||l>(todas?1000:200)))throw new Error(`lados fuera del intervalo ${todas?'5–1000':'60–200'} m del generador`)
   const edificios=reservas.filter(r=>r.id!=='plaza-bolivar'&&seSolapan(r.poligono,poligono))
   if(!todas&&u.ocupacion==='conjunto_especial'&&!edificios.length)throw new Error('conjunto especial sin edificio modelado activo')
   const c=centro(poligono),distancia=dist(c,plaza)*metro
   manzanas.push({id:u.id,poligono,distancia,reservas:edificios,cantidadCasas:cantidadPorDistancia(distancia,u.id),semilla:`1772-${u.id}`})
  }catch(e){omitidas.push({id:u.id,motivo:e.message})}
 }
 return {manzanas,omitidas}
}

/** Las casas de una cuadra en formato JSON de empacar-ciudad, aún sin índices globales. */
export function casasDeManzana(m,{metro}){
 const p=m.poligono,largos=p.map((v,i)=>dist(v,p[(i+1)%4])*metro)
 const ancho=Math.max(60,Math.min(200,(largos[0]+largos[2])/2)),fondo=Math.max(60,Math.min(200,(largos[1]+largos[3])/2))
 const plan=planificarManzana({cantidadCasas:m.cantidadCasas,semilla:m.semilla??m.id,ancho,fondo})
 const mundo=(x,z)=>puntoEnPerimetro(x,z,ancho,fondo,p)
 const borde=(a,b)=>p.some((v,i)=>{const w=p[(i+1)%4],l=dist(v,w);return [a,b].every(q=>Math.abs(cruz([w[0]-v[0],w[1]-v[1]],[q[0]-v[0],q[1]-v[1]]))/l<1e-5)})
 return plan.casas.map((c,i)=>{
  const co=Math.cos(c.giro),si=Math.sin(c.giro),local=(x,z)=>mundo(c.x+co*x+si*z,c.z-si*x+co*z)
  const huella=[local(-c.frente/2,0),local(c.frente/2,0),local(c.frente/2,c.profundidad),local(-c.frente/2,c.profundidad)]
  const o=huella[0],w=dist(o,huella[1]),eu=[(huella[1][0]-o[0])/w,(huella[1][1]-o[1])/w],ev=[-eu[1],eu[0]]
  const proy=q=>(q[0]-o[0])*ev[0]+(q[1]-o[1])*ev[1],d=(proy(huella[2])+proy(huella[3]))/2
  const sx=w/c.frente,sz=d/c.profundidad,izq=borde(huella[0],huella[3]),der=borde(huella[1],huella[2]),fondoCalle=borde(huella[2],huella[3])
  const calles=(izq?CALLE.IZQ:0)|(der?CALLE.DER:0)|(fondoCalle?CALLE.FONDO:0)
  const alas=[],agregar=(tipo,x0,z0,x1,z1)=>{if(x1-x0>1e-6&&z1-z0>1e-6)alas.push([tipo,(x0+c.frente/2)*sx,z0*sz,(x1+c.frente/2)*sx,z1*sz])}
  // Las esquinas del alzado nativo unen sus dos alas a inglete y de igual ancho.
  const principal=(izq||der)?Math.min(c.crujia,c.rects[0].d):c.rects[0].d,ala=c.crujia,hasta=c.rects[1].z+c.rects[1].d/2
  agregar(ALA.FRENTE,-c.frente/2,0,c.frente/2,principal)
  agregar(izq?ALA.ESQUINA_IZQ:ALA.LATERAL_IZQ,-c.frente/2,principal,-c.frente/2+ala,hasta)
  if(c.tipo!=='L')agregar(der?ALA.ESQUINA_DER:ALA.LATERAL_DER,c.frente/2-ala,principal,c.frente/2,hasta)
  if(c.tipo==='O')agregar(ALA.FONDO,-c.frente/2+ala,hasta-ala,c.frente/2-ala,hasta)
  agregar(ALA.PATIO,-c.frente/2+ala,principal,c.frente/2-(c.tipo==='L'?0:ala),hasta-(c.tipo==='O'?ala:0))
  agregar(ALA.SOLAR,-c.frente/2,hasta,c.frente/2,c.profundidad)
  const semilla=Math.floor(azarDeSemilla(`${m.id}-${i}`)()*65536),pisos=calles&&m.distancia<300&&c.altura>6?2:1
  return ajustarSolarAReservas({paleta:codificarPaleta(c.muro,c.teja),huella,marco:[...o,...eu,w,d,calles,principal*sz],alas,pisos,semilla},m.reservas??[],{metro})
 }).filter(Boolean)
}

/** Sustituye el intervalo [1772,1843), preservando las otras cinco épocas y los índices originales. */
export function integrarManzanas1772(datos,manzanas,{metro=.5,reemplazarTodo=false}={}){
 const ciudad={...datos,paletas:[...(datos.paletas??datos.techos.map(()=>0))],vertices:[...datos.vertices],techos:datos.techos.map(t=>[...t]),vida:datos.vida.map(v=>[...v]),historia:datos.historia.map(h=>[...h]),vuelos:[...(datos.vuelos??datos.techos.map(()=>255))],marcos:(datos.marcos??[]).map(m=>[...m]),alas:(datos.alas??[]).map(a=>[...a])}
 const informe={manzanas:[],casasSustituidas:0,casasNuevas:0},marcos=new Map(ciudad.marcos.map(m=>[m[0],m]))
 // Se sustituyen solares mayoritariamente dentro de la cuadra. Si pisa uno mayoritariamente externo, se omite la cuadra para no cortar viviendas vecinas.
 const huellas=datos.techos.map(([inicio,n])=>Array.from({length:n},(_,i)=>datos.vertices.slice((inicio+i)*2,(inicio+i)*2+2)))
 const vivo=v=>v[0]<=1&&(!v[1]||v[1]>1)
 const retirar=(afectados)=>{for(const i of afectados){const [nace,muere]=datos.vida[i];
   if(nace<1){ciudad.vida[i]=[nace,1];if(!muere||muere>2){const n=ciudad.techos.length;ciudad.techos.push([...datos.techos[i]]);ciudad.paletas.push(datos.paletas?.[i]??0);ciudad.vida.push([2,muere]);ciudad.historia.push([...datos.historia[i]]);ciudad.vuelos.push(datos.vuelos?.[i]??255);if(marcos.has(i))ciudad.marcos.push([n,...marcos.get(i).slice(1)])}}
   else ciudad.vida[i]=!muere||muere>2?[2,muere]:null
  }
 }
 if(reemplazarTodo)retirar(datos.vida.flatMap((v,i)=>vivo(v)?[i]:[]))
 for(const m of manzanas){
  const afectados=[];let cruza=false
  if(!reemplazarTodo)huellas.forEach((h,i)=>{if(!vivo(datos.vida[i]))return;const area=Math.abs(areaConSigno(h)),comun=Math.abs(areaConSigno(recortarConvexo(h,m.poligono)));if(comun<.01)return;if(comun/area<.5){cruza=true;return}afectados.push(i)})
  if(cruza){informe.manzanas.push({id:m.id,estado:'omitida',motivo:'solar previo cruza el lindero'});continue}
  if(reemplazarTodo)afectados.push(...(m.indicesOriginales??[]))
  const nuevas=m.casas??casasDeManzana(m,{metro})
  if(!reemplazarTodo)retirar(afectados)
  for(const c of nuevas){const n=ciudad.techos.length,inicio=ciudad.vertices.length/2;ciudad.vertices.push(...c.huella.flat());ciudad.techos.push([inicio,c.huella.length,c.pisos,0,c.semilla]);ciudad.paletas.push(c.paleta);ciudad.vida.push([1,2]);ciudad.historia.push(Array(6).fill(16*c.pisos));ciudad.vuelos.push(0);ciudad.marcos.push([n,...c.marco,ciudad.alas.length,c.alas.length]);ciudad.alas.push(...c.alas)}
  informe.casasSustituidas+=afectados.length;informe.casasNuevas+=nuevas.length
  const {casas,...resumen}=m
  informe.manzanas.push({...resumen,estado:'integrada',anteriores:afectados.length,nuevas:nuevas.length})
 }
 const anterioresVivas=ciudad.vida.slice(0,datos.vida.length).filter(v=>v&&vivo(v)).length
 const conservar=ciudad.vida.map((v,i)=>v?i:-1).filter(i=>i>=0),indice=new Map(conservar.map((viejo,nuevo)=>[viejo,nuevo]))
 for(const campo of ['techos','vida','historia','vuelos','paletas'])ciudad[campo]=conservar.map(i=>ciudad[campo][i])
 ciudad.marcos=ciudad.marcos.filter(m=>indice.has(m[0])).map(m=>[indice.get(m[0]),...m.slice(1)])
 if(reemplazarTodo){informe.casasSustituidas=datos.vida.filter(vivo).length;informe.coberturaCompleta=anterioresVivas===0;informe.casasAnterioresEn1772=anterioresVivas}
 return {ciudad,informe}
}

// Los frentes de 1936 (tools/geo/frentes_1936.py): una casa por lote, con la fachada sobre el primer lado del lote. La
// crujía de la calle tiene el fondo de una casa del plano (5,7–7,6 m, como las de planificarManzana); si el lote da
// para más, un ala lateral con su patio y el solar al fondo. Los costados son medianeras.
const CRUJIA_FILA_M=[5.7,7.6],ALA_FILA_M=[3,4.5],PATIO_MINIMO_M=4
export function casasDeFila(m,{metro}){
 return (m.lotes??[]).map((lote,i)=>casaDeLote(lote,{semilla:`${m.id}-${i}`,reservas:m.reservas??[],metro})).filter(Boolean)
}
/** Una casa de fila sobre su lote (fachada en el primer lado); `paleta` y `huella` si vienen de una casa que ya existía. */
const FONDO_LOTE_M=4 // FONDO_MINIMO_M de tools/geo/frentes_1936.py: el fondo mínimo de un lote de frente
export function casaDeLote(lote,{semilla,reservas=[],metro,paleta=null,huella=null}){
 let l=lote,o=l[0],w=dist(o,l[1]),eu=[(l[1][0]-o[0])/w,(l[1][1]-o[1])/w],ev=[-eu[1],eu[0]]
 const proy=(q,e)=>(q[0]-o[0])*e[0]+(q[1]-o[1])*e[1]
 if(proy(l[2],ev)+proy(l[3],ev)<0){l=[l[1],l[0],l[3],l[2]];o=l[0];eu=[-eu[0],-eu[1]];ev=[-eu[1],eu[0]]}
 const d=(proy(l[2],ev)+proy(l[3],ev))/2,rnd=azarDeSemilla(semilla),entre=([a,b])=>a+(b-a)*rnd()
 const crujia=entre(CRUJIA_FILA_M)/metro,ala=entre(ALA_FILA_M)/metro,alas=[]
 if(d-crujia<(PATIO_MINIMO_M/metro))alas.push([ALA.FRENTE,0,0,w,d])
 else{
  const hasta=d*entre([.8,.95])
  alas.push([ALA.FRENTE,0,0,w,crujia],[ALA.LATERAL_IZQ,0,crujia,ala,hasta],[ALA.PATIO,ala,crujia,w,hasta])
  if(d-hasta>1e-6)alas.push([ALA.SOLAR,0,hasta,w,d])
 }
 const elegir=a=>a[Math.floor(rnd()*a.length)],s=Math.floor(rnd()*65536)
 paleta??=codificarPaleta(elegir(PERFIL_COLONIAL.muros),elegir(PERFIL_COLONIAL.tejas))
 return ajustarSolarAReservas({paleta,huella:huella??l,marco:[...o,...eu,w,d,0,alas[0][4]],alas,pisos:1,semilla:s},reservas,{metro,fondoMinimoM:FONDO_LOTE_M})
}

// Solo envolventes inferidas de una única casa. Las cuadras documentadas y
// los solares de hitos se conservan aunque tengan un contorno irregular.
export function esManzanaResidual(m, metro) {
  if (!m.id.startsWith('V1772-') || m.solaresDeHitos?.length || m.casas.length !== 1) return false
  const [casa] = m.casas
  return esCuna1772(casa.huella, casa.marco[6], metro)
}
