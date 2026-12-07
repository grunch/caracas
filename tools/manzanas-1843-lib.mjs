import {casaEnZonas} from './hitos-manzanas-lib.mjs'
import {casaDeLote} from './manzanas-1772-lib.mjs'
import {ALA} from '../src/alas.js'
import {compartenArea} from '../src/hitos/suprimir.js'
import {recortarConvexo} from '../src/poligono.js'
/** Continúa el tejido generado de la época anterior y añade únicamente sus ampliaciones. */
export const integrarManzanas1843=(datos,manzanas)=>integrarManzanasEpoca(datos,manzanas,2)
/**
 * `retiradas`: las manzanas heredadas que un hito retira en esta época (specs/13, R13): sus casas no pasan a ella.
 * `abiertas`: lo que una plaza del plano de la época abre en las heredadas (R7; #245): tampoco, y se cuentan aparte.
 * `calles`: las casas heredadas (índices) atravesadas en una calle del plano de 1936 que parte su cuadra (#245): tampoco.
 * `recortadas`: las casas heredadas (índice → huella nueva, o null) que entraban en el recinto de un hito en pie sin que
 * el visor las suprima (#491, tools/heredadas-hitos.mjs): la casa termina en la época anterior y sigue desde esta con
 * la huella recortada, el mismo marco y sin alero (como las nuevas); sin huella, no pasa a la época.
 */
export function integrarManzanasEpoca(datos,manzanas,epoca,{retiradas=[],abiertas=[],cuadras=[],calles=new Set(),trasFrentes=new Map(),recortadas=new Map(),metro=.5}={}){
 if(![2,3,4,5,6].includes(epoca))throw new Error("Época de ampliación no soportada")
 const fin=epoca===6?0:epoca+1
 const ciudad={...datos,vertices:[...datos.vertices],techos:[],vida:[],historia:[],paletas:[],vuelos:[],marcos:[],alas:(datos.alas??[]).map(a=>[...a])}
 const marcos=new Map((datos.marcos??[]).map(m=>[m[0],m]))
 const informe={casasHeredadas:0,casasSustituidas:0,casasNuevas:0,casasRetiradasPorHito:0,casasRetiradasPorCuadra:0,casasRecortadasPorHito:0,casasRetiradasPorPlaza:0,casasRetiradasPorCalle:0,casasRetiradasTrasFrente:0,casasRecortadasTrasFrente:0,techosRecortadosTrasFrente:[],manzanas:[]}
 const huella=i=>{const [inicio,n]=datos.techos[i];return Array.from({length:n},(_,k)=>datos.vertices.slice((inicio+k)*2,(inicio+k)*2+2))}
 function copiar(i,vida,heredada=false){
  const n=ciudad.techos.length,h=[...datos.historia[i]];if(heredada&&epoca<6)h[epoca]=h[epoca-1]
  ciudad.techos.push([...datos.techos[i]]);ciudad.vida.push(vida);ciudad.historia.push(h)
  ciudad.paletas.push(datos.paletas?.[i]??0);ciudad.vuelos.push(datos.vuelos?.[i]??255)
  if(marcos.has(i))ciudad.marcos.push([n,...marcos.get(i).slice(1)])
 }
 const cedeAnteNueva=filaQueCede(datos,manzanas,trasFrentes,metro)
 datos.vida.forEach(([n,f],i)=>{
  // Se copian los registros exactos de las generaciones anteriores, sin volver a sortearlas.
  if(datos.paletas?.[i]>0&&n>=1&&n<epoca&&f===epoca){
   if(casaEnZonas(huella(i),retiradas)){copiar(i,[n,f]);informe.casasRetiradasPorHito++;return}
   if(casaEnZonas(huella(i),abiertas)){copiar(i,[n,f]);informe.casasRetiradasPorPlaza++;return}
   // la heredada que la cuadra del plano de 1936 sustituye por sus unidades (#639, tools/cuadras-1936-lib.mjs)
   if(casaEnZonas(huella(i),cuadras)){copiar(i,[n,f]);informe.casasRetiradasPorCuadra++;return}
   if(calles.has(i)){copiar(i,[n,f]);informe.casasRetiradasPorCalle++;return}
   // la fila vieja de la heredada detrás de un frente de 1936 (tools/geo/frentes_1936.py): recortada hasta donde
   // termina la franja, con su fachada nueva mirando a ella, o retirada si no le queda fondo (decisión del dueño en #574)
   if(cedeAnteNueva.has(i)){
    copiar(i,[n,f])
    const nueva=trasFrentes.get(i)
    // si además entra en un hito en pie (recortadas), recortarla dos veces no deja una casa de fila: se retira, así no
    // conserva lo que pisa el hito ni la franja (Codex en #574; con los datos de 1936 y 1946 no hay ninguna)
    if(!nueva?.huella||recortadas.has(i)){informe.casasRetiradasTrasFrente++;return}
    const casa=casaDeLote(nueva.lote,{semilla:`recortada-${i}`,metro,paleta:datos.paletas[i],huella:nueva.huella})
    if(!casa){informe.casasRetiradasTrasFrente++;return}
    const k=ciudad.techos.length,inicio=ciudad.vertices.length/2,h=[...datos.historia[i]];if(epoca<6)h[epoca]=h[epoca-1]
    ciudad.vertices.push(...casa.huella.flat())
    ciudad.techos.push([inicio,casa.huella.length,...datos.techos[i].slice(2)]);ciudad.vida.push([epoca,fin]);ciudad.historia.push(h)
    ciudad.paletas.push(datos.paletas[i]);ciudad.vuelos.push(datos.vuelos?.[i]??255)
    ciudad.marcos.push([k,...casa.marco,ciudad.alas.length,casa.alas.length]);ciudad.alas.push(...casa.alas)
    // los techos de sus alas (sin patio ni solar): ahí no puede quedar un árbol del patio viejo
    const [ox,oy,eux,euy]=casa.marco,ev=[-euy,eux],en=(x,z)=>[ox+eux*x+ev[0]*z,oy+euy*x+ev[1]*z]
    for(const [tipo,x0,z0,x1,z1] of casa.alas)if(tipo!==ALA.PATIO&&tipo!==ALA.SOLAR){
     // el techo es el ala recortada a la huella, como lo levanta src/alzado.js
     const techo=recortarConvexo(casa.huella,[en(x0,z0),en(x1,z0),en(x1,z1),en(x0,z1)])
     if(techo.length>=3)informe.techosRecortadosTrasFrente.push(techo)
    }
    informe.casasRecortadasTrasFrente++;return
   }
   if(recortadas.has(i)){
    copiar(i,[n,f])
    const nueva=recortadas.get(i)
    if(!nueva){informe.casasRetiradasPorHito++;return}
    const k=ciudad.techos.length,inicio=ciudad.vertices.length/2
    copiar(i,[epoca,fin],true);ciudad.vertices.push(...nueva.flat())
    ciudad.techos[k]=[inicio,nueva.length,...datos.techos[i].slice(2)];ciudad.vuelos[k]=0
    informe.casasRecortadasPorHito++;return
   }
   copiar(i,[n,fin],true);informe.casasHeredadas++;return
  }
  if(n>epoca||f&&f<=epoca){copiar(i,[n,f]);return}
  informe.casasSustituidas++
  if(n<epoca)copiar(i,[n,epoca])
  if(fin&&(!f||f>fin))copiar(i,[fin,f])
 })
 if(!informe.casasHeredadas&&!informe.casasRetiradasPorHito&&!informe.casasRetiradasPorCuadra&&!informe.casasRecortadasPorHito&&!informe.casasRetiradasPorPlaza&&!informe.casasRetiradasPorCalle&&!informe.casasRetiradasTrasFrente&&!informe.casasRecortadasTrasFrente)throw new Error('Faltan las manzanas generadas de la época anterior')
 for(const m of manzanas){
  for(const c of m.casas){
   const n=ciudad.techos.length,inicio=ciudad.vertices.length/2
   ciudad.vertices.push(...c.huella.flat());ciudad.techos.push([inicio,c.huella.length,c.pisos,0,c.semilla])
   ciudad.vida.push([epoca,fin]);ciudad.historia.push(Array(6).fill(c.pisos*16));ciudad.paletas.push(c.paleta);ciudad.vuelos.push(0)
   ciudad.marcos.push([n,...c.marco,ciudad.alas.length,c.alas.length]);ciudad.alas.push(...c.alas)
  }
  const {casas,...resumen}=m
  informe.manzanas.push({...resumen,estado:'integrada',nuevas:casas.length});informe.casasNuevas+=casas.length
 }
 return {ciudad,informe}
}

