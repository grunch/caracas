/**
 * Una bandada en el aire: cada ave sigue la misma ruta en su lugar, casi siempre al lado de su pareja, con un aleteo que
 * nunca va al compás de las demás. Las que despegan se suman a la ruta y las que se van a posar la dejan, por una curva que
 * empalma posición y velocidad; si se quedan sin dónde posarse, vuelven a ella. Lógica pura: el estado de cada ave cambia con
 * `mover`.
 */
import { enRuta, haciaRumbo, mas, rumboDe, tramoLibre, vuelta } from './rutas.js'
import { FRECUENCIA_HZ, poseDeVuelo, suave } from './aleteo.js'

const G = Math.PI / 180
const GRAVEDAD = 9.8
const ALABEO_MAXIMO = 42 * G
const DESPEGA_S = 2.3
const PLIEGA_S = 0.34 // ya parada, recoge las alas
const LLEGA_A = 1.1 // m/s al tocar la percha
const GIRA_MAXIMO = 7 // rad/s al despegar: la que sale hacia atrás se da vuelta en el aire
/** El cuerpo de la malla de vuelo cuando coincide con el de la posada (tools/guacamayas/anatomia.py): sobre las patas, y su cabeceo. */
const CUERPO_POSADO = Object.freeze({ arriba: 0.124, adelante: -0.0165, cabeceo: 52 * G })

/** Los lugares de `cuantas` aves: [adelante, a la izquierda, arriba], en metros, respecto de la primera; de a parejas. `abre`: cuánto se separan. */
export function lugaresDeBandada(cuantas, azar, abre = 1) {
  const pares = Array.from({ length: Math.ceil(cuantas / 2) }, (_, k) => [
    -k * (2.4 + 1.6 * azar()), (k % 2 ? 1 : -1) * k * (1.5 + 0.9 * azar()), k * (azar() - 0.5) * 1.3,
  ])
  return Array.from({ length: cuantas }, (_, i) => (i % 2 === 0 ? pares[i >> 1]
    : mas(pares[i >> 1], [-0.55 - 0.5 * azar(), 1.2 + 0.25 * azar(), (azar() - 0.5) * 0.6]))).map((l) => l.map((v) => v * abre))
}

/** Un ave que va a volar: `escala` es la de su especie (las chicas aletean más rápido). */
export const aveDe = ({ id, especie, azar, lugar, escala }) => ({
  id, especie, azar, lugar, hz: FRECUENCIA_HZ * (0.93 + 0.14 * azar) * (escala < 0.8 ? 1.42 : 1), fase: azar, alabeo: 0, cabeceo: 0, rumbo: null, sale: null, llega: null, tamano: 1,
})

/** Dónde va en la bandada el ave `a` en el instante `t`: { p, v, curva }. */
export function enFormacion(b, a, t) {
  const { p, d, curva } = enRuta(b.ruta, b.velocidad * (t - b.t0) + a.lugar[0])
  const l = Math.hypot(d[0], d[2]) || 1, izquierda = [d[2] / l, 0, -d[0] / l]
  // nadie vuela clavado en su puesto: se acercan y se separan un poco
  const vaiven = [0.32 * Math.sin(t * 0.83 + a.azar * 40), 0.24 * Math.sin(t * 1.07 + a.azar * 70)]
  return { p: mas(mas(p, izquierda, a.lugar[1] + vaiven[0]), [0, 1, 0], a.lugar[2] + vaiven[1]), v: d.map((x) => x * b.velocidad), curva }
}

/** Dónde está el cuerpo de un ave posada en `agarre`, para empezar o terminar ahí el vuelo. */
export function cuerpoPosado({ agarre, rumbo, inclina, escala }) {
  const { arriba, adelante, cabeceo } = CUERPO_POSADO, c = Math.cos(inclina), s = Math.sin(inclina)
  return { p: mas(mas(agarre, [0, 1, 0], (arriba * c - adelante * s) * escala), haciaRumbo(rumbo), (arriba * s + adelante * c) * escala), cabeceo: cabeceo - inclina }
}

/** Hace que el ave despegue en `t0` de donde está posada, mirando a `rumbo`, y salga `hacia` donde haya aire a sumarse a su lugar en la bandada. */
export function despegar(b, a, { t0, percha, rumbo, hacia = rumbo, posado }) {
  const salto = hacia === rumbo ? [2.6, 1.9] : [1.7, 2.3]
  sumarse(b, a, { t0, percha, p0: posado.p, v0: mas([0, salto[1], 0], haciaRumbo(hacia), salto[0]), desde: { freno: 0.55, plegado: 1, patas: 1, copa: 1 } })
  Object.assign(a, { rumbo, cabeceo: posado.cabeceo, fase: 0 })
}

/** Desde `p0`, a la velocidad `v0`, a su lugar en la bandada; `desde`: cuánto frena, pliega las alas y saca las patas al empezar. */
function sumarse(b, a, { t0, percha, p0, v0, desde }) {
  const fin = enFormacion(b, a, t0 + DESPEGA_S)
  a.sale = { t0, T: DESPEGA_S, percha, desde, tramo: tramoLibre({ p0, v0, p1: fin.p, v1: fin.v, T: DESPEGA_S }) }
}

/** La que venía a posarse, en `t` ya no tiene dónde: sigue con la bandada desde donde esté, aunque acabe de tocar la percha. */
export function seguirDeLargo(b, a, t) {
  const { percha, t0 } = a.llega, { p, v, ...desde } = momento(b, a, t)
  a.llega = null
  if (t >= t0) sumarse(b, a, { t0: t, percha, p0: p, v0: v ?? [0, 2.3, 0], desde })
}

