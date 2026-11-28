/**
 * Arco de triunfo de un solo vano: dos machones unidos por un arco de medio punto, cornisa y ático. Es una
 * silueta de piedra, sin relieves ni esculturas. El pintor está en el centro de la planta, al pie: +x a lo
 * largo del frente (el ancho), +z a través (el fondo, por donde pasa el camino). Medidas en metros.
 */
import { MAT } from './lienzo.js'
import { TONO, arqueria, caja } from './piezas.js'

const ALTO_CORNISA_M = 0.6
const VUELO_CORNISA_M = 0.5
const ALTO_LOSA_M = 0.4
const RETIRO_ATICO_M = 0.25 // el ático va un poco metido respecto del cuerpo, bajo el vuelo de la cornisa

export function arcoDeTriunfo(p, { ancho, fondo, luz, altoArco, altoCornisa, altoAtico, color = TONO.PIEDRA_CLARA }) {
  if (!(luz > 0 && luz < ancho)) throw new Error(`arco de triunfo: la luz (${luz}) no entra en un frente de ${ancho} m`)
  if (!(altoArco < altoCornisa)) throw new Error(`arco de triunfo: la clave del arco (${altoArco}) pasa de la cornisa (${altoCornisa})`)
  const piedra = { color, mat: MAT.SILLAR }
  // el cuerpo: un muro del ancho del frente y del fondo de la planta, calado por el vano
  arqueria(p.en(-ancho / 2, 0, -fondo / 2), { largo: ancho, alto: altoCornisa, arcos: 1, luz, altoArco, espesor: fondo, ...piedra })
  caja(p.en(0, altoCornisa, 0), { ancho: ancho + 2 * VUELO_CORNISA_M, alto: ALTO_CORNISA_M, fondo: fondo + 2 * VUELO_CORNISA_M, flota: true, ...piedra })
  const pieAtico = altoCornisa + ALTO_CORNISA_M
  caja(p.en(0, pieAtico, 0), { ancho: ancho - 2 * RETIRO_ATICO_M, alto: altoAtico - ALTO_CORNISA_M, fondo: fondo - 2 * RETIRO_ATICO_M, flota: true, ...piedra })
  // la losa que cierra el ático (donde iría el grupo escultórico, que no se modela)
  caja(p.en(0, altoCornisa + altoAtico, 0), { ancho, alto: ALTO_LOSA_M, fondo, flota: true, ...piedra })
}
