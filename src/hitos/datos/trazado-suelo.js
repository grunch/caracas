/**
 * Suelo leído de un plano: polígonos en píxeles del mosaico de 1936 (cada uno [contorno, ...huecos], cada anillo plano
 * [x0, y0, x1, y1…]) hechos triángulos en metros del marco de un hito, para la parte `suelo` (src/hitos/suelo.js), que sigue el terreno.
 * Cada triángulo tiene sus lados acotados para que cada vértice tome su cota del relieve (celdas de unos 24 m). Lo
 * usan los parques de #265 y las plazas del Monumento a Carabobo (#266): src/hitos/datos/parques.js.
 */
import { ShapeUtils, Vector2 } from 'three'
import { METRO } from './marco.js'

export const ALTO_SUELO_M = 0.15 // una losa a ras, como la huella del Hipódromo: lo justo para que el suelo no la tape
export const ALTO_CANTERO_M = 0.3 // los canteros y jardines, 15 cm sobre la losa de tierra que hace de caminos
export const LADO_MAXIMO_M = 16 // ningún triángulo con un lado más largo
export const TIERRA = 0xb39a72 // TONO.TIERRA de src/hitos/piezas.js (los datos no cargan las piezas)
export const PIEDRA = 0x8a8378 // TONO.PIEDRA
export const MAT_JARDIN = 3 // MAT.JARDIN de src/hitos/lienzo.js; con el color [0, 0, −1], césped liso, sin canteros
export const CESPED = Object.freeze([0, 0, -1])

const pares = (plano) => Array.from({ length: plano.length / 2 }, (_, i) => [plano[2 * i], plano[2 * i + 1]])
const largo = ([a0, b0], [a1, b1]) => Math.hypot(a1 - a0, b1 - b0)
const AREA_MINIMA_M2 = 1e-4 // un triángulo más chico es una astilla de la triangulación (vértices alineados): no se dibuja
const area = ([[a0, b0], [a1, b1], [a2, b2]]) => Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2

/** De píxeles del mosaico a metros del marco {x, y, eje}: a a lo largo del eje, b a su derecha. */
export function aMetrosDelMarco({ x, y, eje: [ex, ey] }) {
  const n = Math.hypot(ex, ey)
  const [ux, uy] = [ex / n, ey / n]
  return ([px, py]) => {
    const [dx, dy] = [(px - x) * METRO, (py - y) * METRO]
    return [dx * ux + dy * uy + 0, -dx * uy + dy * ux + 0]
  }
}

/** Parte el triángulo por la mitad de su lado más largo hasta que ningún lado pase de `lado` metros. */
function partirTriangulo(triangulo, lado) {
  const listos = []
  const pendientes = [triangulo]
  while (pendientes.length) {
    const t = pendientes.pop()
    const lados = [0, 1, 2].map((i) => largo(t[i], t[(i + 1) % 3]))
    const i = lados.indexOf(Math.max(...lados))
    if (lados[i] <= lado) { listos.push(t); continue }
    const [p, q, r] = [t[i], t[(i + 1) % 3], t[(i + 2) % 3]]
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    pendientes.push([p, m, r], [m, q, r])
  }
  return listos
}

/** Un polígono [contorno, ...huecos] en píxeles, hecho triángulos en metros del marco, de lado acotado. */
export function triangularEnMarco(marco, [contorno, ...huecos], lado = LADO_MAXIMO_M) {
  const aMetros = aMetrosDelMarco(marco)
  const [c, hs] = [pares(contorno).map(aMetros), huecos.map((h) => pares(h).map(aMetros))]
  const todos = [...c, ...hs.flat()]
  const v = (anillo) => anillo.map(([a, b]) => new Vector2(a, b))
  return ShapeUtils.triangulateShape(v(c), hs.map(v))
    .map(([i, j, k]) => [todos[i], todos[j], todos[k]])
    .filter((t) => area(t) > AREA_MINIMA_M2)
    .flatMap((t) => partirTriangulo(t, lado))
}

/** La parte `suelo` (src/hitos/suelo.js) de una capa de suelo (lista de polígonos), con su vida y su color. */
export function sueloDeCapa(marco, capa, { nace, muere, alto = ALTO_SUELO_M, color, mat }) {
  return {
    tipo: 'suelo', ...(nace === undefined ? {} : { nace }), ...(muere === undefined ? {} : { muere }),
    triangulos: capa.flatMap((p) => triangularEnMarco(marco, p)), alto, color,
    ...(mat === undefined ? {} : { mat }),
  }
}
