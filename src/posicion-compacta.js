/**
 * La posición de los vértices de una baldosa de casas no viaja a la GPU en metros del mundo (3 × float32) sino
 * en enteros de 16 bits contados desde un origen propio de la baldosa, en pasos de PASO_POSICION_M. La malla
 * lleva el origen y el paso en su matriz (src/casas.js) y los shaders arman el punto del mundo con ella
 * (`enMundo`, src/material.js). Sin dependencias: lo usan el worker, la página y el detalle colonial.
 *
 * El origen va en metros enteros (así todas las baldosas redondean sobre la misma rejilla de un centímetro) y a
 * la altura del suelo: el pie de una casa, y = 0, sigue siendo exactamente 0, que es como lo reconoce el
 * shader. Con un centímetro caben ±327 m desde el centro; una baldosa mide 512 m, pero una casa grande puede
 * salirse: si no cabe, esa baldosa usa el doble de paso en vez de fallar (#614, fase 2.2).
 */
export const PASO_POSICION_M = 0.01
const MAX_I16 = 32767

/** `posiciones` (x, y, z en metros del mundo) → `{ enteros, origen, paso }`: posición = origen + enteros × paso. */
export function compactarPosiciones(posiciones) {
  const n = posiciones.length / 3
  if (!n) return { enteros: new Int16Array(0), origen: [0, 0, 0], paso: PASO_POSICION_M }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  for (let k = 0; k < posiciones.length; k++) {
    const v = posiciones[k], e = k % 3
    if (v < min[e]) min[e] = v
    if (v > max[e]) max[e] = v
  }
  const origen = [Math.round((min[0] + max[0]) / 2), 0, Math.round((min[2] + max[2]) / 2)]
  const lejos = Math.max(...origen.map((o, e) => Math.max(max[e] - o, o - min[e])))
  let paso = PASO_POSICION_M
  while (Math.round(lejos / paso) > MAX_I16) paso *= 2
  const enteros = new Int16Array(posiciones.length)
  for (let k = 0; k < posiciones.length; k++) enteros[k] = Math.round((posiciones[k] - origen[k % 3]) / paso)
  return { enteros, origen, paso }
}

/** El vértice `k` de un paquete, en metros del mundo (un paquete sin origen ni paso ya está en metros). */
export function posicionDeVertice({ atributos: { position }, origen = [0, 0, 0], paso = 1 }, k) {
  return [origen[0] + position[k * 3] * paso, origen[1] + position[k * 3 + 1] * paso, origen[2] + position[k * 3 + 2] * paso]
}
