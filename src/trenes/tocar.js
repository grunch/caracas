/**
 * Qué tren se tocó (#554, T82.TREN.5): lógica pura, sin three.js. Cada vehículo visible es, en pantalla, el segmento
 * de su largo (de tope a tope, a lo largo de su rumbo, a media altura de la caja); se toca el que pase más cerca del
 * toque, dentro de un radio mínimo en píxeles para que un tren lejano, de unos pocos píxeles, también se pueda tocar.
 */

/** El radio del toque (px): lo que se perdona alrededor del vehículo, del orden de un dedo. */
export const RADIO_TOQUE_PX = 14
/** A qué altura sobre el riel va el segmento: la mitad de la caja de los coches, de 0,9 a 2,7 m (src/trenes/modelos.js). */
export const MEDIO_ALTO_M = 1.8

/** La distancia (px) del punto p al segmento ab. */
export function distanciaASegmento(p, a, b) {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const largo2 = dx * dx + dy * dy
  const t = largo2 === 0 ? 0 : Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / largo2))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

/**
 * `trenes`: los de la capa ({ ruta, linea, enVista, vehiculos: [{ x, y, z, rumbo, largoM, dibujado }] }, en el mundo;
 * `dibujado` dice si el vértice lo dibuja: con la ola sin pasar o en el túnel, no se toca);
 * `punto`: el toque en px; `proyectar(x, y, z)` → { x, y, delante } en px. Devuelve { ruta, linea, vehiculo,
 * distancia } del más cercano dentro de `radio`, o null.
 */
export function trenTocado(trenes, punto, proyectar, radio = RADIO_TOQUE_PX) {
  let mejor = null
  for (const tren of trenes) {
    if (!tren.enVista) continue
    tren.vehiculos.forEach((v, k) => {
      if (!v.dibujado) return
      const [dx, dz] = [Math.cos(v.rumbo) * v.largoM / 2, Math.sin(v.rumbo) * v.largoM / 2]
      const a = proyectar(v.x + dx, v.y + MEDIO_ALTO_M, v.z + dz)
      const b = proyectar(v.x - dx, v.y + MEDIO_ALTO_M, v.z - dz)
      if (!a.delante || !b.delante) return
      const distancia = distanciaASegmento(punto, a, b)
      if (distancia <= radio && (!mejor || distancia < mejor.distancia)) mejor = { ruta: tren.ruta, linea: tren.linea, vehiculo: k, distancia }
    })
  }
  return mejor
}
