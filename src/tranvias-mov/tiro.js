/**
 * Dónde van los caballos respecto de su coche: lógica pura. La lanza cuelga del frente del coche y gira ahí, así que en
 * las curvas el tiro apunta a la vía de adelante sin separarse del enganche.
 */
import { ENTRE_CENTROS_M, GANCHO_M, LETREROS } from './modelo/datos-1889.js'

/** A qué velocidad (m/s) ya se anda con el paso completo; por debajo, las patas vuelven de a poco al reposo. */
const PASO_PLENO = 0.7

/** El centro y el rumbo del tiro: `coche`, el centro del coche con su `rumbo`; `via`, el punto de la vía al que va. */
export function poseDelTiro(coche, rumbo, via) {
  const alGancho = ENTRE_CENTROS_M + GANCHO_M
  const gancho = { x: coche.x + Math.cos(rumbo) * alGancho, z: coche.z + Math.sin(rumbo) * alGancho }
  const hacia = Math.atan2(via.z - gancho.z, via.x - gancho.x)
  return { x: gancho.x - Math.cos(hacia) * GANCHO_M, z: gancho.z - Math.sin(hacia) * GANCHO_M, rumbo: hacia }
}

/** 0 parado, 1 andando. */
export function marchaDe(velocidad) {
  const t = Math.min(1, Math.max(0, velocidad / PASO_PLENO))
  return t * t * (3 - 2 * t)
}

/**
 * De qué empresa es el coche de cada línea, según los recorridos que da Morrison: el Tranvía Bolívar iba al este, a la
 * estación del Central; el Tranvía Caracas, a Palo Grande y al Puente de Hierro. De la que sube a La Pastora, al noroeste,
 * no dice la empresa: ese coche va sin letrero.
 */
const EMPRESAS = [[/^caballos-este/, 'BOLIVAR'], [/^caballos-(sur|suroeste)(-|$)/, 'CARACAS']]
export function letreroDe(linea) {
  const clave = EMPRESAS.find(([patron]) => patron.test(linea))?.[1]
  return LETREROS.includes(clave) ? clave : null
}
