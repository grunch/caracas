/**
 * Suelo: una losa delgada hecha de triángulos (en metros del marco del hito, [[a, b]×3]), con techo plano y pared solo
 * en su borde: las aristas que ningún otro triángulo de la losa comparte. Es lo que dibujan los trazados leídos de un
 * plano (src/hitos/datos/trazado-suelo.js): los prismas (src/hitos/prisma.js) levantarían pared en cada arista
 * interior, seis triángulos de siete que nunca se ven.
 */
import { Float32BufferAttribute } from 'three'
import { deTriangulos, TONO } from './piezas.js'
import { MAT } from './lienzo.js'

/** El triángulo girado de modo que su techo mire hacia arriba (el mismo sentido que usan los prismas). */
function haciaArriba(t) {
  const [[a0, b0], [a1, b1], [a2, b2]] = t
  return (a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0) < 0 ? t : [t[0], t[2], t[1]]
}

const clave = ([a, b]) => `${a},${b}`

export function suelo(p, { triangulos, alto, color = TONO.CAL, mat = MAT.LISO, soloCaraSuperior = false }) {
  if (!(alto > 0)) throw new Error(`suelo: el alto debe ser mayor que cero (vino ${alto})`)
  const girados = triangulos.map(haciaArriba)
  const aristas = soloCaraSuperior ? null : new Set(girados.flatMap((t) => t.map((v, i) => `${clave(v)}>${clave(t[(i + 1) % 3])}`)))
  const tris = []
  for (const t of girados) {
    tris.push(t.map(([a, b]) => [a, alto, b]))
    if (soloCaraSuperior) continue // rieles empotrados en la calzada
    for (let i = 0; i < 3; i++) {
      const [[a0, b0], [a1, b1]] = [t[i], t[(i + 1) % 3]]
      if (aristas.has(`${clave(t[(i + 1) % 3])}>${clave(t[i])}`)) continue // la comparte otro triángulo: va por dentro
      tris.push([[a0, 0, b0], [a1, alto, b1], [a0, alto, b0]], [[a0, 0, b0], [a1, 0, b1], [a1, alto, b1]])
    }
  }
  const g = deTriangulos(tris)
  // todos los vértices «al suelo»: con una rasante en el pintor (src/hitos/partes.js), cada uno va sobre el suelo dibujado
  g.setAttribute('suelo', new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1))
  p.geo(g, { color, mat })
}
