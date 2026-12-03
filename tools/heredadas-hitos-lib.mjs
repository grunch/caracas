/**
 * Las casas que una época hereda y entran en el recinto de un hito en pie que el visor no las suprime (#491; specs/13,
 * R13). Lógica pura, sin efectos: el recorte lo hace tools/geo/heredadas_hitos.py y lo aplica integrarManzanasEpoca.
 *
 * Una casa generada se hereda tal cual de época en época (tools/manzanas-1843-lib.mjs). Las que nacen con un hito ya
 * en pie se ajustan a su reserva (ajustarSolarAReservas), pero un hito que nace después encuentra las casas heredadas
 * en su lugar, y el visor solo suprime la que pisa al menos un cuarto de su zona (PISA_MINIMO de src/hitos/suprimir.js):
 * la que entra menos queda atravesada en la planta del hito. Esa es la que se recorta. La que el visor suprime se deja
 * como está, para no cambiar lo que ya se ve bien.
 */
import {compartenArea,pisaLaZona,pisaLaZonaCompleta} from '../src/hitos/suprimir.js'
import {visibleEn} from '../src/epocas.js'

const vive=(nace,muere,epoca)=>visibleEn(nace??0,muere??0,epoca)
const cajaDe=p=>{const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
const cajasSePisan=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3]

/** ¿Suprime el visor la casa en la época? Las mismas reglas que suprimirTechos, zona por zona. */
const laSuprimeElVisor=(huella,zonas)=>zonas.some(({poligono,solarCompleto,poligonoConcavo})=>
 poligonoConcavo?pisaLaZonaCompleta(huella,poligono):solarCompleto?compartenArea(huella,poligono):pisaLaZona(huella,poligono))

/** ¿Es una casa generada en una época anterior que sigue en esta? Las mismas condiciones que integrarManzanasEpoca. */
const esHeredada=(datos,i,epoca)=>{const [n,f]=datos.vida[i];return datos.paletas?.[i]>0&&n>=1&&n<epoca&&f===epoca}

/**
 * [{i, recintos}]: las casas heredadas en la época `epoca` que comparten área con el recinto (planta y reserva) de un
 * hito en pie y que el visor no suprime. `plantas`: las de hitosConPlanta() ({nace, muere, planta, suprime}); `zonas`:
 * las de zonasDeSupresion(HITOS) ({poligono, desde, hasta, solarCompleto, poligonoConcavo}).
 */
export function heredadasEnHitos(datos,epoca,{plantas,zonas}){
 // la planta y la reserva suelen ser el mismo polígono (las plazas: suprime = planta): cada uno va una vez
 const unicos=new Map(plantas.filter(p=>vive(p.nace,p.muere,epoca)).flatMap(p=>[...p.planta,...(p.suprime??[])]).map(q=>[JSON.stringify(q),q]))
 const recintos=[...unicos.values()].map(poligono=>({poligono,caja:cajaDe(poligono)}))
 const vivas=zonas.filter(z=>vive(z.desde,z.hasta,epoca)).map(z=>({...z,caja:cajaDe(z.poligono)}))
 const salida=[]
 for(let i=0;i<datos.techos.length;i++){
  if(!esHeredada(datos,i,epoca))continue
  const [inicio,n]=datos.techos[i]
  const huella=Array.from({length:n},(_,k)=>datos.vertices.slice((inicio+k)*2,(inicio+k)*2+2))
  const caja=cajaDe(huella)
  const pisados=recintos.filter(r=>cajasSePisan(caja,r.caja)&&compartenArea(huella,r.poligono))
  if(!pisados.length||laSuprimeElVisor(huella,vivas.filter(z=>cajasSePisan(caja,z.caja))))continue
  salida.push({i,recintos:pisados.map(r=>r.poligono)})
 }
 return salida
}
