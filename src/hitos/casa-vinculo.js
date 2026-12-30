/**
 * La fachada de la Casa del Vínculo (#1055): zócalo, pilastras, vanos con su moldura, cornisa, balaustrada y toldos a lo
 * largo de los tres frentes, como en la foto de Müller (ca. 1910). Las medidas, en metros, son estimadas sobre las fotos
 * (src/hitos/datos/casa-vinculo.js, `verificar`). De lejos quedan los muros, la cornisa, un pretil liso y el tejado.
 */
import { bulto, deTriangulos, tejado, TONO } from './piezas.js'
import { bloque, vano } from './frentes-sedes.js'
import { prismas } from './prisma.js'
import { MAT } from './lienzo.js'

const ALTO = Object.freeze({ impostas: 2.72, friso: 4.12, cornisa: 4.75, muro: 5.2, baranda: 5.38, pasamano: 6.14, remate: 6.3 })
const VUELO = 0.5
const PASO_BALAUSTRE = 0.36
const PORTADA = Object.freeze({ ancho: 2.35, arranque: 2.95, flecha: 0.42 })
const TOLDO = Object.freeze({ alto: 2.98, bajo: 2.05, vuelo: 1.3, faldon: 0.28, ondas: 6 })
const MODULOS = Object.freeze([['norte', 1], ['esquina', 1], ['oeste', 7]])
const MOLDURA = TONO.CAL

const cuadro = (a, b, c, d) => [[a, b, c], [a, c, d]]

/** Hacia afuera de cada tramo del frente: con el recorrido de norte a sur, a la derecha queda la casa. */
const afuera = ([a0, b0], [a1, b1]) => { const l = Math.hypot(a1 - a0, b1 - b0); return [(b1 - b0) / l, -(a1 - a0) / l].map((n) => -n) }

/** El frente corrido `d` metros hacia afuera, con las esquinas a inglete. */
export function correrFrente(frente, d) {
  const normales = frente.slice(1).map((v, i) => afuera(frente[i], v))
  return frente.map(([a, b], i) => {
    const [n0, n1] = [normales[Math.max(0, i - 1)], normales[Math.min(normales.length - 1, i)]]
    const k = d / (1 + n0[0] * n1[0] + n0[1] * n1[1])
    return [a + (n0[0] + n1[0]) * k, b + (n0[1] + n1[1]) * k]
  })
}

/** Una faja corrida a lo largo del frente, entre dos alturas y dos distancias a la pared: cornisa, friso, pasamano. */
function faja(p, frente, { y0, y1, d0 = 0, d1, color = MOLDURA }) {
  const [dentro, fuera] = [correrFrente(frente, d0), correrFrente(frente, d1)]
  const tris = []
  const en = (v, y) => [v[0], y, v[1]]
  for (let i = 0; i < frente.length - 1; i++) {
    const [p0, p1, q0, q1] = [dentro[i], dentro[i + 1], fuera[i], fuera[i + 1]]
    tris.push(...cuadro(en(q0, y0), en(q1, y0), en(q1, y1), en(q0, y1)))
    tris.push(...cuadro(en(p0, y1), en(q0, y1), en(q1, y1), en(p1, y1)))
    tris.push(...cuadro(en(p0, y0), en(p1, y0), en(q1, y0), en(q0, y0)))
    if (d0 !== 0) tris.push(...cuadro(en(p1, y0), en(p0, y0), en(p0, y1), en(p1, y1)))
  }
  const [a, b] = [[dentro[0], fuera[0]], [fuera.at(-1), dentro.at(-1)]]
  for (const [u, v] of [a, b]) tris.push(...cuadro(en(u, y0), en(v, y0), en(v, y1), en(u, y1)))
  p.geo(deTriangulos(tris), { color, flota: true })
}

/** Los puntos de un arco rebajado de `ancho` y `flecha`, de izquierda a derecha, con `mas` metros de radio de más. */
function arcoRebajado({ ancho, arranque, flecha }, mas = 0, n = 8) {
  const r = (ancho * ancho / 4 + flecha * flecha) / (2 * flecha)
  const medio = Math.asin(ancho / 2 / r)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -medio + (2 * medio * i) / n
    return [Math.sin(t) * (r + mas), arranque + flecha - r + Math.cos(t) * (r + mas)]
  })
}

