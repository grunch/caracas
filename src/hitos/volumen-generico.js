/**
 * El volumen genérico de un edificio que el plano dibuja y del que no hay alzado (#566): la planta es la del plano,
 * con sus patios; la altura es la que el generador le da a un edificio rayado del plano de 1936
 * (tools/geo/vectorizar.py, techos_publicos: tres pisos si pasa de 2000 m², dos si no, de 5 m cada uno, el alto de
 * piso del estilo público en src/techos.js). No es un modelo del edificio: es lo que el generador habría levantado
 * en ese solar si no estuviera vacío, y la ficha lo dice. Lógica pura.
 */
import { areaConSigno, recortarConvexo } from '../poligono.js'
import { ALTO_PISO_ESTILO } from '../techos.js'
import { METRO } from './datos/marco.js'

const ESTILO_PUBLICO = 9 // src/techos.js (PUBLICO) y tools/geo/vectorizar.py (ESTILO_PUBLICO)
export const ALTO_PISO_PUBLICO_M = ALTO_PISO_ESTILO[ESTILO_PUBLICO]
const UMBRAL_TRES_PISOS_M2 = 2000 // tools/geo/vectorizar.py: pisos = 3 if área > 2000 m² else 2

/** Los pisos que el generador le da a un edificio rayado de `areaM2` metros cuadrados de planta. */
export const pisosGenericos = (areaM2) => (areaM2 > UMBRAL_TRES_PISOS_M2 ? 3 : 2)

function esConvexo(poligono) {
  let signo = 0
  for (let i = 0; i < poligono.length; i++) {
    const [[a0, b0], [a1, b1], [a2, b2]] = [0, 1, 2].map((k) => poligono[(i + k) % poligono.length])
    const giro = (a1 - a0) * (b2 - b1) - (b1 - b0) * (a2 - a1)
    if (Math.abs(giro) < 1e-9) continue
    if (signo && Math.sign(giro) !== signo) return false
    signo = Math.sign(giro)
  }
  return signo !== 0
}

const cortes = (valores) => [...new Set(valores)].sort((a, b) => a - b)
const cajaDe = (p) => [0, 1].map((k) => [Math.min(...p.map((v) => v[k])), Math.max(...p.map((v) => v[k]))])

/**
 * El contorno convexo `exterior` menos sus `patios` (rectángulos derechos con el plano), partido en piezas convexas:
 * una grilla con las líneas de los bordes de los patios, cada celda recortada al contorno, sin las que caen en un
 * patio. Sirve de planta y de prismas (src/hitos/prisma.js solo acepta convexos).
 */
export function piezasConPatios(exterior, patios) {
  if (!esConvexo(exterior)) throw new Error('piezasConPatios: el contorno exterior tiene que ser convexo')
  const [[x0, x1], [y0, y1]] = cajaDe(exterior)
  const cajas = patios.map(cajaDe)
  const xs = cortes([x0, x1, ...cajas.flatMap(([[a, b]]) => [a, b])])
  const ys = cortes([y0, y1, ...cajas.flatMap(([, [a, b]]) => [a, b])])
  const piezas = []
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const [cx, cy] = [(xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2]
      if (cajas.some(([[a, b], [c, d]]) => cx > a && cx < b && cy > c && cy < d)) continue
      const celda = [[xs[i], ys[j]], [xs[i + 1], ys[j]], [xs[i + 1], ys[j + 1]], [xs[i], ys[j + 1]]]
      const pieza = recortarConvexo(celda, exterior)
      if (pieza.length >= 3 && Math.abs(areaConSigno(pieza)) > 1e-6) piezas.push(pieza)
    }
  }
  return piezas
}

/**
 * El hito de un volumen genérico. `exterior` y `patios`, en píxeles del mosaico de 1936, son los del plano; `x`, `y`
 * el origen del marco (derecho con el plano: a = metros al este, b = metros al sur). Reserva el contorno entero
 * (con los patios), como los museos de #261, y suma a `verificar` lo que la altura no tiene.
 */
export function volumenGenerico({ id, nombre, x, y, nace, muere = 0, exterior, patios = [], fuente, verificar = [] }) {
  const piezas = piezasConPatios(exterior, patios)
  const areaM2 = piezas.reduce((s, p) => s + Math.abs(areaConSigno(p)), 0) * METRO * METRO
  const pisos = pisosGenericos(areaM2)
  const aMetros = ([px, py]) => [(px - x) * METRO, (py - y) * METRO]
  return Object.freeze({
    id, nombre, x, y, eje: [1, 0], nace, muere,
    planta: piezas,
    suprime: [exterior], sinArboles: [exterior],
    partes: [{ tipo: 'prismas', poligonos: piezas.map((p) => p.map(aMetros)), alto: pisos * ALTO_PISO_PUBLICO_M }],
    fuente,
    verificar: [
      `Volumen genérico: la planta es la del plano; la altura no tiene fuente. Son ${pisos} pisos de ${ALTO_PISO_PUBLICO_M} m, la regla con que el generador levanta un edificio rayado del plano de 1936 de ${Math.round(areaM2)} m² (tools/geo/vectorizar.py), no una medida del edificio. Sin fachada, cubierta ni vanos.`,
      ...verificar,
    ],
  })
}
