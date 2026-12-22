import { anclaDeVertice } from '../ancla.js'
import { posicionDeVertice } from '../posicion-compacta.js'
import { historiaEnEpoca } from '../historia-casa.js'

// La baldosa original libera sus atributos al subir a la GPU. Sólo se conservan
// los arranques de muros admisibles, agrupados en celdas de 32 m por su centro.
export const LADO = 32
const CAMPOS = 19
export function registrarFrentes(mapa, paquete) {
  if (paquete.frentes) {
    for (const [id,celda] of paquete.frentes) {
      if (mapa.has(id)) mapa.get(id).bloques.push(...celda.bloques)
      else mapa.set(id,celda)
    }
    return
  }
  const { atributos:a, indices } = paquete
  const bloques = new Map()
  for (let j=0;j<indices.length;j+=3) {
    const v=indices[j], k=3*v, uso=a.aTecho[k+2]
    if (a.aPared[k+1]<1.8 || (uso<1 && uso!==-2) || a.aInfo[v*4+2]&240) continue
    // muro() escribe los dos pies consecutivos, seguidos de los dos vértices altos.
    if ((indices[j+1]!==v+1 && indices[j+2]!==v+1) || a.aPared[k+3]-a.aPared[k]<1) continue
    const [x,,z]=posicionDeVertice(paquete,v), [x1,,z1]=posicionDeVertice(paquete,v+1)
    const u=Math.floor((x+x1)/2/LADO), w=Math.floor((z+z1)/2/LADO), id=u+','+w
    if (!mapa.has(id)) mapa.set(id,{x:(u+.5)*LADO,z:(w+.5)*LADO,bloques:[]})
    if (!bloques.has(id)) bloques.set(id,[])
    bloques.get(id).push(x,z,x1,z1,a.aPared[k],a.aPared[k+3],a.aPared[k+1],a.aPared[k+2],
      uso,a.aTecho[k+1],...anclaDeVertice(paquete,v),a.aInfo[v*4+1],a.aVida[v*2],a.aVida[v*2+1]||7,
      a.aHistoria[v*2],a.aHistoria[v*2+1],a.aInfo[v*4+3], Math.sign((z1-z)*a.normal[k]-(x1-x)*a.normal[k+2]))
  }
  for (const [id,datos] of bloques) mapa.get(id).bloques.push(new Float32Array(datos))
}

export function* frentesVivos(celda, epoca) {
  for (const b of celda.bloques) for (let k=0;k<b.length;k+=CAMPOS) {
    if (epoca<b[k+13] || epoca>=b[k+14]) continue
    const [x,z,x1,z1,desde,hasta,largo,altoPiso,uso,subida,ax,az,semilla,nace,fin,h0,h1,info,signo]=b.subarray(k,k+CAMPOS)
    const {estilo,pisos}=historiaEnEpoca([h0,h1,info>>8],epoca)
    if (!pisos || estilo>9) continue
    const eje=[(x1-x)/(hasta-desde),(z1-z)/(hasta-desde)]
    const pretil=estilo>=1 && estilo<=3
    yield {origen:[x-desde*eje[0],z-desde*eje[1]],eje,normal:[signo*eje[1],-signo*eje[0]],ancla:[ax,az],
      vida:[nace,fin],desde,hasta,largo,altoPiso,pisos,estilo,semilla,patio:uso===-2,
      vuelo:pretil?0:Math.max(0,uso-1),pretil:pretil?subida*pisos/(info%256):0}
  }
}
