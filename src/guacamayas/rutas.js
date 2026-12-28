/** Las rutas de vuelo de las guacamayas: curvas suaves medidas en metros, para recorrerlas a velocidad pareja. Lógica pura. */
const POR_TRAMO = 20
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const largoDe = (a) => Math.hypot(a[0], a[1], a[2])
export const unitario = (a) => { const l = largoDe(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

/** Catmull-Rom entre p1 y p2. */
function curva(p0, p1, p2, p3, t) {
  return [0, 1, 2].map((e) => 0.5 * (2 * p1[e] + (p2[e] - p0[e]) * t + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * t * t
    + (3 * p1[e] - p0[e] - 3 * p2[e] + p3[e]) * t * t * t))
}

/** El rumbo de una dirección: 0 = +z, π/2 = +x (como marcoDe, src/guacamayas/postura.js). Y la dirección de un rumbo, a nivel. */
export const rumboDe = ([x, , z]) => Math.atan2(x, z)
export const haciaRumbo = (rumbo) => [Math.sin(rumbo), 0, Math.cos(rumbo)]
/** Un ángulo, llevado a −π…π: la vuelta más corta. */
export const vuelta = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))

/** Una ruta que pasa por `puntos` ([x, y, z] en metros): sus muestras, la distancia recorrida en cada una, y su `largo`. */
export function crearRuta(puntos) {
  const en = (i) => puntos[i] ?? (i < 0 ? mas(puntos[0], resta(puntos[0], puntos[1])) : mas(puntos.at(-1), resta(puntos.at(-1), puntos.at(-2))))
  const muestras = []
  for (let i = 0; i < puntos.length - 1; i++) {
    for (let k = 0; k < POR_TRAMO; k++) muestras.push(curva(en(i - 1), en(i), en(i + 1), en(i + 2), k / POR_TRAMO))
  }
  muestras.push([...puntos.at(-1)])
  const s = [0]
  for (let k = 1; k < muestras.length; k++) s.push(s[k - 1] + largoDe(resta(muestras[k], muestras[k - 1])))
  const direcciones = muestras.map((_, k) => unitario(resta(muestras[Math.min(k + 1, muestras.length - 1)], muestras[Math.max(k - 1, 0)])))
  // radianes por metro que gira el rumbo, positivos hacia la izquierda, promediados para que el alabeo no tiemble
  const giros = direcciones.map((d, k) => (k === 0 ? 0 : vuelta(rumboDe(d) - rumboDe(direcciones[k - 1])) / Math.max(s[k] - s[k - 1], 1e-6)))
  const curvas = giros.map((_, k) => { const v = giros.slice(Math.max(1, k - 5), k + 6); return v.reduce((a, b) => a + b, 0) / Math.max(v.length, 1) })
  return { muestras, s, direcciones, curvas, largo: s.at(-1) }
}

/** A cuántos metros del comienzo está el punto `i` de los que se le dieron. */
export const metrosHasta = (ruta, i) => ruta.s[Math.min(i * POR_TRAMO, ruta.s.length - 1)]

/** El punto a `s` metros del comienzo: { p, d (dirección), curva }. Fuera de la ruta, sigue derecho. */
export function enRuta({ muestras, s: marcas, direcciones, curvas, largo }, s) {
  if (s <= 0) return { p: mas(muestras[0], direcciones[0], s), d: direcciones[0], curva: 0 }
  if (s >= largo) return { p: mas(muestras.at(-1), direcciones.at(-1), s - largo), d: direcciones.at(-1), curva: 0 }
  let [a, b] = [0, marcas.length - 1]
  while (b - a > 1) { const m = (a + b) >> 1; if (marcas[m] <= s) a = m; else b = m }
  const t = (s - marcas[a]) / Math.max(marcas[b] - marcas[a], 1e-9)
  const entre = (x, y) => x.map((v, e) => v + (y[e] - v) * t)
  return { p: entre(muestras[a], muestras[b]), d: unitario(entre(direcciones[a], direcciones[b])), curva: curvas[a] + (curvas[b] - curvas[a]) * t }
}

/** De `p0` con velocidad `v0` a `p1` con velocidad `v1` en `T` segundos (Hermite): para despegar y para posarse. t → { p, v } */
export function tramoLibre({ p0, v0, p1, v1, T }) {
  return (t) => {
    const u = Math.min(1, Math.max(0, t / T)), u2 = u * u, u3 = u2 * u
    const p = [0, 1, 2].map((e) => (2 * u3 - 3 * u2 + 1) * p0[e] + (u3 - 2 * u2 + u) * T * v0[e] + (3 * u2 - 2 * u3) * p1[e] + (u3 - u2) * T * v1[e])
    const v = [0, 1, 2].map((e) => ((6 * u2 - 6 * u) * (p0[e] - p1[e])) / T + (3 * u2 - 4 * u + 1) * v0[e] + (3 * u2 - 2 * u) * v1[e])
    return { p, v }
  }
}

const PENDIENTE_MAXIMA = 0.35 // lo que una guacamaya sube o baja por metro sin que parezca un ascensor

/** Los puntos, levantados donde el terreno (`suelo(x, z)`) no deja `alto` metros libres, y sus vecinos con ellos. */
export function sobreElSuelo(puntos, suelo, alto) {
  const y = puntos.map(([x, v, z]) => Math.max(v, suelo(x, z) + alto))
  const paso = (i, j) => Math.hypot(puntos[i][0] - puntos[j][0], puntos[i][2] - puntos[j][2]) * PENDIENTE_MAXIMA
  for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] - paso(i, i - 1))
  for (let i = y.length - 2; i >= 0; i--) y[i] = Math.max(y[i], y[i + 1] - paso(i, i + 1))
  return puntos.map(([x, , z], i) => [x, y[i], z])
}
