/**
 * La posición de los vértices de una baldosa de casas no viaja a la GPU en metros del mundo (3 × float32, 12
 * bytes) sino contada desde un origen propio de la baldosa: la parte entera en enteros de 16 bits de
 * PASO_POSICION_M (`position`) y la fracción en un byte por eje (`aFino`, en 256-avos de paso). Son 9 bytes. La
 * malla lleva el origen y el paso en su matriz (src/casas.js) y los shaders arman el punto del mundo con ella
 * (`enMundo`, src/material.js). Sin dependencias: lo usan el worker, la página y el detalle colonial.
 *
 * Con los enteros solos (1 cm) cada vértice se corría hasta 5 mm, y donde dos casas vecinas tienen paredes en
 * el mismo plano cambiaba cuál de las dos se ve. Por eso la fracción, y por eso el paso es una potencia de dos:
 * la rejilla queda en 1/16.384 m (0,06 mm), más fina que la del float32 a más de 512 m de la plaza, donde el
 * vértice vuelve exacto; más cerca queda a menos de 0,04 mm. Y toda la cuenta del shader es exacta.
 *
 * El origen va en metros enteros y a la altura del suelo: el pie de una casa, y = 0, sigue siendo exactamente
 * 0, que es como lo reconoce el shader. Caben ±512 m desde el centro; una baldosa mide 512 m de lado. Si una
 * casa enorme se sale, esa baldosa usa el doble de paso en vez de fallar (#614, fase 2.2).
 */
export const PASO_POSICION_M = 1 / 64
export const FINOS_POR_PASO = 256
const MAX_I16 = 32767

/**
 * `posiciones` (x, y, z en metros del mundo) → `{ enteros, finos, origen, paso }`:
 * posición = origen + (enteros + finos / 256) × paso. `pasoMinimo`: desde qué paso probar (src/ciudad.js lo sube
 * si el ancla de alguna casa no cabe con el que alcanzaba para la posición).
 */
export function compactarPosiciones(posiciones, { pasoMinimo = PASO_POSICION_M } = {}) {
  const n = posiciones.length / 3
  if (!n) return { enteros: new Int16Array(0), finos: new Uint8Array(0), origen: [0, 0, 0], paso: PASO_POSICION_M }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  for (let k = 0; k < posiciones.length; k++) {
    const v = posiciones[k], e = k % 3
    if (v < min[e]) min[e] = v
    if (v > max[e]) max[e] = v
  }
  const origen = [Math.round((min[0] + max[0]) / 2), 0, Math.round((min[2] + max[2]) / 2)]
  const lejos = Math.max(...origen.map((o, e) => Math.max(max[e] - o, o - min[e])))
  let paso = pasoMinimo
  while (Math.ceil(lejos / paso) > MAX_I16) paso *= 2
  const enteros = new Int16Array(posiciones.length), finos = new Uint8Array(posiciones.length)
  for (let k = 0; k < posiciones.length; k++) {
    const q = Math.round(((posiciones[k] - origen[k % 3]) / paso) * FINOS_POR_PASO)
    const entero = Math.floor(q / FINOS_POR_PASO)
    enteros[k] = entero
    finos[k] = q - entero * FINOS_POR_PASO
  }
  return { enteros, finos, origen, paso }
}

/** El vértice `k` de un paquete, en metros del mundo (un paquete sin origen, paso ni aFino ya está en metros). */
export function posicionDeVertice({ atributos: { position, aFino }, origen = [0, 0, 0], paso = 1 }, k) {
  const en = (e) => origen[e] + (position[k * 3 + e] + (aFino ? aFino[k * 3 + e] / FINOS_POR_PASO : 0)) * paso
  return [en(0), en(1), en(2)]
}
