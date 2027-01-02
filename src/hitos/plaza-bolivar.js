import {crearPlazaBolivar} from './plaza-bolivar-modelo.js'
import {DETALLE_ZONA, ESTATUA_LEJOS, PUESTO_LEJOS, MAT} from './lienzo.js'

const SUPERFICIES = Object.freeze({
  copa: MAT.COPA_PLAZA, liston: MAT.LISTON, hierro: MAT.HIERRO, bronce: MAT.BRONCE, base: MAT.BASE_PETREA, cristal: MAT.CRISTAL, losa: MAT.LOSA,
  tierra: MAT.TIERRA_PLAZA, lona: MAT.TOLDO, madera: MAT.MADERA, piedra: MAT.PIEDRA, cal: MAT.CAL, cesped: MAT.CESPED,
})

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
    const mat = o.userData.mat === 'teja' ? MAT.TEJA : SUPERFICIES[o.material.userData.superficie] ?? MAT.LISO
    if (mat === MAT.TIERRA_PLAZA || mat === MAT.LOSA) {
      // Coordenadas del estudio, antes de girar la manzana al eje de la ciudad.
      const { position, uv } = g.attributes
      for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i), position.getZ(i))
    }
    // La terraza toma el plano del DEM en todos los vértices, igual que antes.
    // Los pies bajo cero prolongan el zócalo hasta el terreno; suelo superior no se hunde.
    const marca = o.userData.puesto ? PUESTO_LEJOS : o.userData.detalleZona ? DETALLE_ZONA : nombre === 'monumento' ? ESTATUA_LEJOS : 0
    p.en(0,.25,0).siguiendo().geo(g,{color:o.material.color.toArray(),mat: marca + mat})
  })
}
