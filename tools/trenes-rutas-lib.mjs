/**
 * Lógica pura de las rutas de los trenes (#554, T82.TREN.1): encadena los tramos de vía que ya están en main en una
 * sola polilínea por línea y época, con los tramos ocultos (el túnel de El Calvario) en línea recta. Sin efectos: la
 * usa tools/trenes-rutas.mjs, que escribe src/trenes/rutas.js. Todo en píxeles del mosaico de 1936; las medidas que
 * salen, en metros (`metro`: metros por píxel).
 */

const resta = ([ax, ay], [bx, by]) => [ax - bx, ay - by]
const distancia = (a, b) => Math.hypot(...resta(a, b))
const iguales = (a, b) => a[0] === b[0] && a[1] === b[1]
const redondear = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d

/** El largo de una polilínea, en sus unidades. */
export const largoPx = (via) => via.slice(1).reduce((s, p, i) => s + distancia(via[i], p), 0)

/** La proyección de p sobre el lado a→b: { t (0 a 1), punto, d }. */
function proyectar(p, a, b) {
  const [dx, dy] = resta(b, a)
  const n2 = dx * dx + dy * dy
  const t = n2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / n2))
  const punto = [a[0] + t * dx, a[1] + t * dy]
  return { t, punto, d: distancia(p, punto) }
}

/** La proyección de p sobre la polilínea: el lado más cercano (`lado`), con su t y la distancia. */
function proyectarEnVia(p, via) {
  return via.slice(1).reduce((mejor, b, i) => {
    const pr = { ...proyectar(p, via[i], b), lado: i }
    return pr.d < mejor.d ? pr : mejor
  }, { d: Infinity })
}

/** La distancia de p a la polilínea. */
export const distanciaAPolilinea = (p, via) => proyectarEnVia(p, via).d

/** El largo recorrido sobre la polilínea hasta la proyección de p. */
export function abscisa(via, p) {
  const { lado, punto } = proyectarEnVia(p, via)
  return largoPx(via.slice(0, lado + 1)) + distancia(via[lado], punto)
}

/**
 * El pedazo de la vía entre `desde` y `hasta`, que tienen que estar sobre ella (a menos de `margen`), en el sentido de
 * `desde` a `hasta`: si `desde` va después en la vía, sale al revés.
 */
export function recortar(via, desde, hasta, margen = 1e-6) {
  const [a, b] = [desde, hasta].map((p) => {
    const pr = proyectarEnVia(p, via)
    if (pr.d > margen) throw new Error(`recortar: (${p}) no está sobre la vía (a ${pr.d.toFixed(2)} px)`)
    return { ...pr, s: pr.lado + pr.t }
  })
  const alDerecho = a.s <= b.s
  const [ini, fin] = alDerecho ? [a, b] : [b, a]
  const medio = via.slice(Math.floor(ini.s) + 1, Math.ceil(fin.s))
  const pedazo = [ini.punto, ...medio.filter((p) => !iguales(p, ini.punto) && !iguales(p, fin.punto)), fin.punto]
  return alDerecho ? pedazo : pedazo.reverse()
}

/**
 * Encadena los tramos de una ruta, en orden. Cada uno es { puntos, fuente } (una vía, en cualquier sentido) o
 * { oculto: tipo, hasta, fuente } (un tramo invisible en línea recta desde la punta anterior hasta `hasta`).
 *
 * Un tramo visible se encadena por su punta más cercana a la punta de la ruta: si queda a más de `tolerancia` metros
 * falla, y también si alguna de `otrasPuntas` (las puntas de las otras vías de la época) cae dentro de la tolerancia,
 * de cualquiera de las dos puntas del empalme, porque entonces sería ambiguo. Si las puntas coinciden se comparte el punto; si no, el lado que las une
 * queda en la ruta y se anota en `empalmes`.
 *
 * Devuelve { puntos, ocultos: [{ desde, hasta, tipo, fuente, largoM }] (índices de los puntos del lado oculto), tramos:
 * [{ fuente, largoM }], empalmes: [{ indice, separacionM, otraPuntaM }], largoM }.
 */
export function encadenar(piezas, { tolerancia, metro, otrasPuntas = [] }) {
  if (!piezas.length || piezas[0].oculto) throw new Error('encadenar: la ruta empieza con un tramo visible')
  const m = (px) => redondear(px * metro)
  const primero = piezas[0].puntos
  const estado = { puntos: [...primero], ocultos: [], tramos: [{ fuente: piezas[0].fuente, largoM: m(largoPx(primero)) }], empalmes: [] }
  for (const pieza of piezas.slice(1)) {
    const punta = estado.puntos.at(-1)
    if (pieza.oculto) {
      const i = estado.puntos.length - 1
      estado.puntos.push([...pieza.hasta])
      estado.ocultos.push({ desde: i, hasta: i + 1, tipo: pieza.oculto, fuente: pieza.fuente, largoM: m(distancia(punta, pieza.hasta)) })
      continue
    }
    const alDerecho = distancia(punta, pieza.puntos[0]) <= distancia(punta, pieza.puntos.at(-1))
    const puntos = alDerecho ? pieza.puntos : [...pieza.puntos].reverse()
    const separacion = distancia(punta, puntos[0]) * metro
    if (separacion > tolerancia) {
      throw new Error(`encadenar: ${pieza.fuente} no encadena: ${separacion.toFixed(1)} m > ${tolerancia} m`)
    }
    const otras = otrasPuntas.filter((q) => !iguales(q, punta) && !iguales(q, puntos[0]))
    const otraPunta = otras.length ? Math.min(...otras.map((q) => Math.min(distancia(q, punta), distancia(q, puntos[0])) * metro)) : null
    if (otraPunta !== null && otraPunta <= tolerancia) {
      throw new Error(`encadenar: ${pieza.fuente}: empalme ambiguo, otra punta a ${otraPunta.toFixed(1)} m`)
    }
    estado.empalmes.push({ indice: estado.puntos.length - 1, separacionM: redondear(separacion), otraPuntaM: otraPunta === null ? null : redondear(otraPunta) })
    estado.puntos.push(...(separacion === 0 ? puntos.slice(1) : puntos).map((p) => [...p]))
    estado.tramos.push({ fuente: pieza.fuente, largoM: m(largoPx(puntos)) })
  }
  return { ...estado, largoM: m(largoPx(estado.puntos)) }
}

/** ¿El punto está dentro del polígono? (par-impar) */
function dentro([x, y], poligono) {
  let adentro = false
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, yi] = poligono[i]
    const [xj, yj] = poligono[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) adentro = !adentro
  }
  return adentro
}

/** ¿Se cortan los lados p1→p2 y q1→q2? */
function seCortan(p1, p2, q1, q2) {
  const giro = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
  return giro(p1, p2, q1) * giro(p1, p2, q2) < 0 && giro(q1, q2, p1) * giro(q1, q2, p2) < 0
}

/** ¿El lado a→b entra en el polígono: tiene una punta dentro o corta uno de sus lados? */
export function cruzaPoligono(a, b, poligono) {
  if (dentro(a, poligono) || dentro(b, poligono)) return true
  return poligono.some((q, i) => seCortan(a, b, q, poligono[(i + 1) % poligono.length]))
}
