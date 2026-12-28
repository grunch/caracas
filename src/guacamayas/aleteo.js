/**
 * Cómo se mueve una guacamaya: la pose de cada instante del aletazo y los gestos de la que está posada. Lógica pura;
 * src/guacamayas/postura.js la lleva a los huesos.
 *
 * El ciclo empieza con el ala arriba. Baja abierta, con la mano rezagada y las puntas dobladas hacia arriba por la
 * carga; sube recogida (la muñeca se flexiona) y con el borde de ataque levantado, para no frenarse. La frecuencia es una
 * estimación por la fórmula de Pennycuick para su peso y su envergadura (specs/18-guacamayas.md): no hay una medida publicada.
 */
export const FRECUENCIA_HZ = 4.6
const TAU = 2 * Math.PI
const G = Math.PI / 180
export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/**
 * La pose del vuelo en la `fase` (0…1) del aletazo. `amplitud`: 1 en crucero; `planeo`, 1 = alas quietas; `freno`,
 * 1 = posándose (cuerpo erguido, cola en abanico, patas afuera); `plegado`, 1 = el ala recogida contra el cuerpo.
 * Ángulos en radianes: `hombro` sube el ala; `torsion`, el borde de ataque hacia abajo; `muneca`, la mano hacia arriba;
 * `barrido`, el ala hacia atrás. `carga`: cuánto doblan las plumas; `sube`, metros que sube el cuerpo.
 */
export function poseDeVuelo(fase, { amplitud = 1, planeo = 0, freno = 0, plegado = 0 } = {}) {
  const w = TAU * fase, s = Math.sin(w), c = Math.cos(w)
  const abierta = 1 - plegado
  const bate = (1 - planeo) * abierta * amplitud * (1 + 0.45 * freno)
  const subiendo = Math.max(0, -s), bajando = Math.max(0, s)
  return {
    hombro: G * (abierta * (4 + 3 * planeo) + 31 * c * bate - 64 * plegado),
    barrido: G * (-7 * s * bate),
    torsion: G * (7 * s * bate - 8 * freno * abierta),
    muneca: G * (13 * Math.cos(w - 0.7) * bate - 5 * abierta),
    torsionMano: G * (13 * s * bate - 6 * freno * abierta),
    plegado: plegado + abierta * (0.37 * subiendo ** 1.2 * Math.min(1, bate) + 0.06 * planeo),
    carga: (0.11 * bajando - 0.03 * subiendo) * bate + 0.05 * planeo * abierta,
    sube: -0.011 * s * bate,
    cabeceo: G * 1.5 * c * bate,
    abanico: 0.05 + 0.95 * freno,
    cola: G * (2 * c * bate - 22 * freno),
    patas: freno,
    cabeza: -G * 1.5 * c * bate,
    giro: 0,
  }
}

const sorteo = (k, semilla) => { const x = Math.sin(k * 127.1 + semilla * 311.7) * 43758.5453; return x - Math.floor(x) }
const MIRADA_S = 1.9 // cada cuánto cambia de mira, y en cuánto llega: de un golpe, como los pájaros
const GOLPE_S = 0.17
const ACICALA_S = 8.5 // cada tanto se acicala el pecho o un ala

/** Lo que hace una posada en el instante `t` (s): giro, picado y ladeo de la cabeza, inclinación del cuerpo y cola (radianes). */
export function gestoPosada(t, semilla) {
  const reloj = t / MIRADA_S + sorteo(0, semilla) * 50
  const k = Math.floor(reloj), u = suave(0, GOLPE_S, (reloj - k) * MIRADA_S)
  const mira = (n, eje, cuanto) => (sorteo(n * 3 + eje, semilla) - 0.5) * 2 * cuanto
  const entre = (eje, cuanto) => mira(k - 1, eje, cuanto) * (1 - u) + mira(k, eje, cuanto) * u
  const turno = t / ACICALA_S + sorteo(1, semilla) * 50, n = Math.floor(turno), v = turno - n
  const acicala = sorteo(n, semilla + 9.7) < 0.3 ? suave(0.05, 0.12, v) * suave(0.55, 0.46, v) : 0
  const lado = sorteo(n, semilla + 4.1) < 0.5 ? -1 : 1
  return {
    giro: entre(0, 0.95) * (1 - acicala) + lado * 1.2 * acicala,
    picado: entre(1, 0.16) * (1 - acicala) + (0.85 + 0.06 * Math.sin(t * 17)) * acicala,
    ladeo: entre(2, 0.28),
    inclina: 0.05 * Math.sin(reloj * 0.9) + 0.12 * acicala,
    cola: 0.03 * Math.sin(reloj * 1.7),
  }
}
