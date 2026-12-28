/**
 * El esqueleto de la guacamaya: de una pose (src/guacamayas/aleteo.js) a la matriz de cada hueso en el mundo, lista
 * para la textura que lee el vértice (src/guacamayas/material.js). Sin three.js.
 *
 * Una fila de la textura es un ave: tres texeles por hueso (las filas de una matriz de 3 × 4) y uno más de parámetros:
 * [cuánto doblan las plumas, semilla de la copa donde se posó, lo que esa copa puede subir (m), 0].
 *
 * El ala se pliega en su plano: cada hueso va de su rumbo abierto (RUMBOS) al que tiene con el ala recogida. Se calcula
 * la izquierda; la derecha es su espejo.
 */
import { HUESOS, PADRES, PIVOTES, RUMBOS, PIVOTES_POSADA } from './esqueleto-datos.js'

const N = HUESOS.length
export const TEXELES_POR_FILA = N * 3 + 1
export const FLOTANTES_POR_FILA = TEXELES_POR_FILA * 4
export const PARAMETROS = N * 12 // dónde empieza el texel de parámetros, en flotantes
const G = Math.PI / 180
const { cuerpo: CUERPO, cabeza: CABEZA, cola: COLA, pata_i: PATA, timonera_i1: TIMONERA, humero_i: HUMERO, antebrazo_i: ANTEBRAZO, mano_i: MANO, t3_i: ULTIMA }
  = Object.fromEntries(HUESOS.map((n, i) => [n, i]))

// hacia dónde apunta cada parte con el ala recogida (grados hacia la cola) y cuánto se abre cada timonera al frenar
const RECOGIDA = HUESOS.map((n) => ({ h: 78, a: -72, m: 84, p: 86, s: 89, t: 91 })[n[0]] ?? 0)
const ABANICO = [2.6, 8.3, 14.9, 22.4, 30.6, 39.6].map((g) => g * G)
const PATA_AFUERA = -115 * G
// La mano gira sobre su eje al batir, y a sus plumas les toca de a poco, de la primera a la octava: así el borde del ala no
// hace un escalón en la muñeca. Lo que cada una gira de menos que la mano, de la que cuelga:
const LES_TOCA = [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.92, 1, 1, 1]
const TORCIDA = HUESOS.map((n) => (/^p\d/.test(n) ? LES_TOCA[parseInt(n.slice(1), 10) - 1] - 1 : 0))
// el hueso izquierdo de cada hueso derecho (−1: es del medio o de la izquierda)
const IZQUIERDO = HUESOS.map((n) => (n.endsWith('_d') ? HUESOS.indexOf(`${n.slice(0, -2)}_i`) : n.startsWith('timonera_d') ? HUESOS.indexOf(n.replace('_d', '_i')) : -1))

const local = new Float64Array((N + 1) * 12) // cada hueso en el marco del ave; al final, la identidad
for (const k of [0, 5, 10]) local[N * 12 + k] = 1

/** local[b] = local[padre] · T(p) · Rz · Rx · Ry · T(−p): gira el hueso `b` alrededor de `p`. */
function girar(b, padre, [px, py, pz], rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz)
  const r00 = cz * cy - sz * sx * sy, r01 = -sz * cx, r02 = cz * sy + sz * sx * cy
  const r10 = sz * cy + cz * sx * sy, r11 = cz * cx, r12 = sz * sy - cz * sx * cy
  const r20 = -cx * sy, r21 = sx, r22 = cx * cy
  const tx = px - r00 * px - r01 * py - r02 * pz, ty = py - r10 * px - r11 * py - r12 * pz, tz = pz - r20 * px - r21 * py - r22 * pz
  const d = b * 12, a = (padre < 0 ? N : padre) * 12
  for (let e = 0; e < 12; e += 4) {
    const m0 = local[a + e], m1 = local[a + e + 1], m2 = local[a + e + 2]
    local[d + e] = m0 * r00 + m1 * r10 + m2 * r20
    local[d + e + 1] = m0 * r01 + m1 * r11 + m2 * r21
    local[d + e + 2] = m0 * r02 + m1 * r12 + m2 * r22
    local[d + e + 3] = m0 * tx + m1 * ty + m2 * tz + local[a + e + 3]
  }
}

/** El hueso derecho: el izquierdo reflejado (x → −x). */
function reflejar(b) {
  const i = IZQUIERDO[b] * 12, d = b * 12
  for (let k = 0; k < 12; k++) local[d + k] = local[i + k]
  for (const k of [1, 2, 3, 4, 8]) local[d + k] = -local[d + k]
}

