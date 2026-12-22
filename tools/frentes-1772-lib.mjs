/**
 * Los frentes de 1772 que el plano de 1936 fija mejor que los cruces (#962). La cuadra de 1772 se arma entre cuatro
 * cruces, así que su lado corre siempre a la misma distancia de la recta que los une. Donde la calle se ensancha (los
 * lados de la Plaza Mayor), esa recta pasa pegada a edificios que siguen en pie y están bien puestos en 1936: ahí el
 * lado de la cuadra es la línea de fachada leída en ese plano (tools/geo/referencias/1772-frentes-1936.json).
 */

/** Lo que `retiro-1772` le quita después a cada lado (la distancia por omisión de tools/retiro-manzanas-1772.mjs). */
export const RETIRO_POSTERIOR_M = 1
/** Un frente más lejos que esto del lado que tendría que mover no es de esa cuadra. */
const LEJOS_M = 20

const cruz = (a, b) => a[0] * b[1] - a[1] * b[0]
const resta = (a, b) => [a[0] - b[0], a[1] - b[1]]
const medio = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

/** Distancia (px, con signo: positiva hacia adentro de una cuadra de área positiva) de p a la recta a–b. */
const aRecta = (p, [a, b]) => cruz(resta(b, a), resta(p, a)) / Math.hypot(...resta(b, a))

/** Donde se cortan las rectas de dos lados. */
function corte([a, b], [c, d]) {
  const [u, v] = [resta(b, a), resta(d, c)]
  const den = cruz(u, v)
  if (Math.abs(den) < 1e-8) throw new Error('el frente es paralelo al lado vecino')
  const t = cruz(resta(c, a), v) / den
  return [a[0] + t * u[0], a[1] + t * u[1]]
}

/** La línea de un frente, en el sentido del lado y corrida `d` px hacia afuera de la cuadra. */
function haciaAfuera(linea, [a, b], d) {
  const [ladoX, ladoY] = resta(b, a), [lineaX, lineaY] = resta(linea[1], linea[0])
  const [p, q] = ladoX * lineaX + ladoY * lineaY > 0 ? linea : [linea[1], linea[0]]
  const v = resta(q, p), l = Math.hypot(...v)
  const n = [(v[1] / l) * d, (-v[0] / l) * d]
  return [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]]]
}

/** La cuadra (de área positiva, como la deja `retraerCuadra`) con el lado de cada frente sobre su línea. Devuelve otra. */
export function conFrentes(poligono, frentes, { metro }) {
  return frentes.reduce((cuadra, { linea }) => {
    const lados = cuadra.map((p, i) => [p, cuadra[(i + 1) % cuadra.length]])
    const lejos = lados.map((l) => Math.max(Math.abs(aRecta(linea[0], l)), Math.abs(aRecta(linea[1], l))) * metro)
    const k = lejos.indexOf(Math.min(...lejos))
    if (lejos[k] > LEJOS_M) throw new Error(`frente a ${lejos[k].toFixed(1)} m del lado más cercano de su cuadra (medio ${medio(linea)})`)
    const nuevos = lados.map((l, i) => (i === k ? haciaAfuera(linea, l, RETIRO_POSTERIOR_M / metro) : l))
    return nuevos.map((l, i) => corte(nuevos[(i + nuevos.length - 1) % nuevos.length], l))
  }, poligono)
}