/** La portada de la esquina: vano de arco rebajado, arquivolta, clave hasta el friso y la rocalla con su mascarón. */
function portada(q) {
  const luz = arcoRebajado(PORTADA)
  const [x0, x1] = [luz[0][0], luz.at(-1)[0]]
  const z = 0.05
  const hueco = [[x1, 0, z], ...[...luz].reverse().map(([x, y]) => [x, y, z])]
  q.geo(deTriangulos(hueco.slice(1).map((v, i) => [[x0, 0, z], hueco[i], v])), { color: TONO.VANO, flota: true })
  const [bajo, alto, zf] = [luz, arcoRebajado(PORTADA, 0.3), 0.16]
  const arquivolta = bajo.slice(1).flatMap((v, i) => [
    ...cuadro([...bajo[i], zf], [...v, zf], [...alto[i + 1], zf], [...alto[i], zf]),
    ...cuadro([...bajo[i], 0], [...v, 0], [...v, zf], [...bajo[i], zf]),
    ...cuadro([...alto[i], zf], [...alto[i + 1], zf], [...alto[i + 1], 0], [...alto[i], 0]),
  ])
  q.geo(deTriangulos(arquivolta), { color: MOLDURA, flota: true })
  const clave = PORTADA.arranque + PORTADA.flecha
  bloque(q, 0, clave + 0.62, 0.12, 0.42, ALTO.cornisa - clave - 0.62, 0.26, MOLDURA)
  bulto(q, [0, clave + 0.42, 0.14], [0.24, 0.3, 0.16], { color: MOLDURA, lados: 6 })
  for (const s of [-1, 1]) {
    bulto(q, [s * 0.52, clave + 0.34, 0.08], [0.36, 0.2, 0.1], { color: MOLDURA, lados: 6 })
    bulto(q, [s * 0.98, clave + 0.12, 0.08], [0.3, 0.13, 0.09], { color: MOLDURA, lados: 6 })
  }
}

/** Una puerta de local con su guardapolvo curvo encima (el adorno que asoma sobre cada toldo). */
function puerta(q, ancho) {
  const alto = 2.95
  vano(q, 0, 0, ancho, alto)
  bloque(q, 0, alto + 0.06, 0.08, ancho * 0.72, 0.1, 0.2, MOLDURA)
  vano(q, 0, alto + 0.16, ancho * 0.5, 0.06, true, MOLDURA, 0.12)
  for (const s of [-1, 1]) bloque(q, s * (ancho / 2 + 0.09), 0, 0.05, 0.18, alto, 0.12, MOLDURA)
}

/** El toldo de lona: un paño inclinado, los costados abiertos y el faldón ondeado. */
function toldo(q, ancho) {
  const { alto, bajo, vuelo, faldon, ondas } = TOLDO
  const [w, z0] = [ancho / 2, 0.17]
  const tris = cuadro([-w, alto, z0], [-w, bajo, vuelo], [w, bajo, vuelo], [w, alto, z0])
  for (let i = 0; i < ondas; i++) {
    const [a, b] = [-w + (ancho * i) / ondas, -w + (ancho * (i + 1)) / ondas]
    tris.push(...cuadro([a, bajo - faldon * 0.65, vuelo], [b, bajo - faldon * 0.65, vuelo], [b, bajo, vuelo], [a, bajo, vuelo]),
      [[a, bajo - faldon * 0.65, vuelo], [(a + b) / 2, bajo - faldon, vuelo], [b, bajo - faldon * 0.65, vuelo]])
  }
  q.geo(deTriangulos(tris), { color: TONO.LONA, mat: MAT.LONA, flota: true })
  for (const s of [-1, 1]) q.geo(deTriangulos(cuadro([s * w, bajo, 0.05], [s * w, bajo, vuelo], [s * w, bajo - 0.05, vuelo], [s * w, bajo - 0.05, 0.05])), { color: TONO.HIERRO, flota: true })
}

/** Los balaustres de un paño, entre sus dos pilares: prismas de cuatro caras, sin tapas (los tapa el pasamano). */
function balaustres(q, largo) {
  const n = Math.max(1, Math.round(largo / PASO_BALAUSTRE))
  const [r, y0, y1, ym] = [0.075, ALTO.baranda, ALTO.pasamano, (ALTO.baranda + ALTO.pasamano) / 2]
  const tris = []
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * largo
    // la panza: más ancho en el medio que en las puntas, de frente y de espaldas
    for (const z of [r - 0.18, -r - 0.18]) {
      tris.push(...cuadro([x - r * 0.6, y0, z], [x + r * 0.6, y0, z], [x + r, ym, z], [x - r, ym, z]))
      tris.push(...cuadro([x - r, ym, z], [x + r, ym, z], [x + r * 0.6, y1, z], [x - r * 0.6, y1, z]))
    }
  }
  q.geo(deTriangulos(tris), { color: MOLDURA, flota: true })
}

