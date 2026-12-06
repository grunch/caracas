/**
 * Lo que el eje del tranvía de La Pastora pisa de las manzanas de una época (#274): lógica pura, sin archivos. La usa
 * tools/tranvia-la-pastora.mjs para escribir el dossier (docs/tranvia-la-pastora.json).
 */

/** Los parámetros t ∈ (0, 1) donde el segmento a→b cruza el borde del polígono, ordenados. */
function cruces([ax, ay], [bx, by], poligono) {
  const [dx, dy] = [bx - ax, by - ay]
  const ts = poligono.flatMap(([px, py], i) => {
    const [qx, qy] = poligono[(i + 1) % poligono.length]
    const [ex, ey] = [qx - px, qy - py]
    const den = dx * ey - dy * ex
    if (!den) return []
    const t = ((px - ax) * ey - (py - ay) * ex) / den
    const u = ((px - ax) * dy - (py - ay) * dx) / den
    return t > 0 && t < 1 && u >= 0 && u < 1 ? [t] : []
  })
  return [0, ...ts.sort((p, q) => p - q), 1]
}

/** Si el punto está dentro del polígono (regla par-impar). */
function dentro([x, y], poligono) {
  return poligono.reduce((adentro, [px, py], i) => {
    const [qx, qy] = poligono[(i + 1) % poligono.length]
    const corta = (py > y) !== (qy > y) && x < px + ((y - py) * (qx - px)) / (qy - py)
    return corta ? !adentro : adentro
  }, false)
}

/** El largo de la polilínea `linea` que queda dentro de `poligono` (un anillo sin cerrar), en sus mismas unidades. */
export function largoDentro(linea, poligono) {
  return linea.slice(1).reduce((suma, b, i) => {
    const a = linea[i]
    const largo = Math.hypot(b[0] - a[0], b[1] - a[1])
    const ts = cruces(a, b, poligono)
    const tramos = ts.slice(1).map((t1, k) => {
      const t0 = ts[k]
      const medio = (t0 + t1) / 2
      return dentro([a[0] + (b[0] - a[0]) * medio, a[1] + (b[1] - a[1]) * medio], poligono) ? (t1 - t0) * largo : 0
    })
    return suma + tramos.reduce((s, x) => s + x, 0)
  }, 0)
}

const redondo = (x) => Math.round(x * 10) / 10

/**
 * Por manzana ({id, poligono, limite?}, en píxeles), el largo del eje (píxeles) que cae dentro, en metros (`metro` por
 * píxel). Solo las que pisa más de 5 cm, de mayor a menor, y el total.
 */
export function pisado(eje, manzanas, metro) {
  const lista = manzanas
    .map((m) => ({ id: m.id, ejeDentroM: redondo(largoDentro(eje, m.limite ?? m.poligono) * metro) }))
    .filter((m) => m.ejeDentroM > 0.05)
    .sort((p, q) => q.ejeDentroM - p.ejeDentroM)
  return { ejeDentroM: redondo(lista.reduce((s, m) => s + m.ejeDentroM, 0)), manzanas: lista }
}
