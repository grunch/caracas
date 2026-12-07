/**
 * El ancla de una casa (su centroide: a la altura del terreno ahí sube la casa entera) no viaja a la GPU en
 * metros del mundo (2 × float32) sino como lo que hay del vértice a ella, en enteros de 16 bits de
 * PASO_ANCLA_M: ±655 m, que le sobra a cualquier casa, y un centímetro de error como mucho. El shader la arma:
 * position.xz + aAncla × paso (src/material.js). Sin dependencias: lo leen el worker, el material y el detalle
 * colonial (#614, fase 2.2).
 */
import { posicionDeVertice } from './posicion-compacta.js'

export const PASO_ANCLA_M = 0.02

/** El ancla (x, z en metros del mundo) del vértice `k` de un paquete: su posición más el desplazamiento. */
export function anclaDeVertice(paquete, k) {
  const [x, , z] = posicionDeVertice(paquete, k)
  const { aAncla } = paquete.atributos
  return [x + aAncla[k * 2] * PASO_ANCLA_M, z + aAncla[k * 2 + 1] * PASO_ANCLA_M]
}