/** Hace que el ave deje la bandada en `t0` y se pose en `agarre`: `posado`, cómo queda su cuerpo (cuerpoPosado); `rumbo`, hacia dónde mira. */
export function posar(b, a, { t0, percha, rumbo, agarre, posado, puesto }) {
  const desde = enFormacion(b, a, t0)
  const lejos = Math.hypot(...posado.p.map((v, e) => v - desde.p[e])), T = (2 * lejos) / (b.velocidad + LLEGA_A)
  a.llega = { t0, T, percha, rumbo, agarre, posado, puesto, tramo: tramoLibre({ p0: desde.p, v0: desde.v, p1: posado.p, v1: mas([0, -0.25, 0], haciaRumbo(rumbo), LLEGA_A), T }) }
}

/** En qué anda en el instante `t`: dónde está, a qué velocidad va y cuánto frena, pliega las alas o saca las patas. */
function momento(b, a, t) {
  const { sale, llega } = a
  if (llega && t >= llega.t0) {
    const u = (t - llega.t0) / llega.T
    if (u >= 1) return { p: llega.posado.p, v: null, freno: 1 - suave(0, PLIEGA_S, t - llega.t0 - llega.T), plegado: suave(0, PLIEGA_S, t - llega.t0 - llega.T), patas: 1, copa: 1 }
    return { ...llega.tramo(t - llega.t0), freno: suave(0.3, 0.8, u), plegado: 0, patas: suave(0.45, 0.8, u), copa: suave(0.4, 1, u) }
  }
  if (sale && t < sale.t0 + sale.T) {
    const s = t - sale.t0, { freno, plegado, patas, copa } = sale.desde
    return { ...sale.tramo(s), freno: freno * (1 - suave(0.3, 1.2, s)), plegado: plegado * (1 - suave(0, 0.2, s)), patas: patas * (1 - suave(0.15, 0.7, s)), copa: copa * (1 - suave(0, 1.6, s)) }
  }
  return { ...enFormacion(b, a, t), freno: 0, plegado: 0, patas: 0, copa: 0 }
}

const acotar = (v, tope) => Math.max(-tope, Math.min(tope, v))

/** Cuánto planea: de tanto en tanto, un respiro de medio segundo; más, si va bajando. */
function planeoDe(a, t, v) {
  const turno = t * 0.27 + a.azar * 9, k = Math.floor(turno), u = turno - k
  const sorteo = Math.abs(Math.sin(k * 91.7 + a.azar * 57)), cuanto = v[1] < -1 ? 0.55 : 0.3
  return sorteo < cuanto ? suave(0, 0.05, u) * suave(0.24, 0.17, u) : 0
}

/** Mueve el ave al instante `t` (pasaron `dt` segundos). Devuelve lo que se dibuja: { p, rumbo, cabeceo, alabeo, pose }. */
export function mover(b, a, t, dt) {
  const m = momento(b, a, t), llego = m.v === null
  const rapidez = llego ? 0 : Math.hypot(m.v[0], m.v[2])
  const quiere = llego ? a.llega.rumbo : rapidez > 0.4 ? rumboDe(m.v) : a.rumbo
  const rumbo = a.sale && t < a.sale.t0 + DESPEGA_S ? a.rumbo + acotar(vuelta(quiere - a.rumbo), GIRA_MAXIMO * dt) : quiere
  const gira = a.rumbo === null || dt <= 0 ? 0 : vuelta(rumbo - a.rumbo) / dt
  const inclinada = acotar(-Math.atan((gira * rapidez) / GRAVEDAD), ALABEO_MAXIMO) * (1 - m.freno)
  const trepa = llego ? 0 : Math.atan2(m.v[1], Math.max(rapidez, 1))
  const erguida = a.llega && t >= a.llega.t0 ? a.llega.posado.cabeceo : 0
  const enCrucero = trepa * 0.75 + 4 * G, frenando = Math.max(erguida, 38 * G)
  const cabeceo = llego ? erguida : enCrucero + (frenando - enCrucero) * m.freno
  const sigue = (de, a_, ritmo) => de + (a_ - de) * (1 - Math.exp(-dt * ritmo))
  const planeo = m.freno > 0.02 || m.plegado > 0 || (a.sale && t < a.sale.t0 + 4) ? 0 : planeoDe(a, t, m.v)
  Object.assign(a, { rumbo, alabeo: sigue(a.alabeo, inclinada, 5), cabeceo: sigue(a.cabeceo, cabeceo, 9), fase: a.fase + dt * a.hz * a.tamano ** -0.35 * (1 - 0.85 * planeo) * (1 + 0.18 * m.freno) })
  const pose = poseDeVuelo(a.fase, { planeo, freno: m.freno, plegado: m.plegado, amplitud: 0.88 + 0.12 * Math.sin(t * 0.9 + a.azar * 30) + (a.sale ? 0.3 * suave(0, 0.2, t - a.sale.t0) * (1 - suave(0, 2, t - a.sale.t0)) : 0) })
  const enPercha = m.copa > 0 ? (a.llega && t >= a.llega.t0 ? a.llega : a.sale).percha : null
  return {
    p: mas(m.p, [0, pose.sube * a.tamano, 0]), rumbo, cabeceo: a.cabeceo + pose.cabeceo, alabeo: a.alabeo,
    pose: { ...pose, patas: m.patas, giro: 0.22 * Math.sin(t * 0.7 + a.azar * 50), cabeza: pose.cabeza - 0.6 * Math.max(0, a.cabeceo),
      semillaCopa: enPercha?.semillaCopa ?? 0, altoCopa: (enPercha?.altoCopa ?? 0) * m.copa },
  }
}

/** Si la que llegaba ya está parada y con las alas recogidas. */
export const yaSePoso = (a, t) => a.llega !== null && t >= a.llega.t0 + a.llega.T + PLIEGA_S
