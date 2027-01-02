/**
 * Parar el tranvía donde alguien lo espera: lógica pura. Mientras nadie lo llama, el coche sigue el horario de
 * movimiento.js con la hora común. Cuando lo llaman pasa a tener su propio reloj: `tau`, la hora de su plan, y `ritmo`,
 * cuánto avanza por segundo. Frenar es bajar el ritmo; así el recorrido sigue siendo el del plan.
 */
import { estadoEn } from './movimiento.js'
import { METRO } from '../hitos/datos/marco.js'

export const PARADA = Object.freeze({
  esperaS: 20, // cuánto aguarda
  tomadoS: 2, // y cuánto después de que alguien sube
  desdeM: 70, // desde dónde viene si estaba lejos
  cercaM: 160, // hasta dónde se lo espera sin moverlo
  frenado: 0.7, // m/s²
  arranque: 0.2, // ritmo por segundo
  borde: 50, // m del final de la vía donde no para: ahí el coche se desvanece
  apareceS: 1.5,
  mismaM: 15, // a cuánto de donde se lo llamó todavía viene por uno
})
const TOPE_DT = 1
const LLEGO_M = 0.06

/** El lugar de la vía más cercano a un punto del plano: { s, dist, x, y }, en metros y píxeles. */
export function puntoDeLaRuta({ abscisas, ruta: { puntos } }, { x, y }) {
  let mejor = null
  for (let i = 1; i < puntos.length; i++) {
    const [[ax, ay], [bx, by]] = [puntos[i - 1], puntos[i]]
    const [dx, dy] = [bx - ax, by - ay]
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    const [px, py] = [ax + t * dx, ay + t * dy]
    const dist = Math.hypot(x - px, y - py) * METRO
    if (!mejor || dist < mejor.dist) mejor = { s: abscisas[i - 1] + t * (abscisas[i] - abscisas[i - 1]), dist, x: px, y: py }
  }
  return mejor
}

/** La hora del plan en que el coche pasa por `s` yendo en ese sentido. */
export function tiempoEn(plan, s, sentido) {
  const f = plan.fases.find((x) => x.fase === (sentido > 0 ? 'ida' : 'vuelta'))
  let [a, b] = [f.t0, f.t1]
  for (let k = 0; k < 40; k++) {
    const m = (a + b) / 2
    if ((estadoEn(plan, m).vehiculos[0].s - s) * sentido < 0) a = m
    else b = m
  }
  return (a + b) / 2
}

const falta = (e, { s, sentido }) => (s - e.vehiculos[0].s) * sentido

/** El reloj con la orden de parar en `s`, en el sentido en que viene. */
export const parada = (plan, reloj, s) => ({
  ...reloj, parada: { s, sentido: estadoEn(plan, reloj.tau).sentido, detenido: false, espera: PARADA.esperaS },
})

/** Deja el coche viniendo hacia `s`. Si estaba lejos o ya había pasado, lo trae a desdeM y lo hace aparecer. */
export function arrimar(plan, reloj, s) {
  const e = estadoEn(plan, reloj.tau)
  const d = falta(e, { s, sentido: e.sentido })
  if (d > 0 && d <= PARADA.cercaM) return reloj
  const sentido = s >= PARADA.desdeM || s > plan.largoM - s ? 1 : -1
  const desde = Math.min(plan.largoM, Math.max(0, s - sentido * PARADA.desdeM))
  return { ...reloj, tau: tiempoEn(plan, desde, sentido), ritmo: 1, aparece: 0 }
}

/** Un cuadro del reloj propio del coche. */
export function avanzarReloj(plan, reloj, segundos) {
  const dt = Math.min(TOPE_DT, Math.max(0, segundos))
  const aparece = Math.min(1, (reloj.aparece ?? 1) + dt / PARADA.apareceS)
  const p = reloj.parada
  if (p?.detenido) {
    const espera = p.espera - dt
    return { ...reloj, aparece, ritmo: 0, parada: espera > 0 ? { ...p, espera } : null }
  }
  const sube = Math.min(1, reloj.ritmo + dt * PARADA.arranque)
  if (!p) return { ...reloj, aparece, ritmo: sube, tau: reloj.tau + sube * dt, parada: null }
  const e = estadoEn(plan, reloj.tau)
  const d = falta(e, p)
  if (e.sentido !== p.sentido || d < -1) return { ...reloj, aparece, ritmo: sube, tau: reloj.tau + sube * dt, parada: null }
  if (d <= LLEGO_M) return { ...reloj, aparece, ritmo: 0, parada: { ...p, detenido: true } }
  // la velocidad con la que todavía frena a tiempo, y nunca más de lo que falta en este cuadro
  const tope = Math.min(Math.sqrt(2 * PARADA.frenado * d) + 0.05, d / (dt || 1))
  const ritmo = Math.min(sube, e.velocidad > 0 ? tope / e.velocidad : 1)
  return { ...reloj, aparece, ritmo, tau: reloj.tau + ritmo * dt }
}
