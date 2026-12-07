/**
 * El ancla de una casa (su centroide: a la altura del terreno ahí sube la casa entera) no viaja a la GPU en
 * metros del mundo (2 × float32) sino como lo que hay del vértice a ella, en enteros de 16 bits de
 * PASO_ANCLA_M: ±655 m, que le sobra a cualquier casa (la más larga de los datos tiene el ancla a 156 m), y un
 * centímetro de error como mucho. El shader la arma: position.xz + aAncla × paso (src/material.js). Sin
 * dependencias: lo leen el worker, el material y el detalle colonial (#614, fase 2.2).
 *
 * El paso del ancla sigue al de la posición de su baldosa (`pasoDeAncla`): si una casa enorme, o un dato roto,
 * no cabe en ±655 m, la baldosa dobla el paso de la posición hasta que quepa (src/ciudad.js) en vez de fallar, y
 * con él el del ancla. El shader lee ese paso de la escala de la matriz de la malla. En una baldosa común el
 * factor es exactamente 1: nada cambia.
 */
import { posicionDeVertice, PASO_POSICION_M } from './posicion-compacta.js'

export const PASO_ANCLA_M = 0.02

/** El paso del ancla (metros) en una baldosa cuya posición va en pasos de `paso`: PASO_ANCLA_M con el paso común. */
export const pasoDeAncla = (paso = PASO_POSICION_M) => PASO_ANCLA_M * (paso / PASO_POSICION_M)

/** El ancla (x, z en metros del mundo) del vértice `k` de un paquete: su posición más el desplazamiento. */
export function anclaDeVertice(paquete, k) {
  const [x, , z] = posicionDeVertice(paquete, k)
  const { aAncla } = paquete.atributos
  const p = pasoDeAncla(paquete.paso) // un paquete sin paso (ya en metros) usa el común
  return [x + aAncla[k * 2] * p, z + aAncla[k * 2 + 1] * p]
}
