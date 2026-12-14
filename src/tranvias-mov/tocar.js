/**
 * Qué tranvía se tocó (#735): misma lógica que src/trenes/tocar.js.
 */

export const RADIO_TOQUE_PX = 14
export const MEDIO_ALTO_M = 1.6

export function distanciaASegmento(p, a, b) {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const largo2 = dx * dx + dy * dy
  const t = largo2 === 0 ? 0 : Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / largo2))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

export function tranviaTocado(tranvias, punto, proyectar, radio = RADIO_TOQUE_PX) {
  let mejor = null
  for (const t of tranvias) {
    if (!t.enVista) continue
    t.vehiculos.forEach((v, k) => {
      if (!v.dibujado) return
      const [dx, dz] = [Math.cos(v.rumbo) * v.largoM / 2, Math.sin(v.rumbo) * v.largoM / 2]
      const a = proyectar(v.x + dx, v.y + MEDIO_ALTO_M, v.z + dz)
      const b = proyectar(v.x - dx, v.y + MEDIO_ALTO_M, v.z - dz)
      if (!a.delante || !b.delante) return
      const distancia = distanciaASegmento(punto, a, b)
      if (distancia <= radio && (!mejor || distancia < mejor.distancia)) {
        mejor = { ruta: t.ruta, linea: t.linea, vehiculo: k, distancia }
      }
    })
  }
  return mejor
}
