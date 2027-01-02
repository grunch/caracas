/**
 * Dónde queda quien sube al tranvía: lógica pura. Un `marco` es la pose del coche en un cuadro: su centro al nivel del
 * riel { x, y, z }, su rumbo y sus tres ejes en el mundo, `f` hacia la marcha, `u` arriba y `s` a la derecha.
 */
import { ASIENTO_M, ESTRIBO_Z_M, LARGO_M, PUESTOS } from './modelo/datos.js'

/** A cuántos metros del costado se alcanza el estribo. */
export const ALCANCE_M = 3
/** De la tabla del asiento a los ojos de un adulto sentado. */
export const OJOS_SENTADO_M = 0.76
const PASO_AL_COSTADO_M = 0.65

export const aMundo = ({ x, y, z, f, u, s }, p) => ({
  x: x + f[0] * p.x + u[0] * p.y + s[0] * p.z,
  y: y + f[1] * p.x + u[1] * p.y + s[1] * p.z,
  z: z + f[2] * p.x + u[2] * p.y + s[2] * p.z,
})

export function aLocal({ x, y, z, f, u, s }, p) {
  const d = [p.x - x, (p.y ?? y) - y, p.z - z]
  const en = (e) => d[0] * e[0] + d[1] * e[1] + d[2] * e[2]
  return { x: en(f), y: en(u), z: en(s) }
}

/** Metros en planta hasta el costado del coche; 0 si el punto está debajo. */
export function distanciaAlCoche(marco, p) {
  const l = aLocal(marco, { x: p.x, z: p.z })
  return Math.hypot(Math.max(0, Math.abs(l.x) - LARGO_M / 2), Math.max(0, Math.abs(l.z) - ESTRIBO_Z_M))
}

const menor = (lista, medida) => lista.reduce((a, _, k) => (medida(lista[k]) < medida(lista[a]) ? k : a), 0)

export function puestoMasCercano(marco, p) {
  const l = aLocal(marco, { x: p.x, z: p.z })
  return menor(PUESTOS, (q) => Math.hypot(q.x - l.x, q.z - l.z))
}

/** El mismo asiento cuando el coche pasa a andar en el otro sentido. */
export const puestoOpuesto = (k) => menor(PUESTOS, (q) => Math.hypot(q.x + PUESTOS[k].x, q.z + PUESTOS[k].z))

export const ojosEn = (marco, k) => aMundo(marco, { x: PUESTOS[k].x, y: ASIENTO_M + OJOS_SENTADO_M, z: PUESTOS[k].z })

/** Dónde se pisa al bajar: junto al estribo, primero por el lado del puesto. `libre(x, z)`: si ahí se puede estar. */
export function puntoDeBajada(marco, k, libre) {
  const puesto = PUESTOS[k]
  for (const lejos of [0, 0.6, 1.2]) {
    for (const lado of [Math.sign(puesto.z), -Math.sign(puesto.z)]) {
      for (const dx of [0, -1, 1, -2.5, 2.5]) {
        const p = aMundo(marco, { x: puesto.x + dx, y: 0, z: lado * (ESTRIBO_Z_M + PASO_AL_COSTADO_M + lejos) })
        if (libre(p.x, p.z)) return { x: p.x, z: p.z }
      }
    }
  }
  return null
}
