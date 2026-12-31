import { atuendo } from '../figuras.js'
import { BufferAttribute, Color } from 'three'
import { ZONA } from './siluetas.js'

const paletas = {
  piel:[0x8e5237,0xb97750,0x6c402c,0xd99a69,0x51332a,0xc2876a],
  pelo:[0x241a18,0x473021,0x292320,0x231d19,0x736a60],
  saco:[0xeee3ca,0x374761,0xb5a287,0x705052,0x42595a,0x68544a],
  pantalon:[0x3e3937,0x513b4c,0x364642,0x3d4050,0x504840],
}
export function tonos(semilla) {
  // Una secuencia independiente del reparto y del orden de llegada de las celdas.
  let estado=(semilla ^ 0x190011)>>>0
  const muestra=lista=>{
    estado=(Math.imul(estado,1664525)+1013904223)>>>0
    return lista[Math.floor(lista.length*estado/4294967296)]
  }
  muestra([0])
  return { piel:muestra(paletas.piel), pelo:muestra(paletas.pelo),
    saco:muestra(paletas.saco), pantalon:muestra(paletas.pantalon) }
}

// Los primeros cuatro tonos se sustituyen por instancia. Reservar sRGB para
// elegir la paleta y convertir antes de interpolar la luz en el espacio lineal.
const fijos = [0xffffff,0xffffff,0xffffff,0xffffff,0x573d2f,0xf2e7d3,
  0x492c26,0xdab989,0x783f35,0x231914,0x9c8154,0x251e1c]
const rugosidad = [.63,.72,.92,.95,.43,.91,.81,.82,.6,.42,.36,.72]
export function vestir(g) {
  const {zona,position,normal}=g.attributes
  const colores=new Float32Array(zona.count*3), acabado=new Float32Array(zona.count)
  const c=new Color()
  for(let i=0;i<zona.count;i++) {
    const z=zona.getX(i)
    const y=position.getY(i), x=position.getX(i)
    let factor=1
    if(z===ZONA.pelo) factor=.91+.13*Math.sin(88*x+16*y)
    if(z===ZONA.pantalon || z===ZONA.saco) factor=.96+.04*Math.cos(85*x+6*y)
    if(z===ZONA.sombrero && normal.getY(i)<0) factor=.75
    c.setHex(fijos[z]).multiplyScalar(factor).toArray(colores,3*i)
    acabado[i]=rugosidad[z]
  }
  g.setAttribute('color',new BufferAttribute(colores,3))
  g.setAttribute('acabado',new BufferAttribute(acabado,1))
}

// Se conservan los pigmentos de la figura simple al cambiar de distancia.
export function indumentaria(k,e) {
  const ropa=atuendo(k,e)
  const tocado=e<=2?'ancho':e>=5 && k%4===0?'descubierto':e===3 && ropa.traje?'copa':'ala'
  return {falda:ropa.falda,tocado,corta:ropa.falda && e>=5,paleta:{...ropa,pelo:tonos(k).pelo}}
}
