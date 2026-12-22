import {crearPlazaBolivar} from './plaza-bolivar-modelo.js'
import {MAT} from './lienzo.js'

const CAPAS = Object.freeze({
  mercado:['arquitectura','cubiertas','mercado'],
  jardin:['monumento','jardines','mobiliario'],
  arbolado:['arbolado'],
  suelo:['suelo'],
})

/** El estudio de un año sirve a todas sus capas, y las partes del mismo año van seguidas en la definición:
 * basta recordar el último. Se arma sin renderizador (no hay recursos de GPU que liberar) y el lienzo copia
 * los vértices, así que nada de este modelo queda en la malla de los hitos. */
let ultimo = null
const estudio = (anio) => {
  if (ultimo?.anio !== anio) {
    const {plaza, capas} = crearPlazaBolivar({anio, nivelDetalle:'ciudad'})
    plaza.updateMatrixWorld(true)
    ultimo = {anio, capas}
  }
  return ultimo.capas
}

/** +X este / +Z sur: mismo marco que la huella. Comparte terraza, ola, tinta y colisiones.
 * Las piezas constantes se construyen una sola vez para todo su intervalo de vida.
 * Piso local y=0 sobre el acabado de 0,25 m de la terraza histórica del visor.
 */
export function plazaBolivarModelo(p,{anio=1889,capa='jardin'}={}){
  if(!CAPAS[capa])throw new RangeError(`Capa de plaza desconocida: ${capa}`)
  const capas=estudio(anio)
  for(const nombre of CAPAS[capa])capas[nombre].traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
    // La terraza toma el plano del DEM en todos los vértices, igual que antes.
    // Los pies bajo cero prolongan el zócalo hasta el terreno; suelo superior no se hunde.
    p.en(0,.25,0).siguiendo().geo(g,{color:o.material.color.toArray(),mat:o.userData.mat==='teja'?MAT.TEJA:MAT.LISO})
  })
}