// HOLGURA_M de tools/geo/frentes_1936.py: el alero más largo de una casa (src/alas.js: 0,5 + 0,3 m)
const HOLGURA_M=.8
/** De la fila vieja detrás de los frentes, las que pisan una casa nueva que sigue en pie tras las reservas y el recorte
 * (Codex en #574): donde la reserva de un hito se llevó la casa del lote, la heredada no tiene ante quién ceder. */
function filaQueCede(datos,manzanas,trasFrentes,metro){
 if(!trasFrentes.size)return new Set()
 const caja=h=>[Math.min(...h.map(p=>p[0])),Math.min(...h.map(p=>p[1])),Math.max(...h.map(p=>p[0])),Math.max(...h.map(p=>p[1]))]
 const nuevas=manzanas.flatMap(m=>m.casas.map(c=>({h:c.huella,b:caja(c.huella)})))
 const marcos=new Map((datos.marcos??[]).map(m=>[m[0],m]))
 const pisa=h=>{const b=caja(h);return nuevas.some(c=>c.b[0]<b[2]&&b[0]<c.b[2]&&c.b[1]<b[3]&&b[1]<c.b[3]&&compartenArea(h,c.h))}
 const cede=new Set()
 for(const i of trasFrentes.keys()){
  const [inicio,n]=datos.techos[i]
  const h=Array.from({length:n},(_,k)=>datos.vertices.slice((inicio+k)*2,(inicio+k)*2+2))
  // también la que queda a menos de la holgura de una casa nueva: la huella corrida HOLGURA_M hacia la calle
  const m=marcos.get(i),paso=HOLGURA_M/metro,corrida=m?h.map(([x,y])=>[x+m[4]*paso,y-m[3]*paso]):null
  if(pisa(h)||(corrida&&pisa(corrida)))cede.add(i)
 }
 return cede
}