/** Un frente (norte, esquina u oeste) partido en módulos iguales: pilastras, impostas, vanos, toldos y balaustrada. */
function vestirFrente(p, [desde, hasta], lado, modulos, { toldos, letrero }) {
  const [da, db] = [hasta[0] - desde[0], hasta[1] - desde[1]]
  const largo = Math.hypot(da, db)
  const paso = largo / modulos
  const [na, nb] = afuera(desde, hasta)
  const q = p.mirando((desde[0] + hasta[0]) / 2, 0, (desde[1] + hasta[1]) / 2, na, nb)
  // +x corre con el recorrido: en el frente oeste, el módulo 0 es el de al lado de la esquina
  const x = (i) => i * paso - largo / 2
  for (let i = 0; i <= modulos; i++) {
    const borde = i === 0 ? 0.24 : i === modulos ? -0.24 : 0
    bloque(q, x(i) + borde, 0, 0.06, 0.48, ALTO.friso, 0.16, MOLDURA)
    bloque(q, x(i) + borde, ALTO.muro, -0.18, 0.44, ALTO.remate - ALTO.muro, 0.36, MOLDURA)
  }
  for (let i = 0; i < modulos; i++) {
    const m = q.en(x(i + 0.5), 0, 0)
    const ancho = lado === 'esquina' ? PORTADA.ancho : lado === 'norte' ? 1.45 : 2.2
    if (lado === 'esquina') portada(m)
    else puerta(m, ancho)
    const libre = (paso - 0.48 - ancho) / 2 - 0.2
    if (libre > 0.15) for (const s of [-1, 1]) bloque(m, s * (ancho / 2 + 0.2 + libre / 2), ALTO.impostas, 0.05, libre, 0.16, 0.14, MOLDURA)
    if (lado === 'oeste' ? toldos.oeste.includes(i) : toldos[lado]) toldo(m, ancho + 0.55)
    balaustres(m, paso - 0.44)
    if (letrero && lado === 'esquina') bloque(m, 0, ALTO.muro + 0.02, 0.06, paso * 0.8, 1.08, 0.05, TONO.LONA)
  }
}

/**
 * `cuerpos`: las plantas convexas; `frente`: el recorrido de la calle, de la casa vecina del norte al lindero del sur;
 * `techos`: [{ ancho, cumbrera: [desde, hasta] }]; `muro`: su color; `toldos`: { norte, esquina, oeste: [módulos] }. Metros del marco.
 */
export function casaVinculo(p, { cuerpos, frente, techos, muro, toldos, letrero = false }) {
  prismas(p, { poligonos: cuerpos, alto: ALTO.muro, color: muro })
  for (const { ancho, cumbrera: [[a0, b0], [a1, b1]] } of techos) {
    tejado(p.en((a0 + a1) / 2, ALTO.muro, (b0 + b1) / 2, -Math.atan2(b1 - b0, a1 - a0)),
      { largo: Math.hypot(a1 - a0, b1 - b0), ancho, alto: 0.95, tipo: 'cuatro', alero: 0, color: TONO.TEJA_VIEJA })
  }
  faja(p, frente, { y0: ALTO.cornisa, y1: ALTO.muro, d1: VUELO })
  if (p.estado.nivel === 'lejos') {
    faja(p, frente, { y0: ALTO.muro, y1: ALTO.remate, d0: -0.3, d1: -0.05 })
    return
  }
  faja(p, frente, { y0: ALTO.cornisa - 0.22, y1: ALTO.cornisa, d1: VUELO * 0.45 })
  faja(p, frente, { y0: ALTO.friso, y1: ALTO.friso + 0.14, d1: 0.16 })
  faja(p, frente, { y0: ALTO.muro, y1: ALTO.baranda, d0: -0.32, d1: -0.04 })
  faja(p, frente, { y0: ALTO.pasamano, y1: ALTO.remate, d0: -0.36, d1: 0 })
  MODULOS.forEach(([lado, modulos], i) => vestirFrente(p, [frente[i], frente[i + 1]], lado, modulos, { toldos, letrero }))
}