/** Los huesos 0…`cuantos` − 1 al mundo: destino[fila] = marco · local. */
function alMundo(destino, fila, marco, cuantos) {
  let d = fila * FLOTANTES_POR_FILA
  for (let m = 0; m < cuantos * 12; m += 12) {
    for (let e = 0; e < 12; e += 4) {
      const a = marco[e], b = marco[e + 1], c = marco[e + 2]
      destino[d++] = a * local[m] + b * local[m + 4] + c * local[m + 8]
      destino[d++] = a * local[m + 1] + b * local[m + 5] + c * local[m + 9]
      destino[d++] = a * local[m + 2] + b * local[m + 6] + c * local[m + 10]
      destino[d++] = a * local[m + 3] + b * local[m + 7] + c * local[m + 11] + marco[e + 3]
    }
  }
}

function escribirParametros(destino, fila, { carga = 0, semillaCopa = 0, altoCopa = 0 }) {
  destino.set([carga, semillaCopa, altoCopa, 0], fila * FLOTANTES_POR_FILA + PARAMETROS)
}

/** Las 69 matrices de un ave en vuelo, con su `marco` (marcoDe) y su `pose` (poseDeVuelo). */
export function escribirVuelo(destino, fila, marco, pose) {
  const { plegado, hombro, torsion, muneca, torsionMano, barrido = 0 } = pose
  const corre = (b) => plegado * (RECOGIDA[b] - RUMBOS[b]) * G // cuánto giró en el plano del ala desde que estaba abierta
  girar(CUERPO, -1, PIVOTES[CUERPO], 0, 0, 0)
  girar(CABEZA, CUERPO, PIVOTES[CABEZA], pose.cabeza, pose.giro, 0)
  girar(COLA, CUERPO, PIVOTES[COLA], pose.cola, 0, 0)
  girar(PATA, CUERPO, PIVOTES[PATA], pose.patas * PATA_AFUERA, 0, 0)
  for (let k = 0; k < 6; k++) girar(TIMONERA + k, COLA, PIVOTES[TIMONERA + k], 0, -pose.abanico * ABANICO[k], 0)
  girar(HUMERO, CUERPO, PIVOTES[HUMERO], torsion, corre(HUMERO) + barrido, hombro)
  girar(ANTEBRAZO, HUMERO, PIVOTES[ANTEBRAZO], 0, corre(ANTEBRAZO) - corre(HUMERO), muneca * 0.25)
  girar(MANO, ANTEBRAZO, PIVOTES[MANO], torsionMano, corre(MANO) - corre(ANTEBRAZO), muneca)
  for (let b = MANO + 1; b <= ULTIMA; b++) girar(b, PADRES[b], PIVOTES[b], torsionMano * TORCIDA[b], corre(b) - corre(PADRES[b]), 0)
  for (let b = 0; b < N; b++) if (IZQUIERDO[b] >= 0) reflejar(b)
  alMundo(destino, fila, marco, N)
  escribirParametros(destino, fila, pose)
}

/** Los cinco huesos de un ave posada: el cuerpo se inclina sobre las patas, que no se mueven, y la cabeza queda a nivel. */
export function escribirPosada(destino, fila, marco, pose) {
  const { inclina, giro, picado, ladeo, cola } = pose
  girar(CUERPO, -1, [0, 0, 0], inclina, 0, 0)
  girar(CABEZA, CUERPO, PIVOTES_POSADA.cabeza, picado - inclina, giro, ladeo)
  girar(COLA, CUERPO, PIVOTES_POSADA.cola, cola, 0, 0)
  girar(PATA, -1, [0, 0, 0], 0, 0, 0)
  reflejar(PATA + 1)
  alMundo(destino, fila, marco, 5)
  escribirParametros(destino, fila, pose)
}

/**
 * Dónde está y hacia dónde mira: la matriz 3 × 4 (por filas) del marco del ave al mundo. `rumbo`: 0 = hacia +z, y crece al
 * doblar a su izquierda; `cabeceo` levanta el pico; `alabeo` levanta el ala izquierda; `escala`, su tamaño.
 */
export function marcoDe({ p: [x, y, z], rumbo = 0, cabeceo = 0, alabeo = 0, escala = 1 }) {
  const sr = Math.sin(rumbo), cr = Math.cos(rumbo), sc = Math.sin(cabeceo), cc = Math.cos(cabeceo), sa = Math.sin(alabeo), ca = Math.cos(alabeo)
  const f = [sr * cc, sc, cr * cc], u = [-sr * sc, cc, -cr * sc], l = [cr, 0, -sr]
  const eje = (e) => [(l[e] * ca + u[e] * sa) * escala, (u[e] * ca - l[e] * sa) * escala, f[e] * escala]
  return [...eje(0), x, ...eje(1), y, ...eje(2), z]
}
