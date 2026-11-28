/**
 * Prismas: plantas convexas levantadas a una altura, con techo plano y sin piso. Sirven de envolvente cuando de
 * un edificio se conoce el contorno del plano y poco más. Cada polígono viene en metros del marco del hito:
 * [a, b], con a sobre el eje y b a su derecha; el sentido de giro no importa. Solo convexos: el techo se arma en
 * abanico desde el primer vértice, y un polígono cóncavo saldría mal dibujado; se rechaza con un error.
 */
import { deTriangulos, TONO } from './piezas.js'
import { MAT } from './lienzo.js'

/** Área con signo de un polígono [[a, b]…]. */
const areaConSigno = (poligono) => poligono.reduce((s, [a, b], i) => {
  const [a1, b1] = poligono[(i + 1) % poligono.length]
  return s + a * b1 - a1 * b
}, 0) / 2

/** true si el polígono gira siempre para el mismo lado (los vértices alineados no cuentan). */
function esConvexo(poligono) {
  let signo = 0
  for (let i = 0; i < poligono.length; i++) {
    const [[a0, b0], [a1, b1], [a2, b2]] = [poligono[i], poligono[(i + 1) % poligono.length], poligono[(i + 2) % poligono.length]]
    const giro = (a1 - a0) * (b2 - b1) - (b1 - b0) * (a2 - a1)
    if (Math.abs(giro) < 1e-9) continue
    if (signo && Math.sign(giro) !== signo) return false
    signo = Math.sign(giro)
  }
  return signo !== 0
}

export function prismas(p, { poligonos, alto, color = TONO.CAL, mat = MAT.LISO }) {
  if (!(alto > 0)) throw new Error(`prismas: el alto debe ser mayor que cero (vino ${alto})`)
  const tris = []
  for (const poligono of poligonos) {
    if (poligono.length < 3) throw new Error('prismas: un polígono necesita al menos tres vértices')
    if (!esConvexo(poligono)) throw new Error('prismas: solo polígonos convexos (parte el cóncavo en piezas convexas)')
    // en el marco local (x = a, y arriba, z = b), el techo mira hacia arriba si el polígono gira con área negativa
    const anillo = areaConSigno(poligono) < 0 ? poligono : [...poligono].reverse()
    const n = anillo.length
    for (let i = 1; i < n - 1; i++) tris.push([[anillo[0][0], alto, anillo[0][1]], [anillo[i][0], alto, anillo[i][1]], [anillo[i + 1][0], alto, anillo[i + 1][1]]])
    for (let i = 0; i < n; i++) {
      const [[a0, b0], [a1, b1]] = [anillo[i], anillo[(i + 1) % n]]
      tris.push([[a0, 0, b0], [a1, alto, b1], [a0, alto, b0]], [[a0, 0, b0], [a1, 0, b1], [a1, alto, b1]])
    }
  }
  p.geo(deTriangulos(tris), { color, mat })
}
