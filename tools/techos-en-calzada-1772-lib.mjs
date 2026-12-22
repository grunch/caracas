/**
 * La medida de tools/techos-en-calzada-1772.mjs, sin efectos (#799, R2 de specs/13): cuánto techo de cada casa cae en
 * el núcleo de calzada de las calles de 1772 que dibuja el sitio. Se muestrea con una grilla de `paso` m (el centro de
 * cada celda dentro del triángulo y a menos de la mitad del núcleo de algún eje cuenta `paso`² m²).
 */

/** Menos que esto es roce de vectorización, no una casa sobre la calle: el AREA_MINIMA_M2 de tools/geo/cierre_fase3.py. */
export const AREA_MINIMA_M2 = 1

const alSegmento = (x, y, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay], l2 = dx * dx + dy * dy
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}
/** ¿Está (x, y) en el triángulo? */
export const dentro = (x, y, [a, b, c]) => {
  const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])
  const [d1, d2, d3] = [s(a, b), s(b, c), s(c, a)]
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}

/**
 * Map techo → m² sobre el núcleo. `triangulos`: [{techo, puntos: [[px, py]…]}]; `ejes`: listas de puntos en px;
 * `nucleoM`: el ancho del núcleo (la mitad a cada lado del eje); `metro`: m por px.
 */
export function metrosEnCalzada(triangulos, ejes, { nucleoM, metro, paso = 0.5 }) {
  const radio = nucleoM / 2 / metro, d = paso / metro
  const segmentos = ejes.flatMap((e) => e.slice(1).map((b, k) => {
    const a = e[k]
    return { a, b, caja: [Math.min(a[0], b[0]) - radio, Math.min(a[1], b[1]) - radio, Math.max(a[0], b[0]) + radio, Math.max(a[1], b[1]) + radio] }
  }))
  const muestras = new Map() // techo → celdas contadas: los triángulos de un techo comparten aristas
  for (const { techo, puntos } of triangulos) {
    const xs = puntos.map((p) => p[0]), ys = puntos.map((p) => p[1])
    const caja = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
    const cerca = segmentos.filter(({ caja: c }) => c[0] <= caja[2] && caja[0] <= c[2] && c[1] <= caja[3] && caja[1] <= c[3])
    if (!cerca.length) continue
    for (let i = Math.floor(caja[0] / d); (i + 0.5) * d < caja[2]; i++) {
      for (let j = Math.floor(caja[1] / d); (j + 0.5) * d < caja[3]; j++) {
        const [x, y] = [(i + 0.5) * d, (j + 0.5) * d]
        if (!dentro(x, y, puntos) || !cerca.some(({ a, b }) => alSegmento(x, y, a, b) < radio)) continue
        if (!muestras.has(techo)) muestras.set(techo, new Set())
        muestras.get(techo).add(`${i},${j}`)
      }
    }
  }
  return new Map([...muestras].map(([techo, celdas]) => [techo, celdas.size * paso * paso]))
}

/** Las casas con al menos `minimo` m² sobre la calzada, de mayor a menor: [{techo, m2}]. */
export const invasiones = (porTecho, minimo = AREA_MINIMA_M2) => [...porTecho]
  .filter(([, m2]) => m2 >= minimo).map(([techo, m2]) => ({ techo, m2 })).sort((p, q) => q.m2 - p.m2 || p.techo - q.techo)
