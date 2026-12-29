/**
 * El piso de los hitos bajo el caminante, sin DOM ni three.js: a qué altura se dibuja la plaza, el parque o el patio
 * que pisa (src/hitos/pisos.js). El material de los hitos los levanta sobre el terreno (src/hitos/material.js); si la
 * vista a pie siguiera el relieve, una persona de 1,70 m vería la Plaza Bolívar desde la altura de un niño, y en una
 * plaza en ladera quedaría bajo la losa.
 */
/** Lo que el material de los hitos levanta todo lo que dibuja (LEVANTE_M de src/hitos/material.js). */
export const SOBRE_PISO_M = 0.12
const CELDA_M = 20
const clave = (i, j) => `${i},${j}`
const enPie = ({ nace, muere }, epoca) => nace <= epoca && !(muere && muere <= epoca)

/** ¿El punto (a, b) está dentro del polígono [[a, b]…]? */
function dentroDe(poligono, a, b) {
  let adentro = false
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [[a0, b0], [a1, b1]] = [poligono[i], poligono[j]]
    if ((b0 > b) !== (b1 > b) && a < ((a1 - a0) * (b - b0)) / (b1 - b0) + a0) adentro = !adentro
  }
  return adentro
}

/** Los polígonos de un piso, del marco de su hito a metros del mundo: [[x, z]…], con su piso y su ancla. */
function enElMundo(piso, aMundo) {
  const { x, y, eje } = piso.marco
  const ancla = aMundo(x, y)
  const largo = Math.hypot(...eje)
  const [ux, uz] = [eje[0] / largo, eje[1] / largo]
  return piso.poligonos.map((poligono) => ({
    alto: piso.alto, apoyo: piso.apoyo, ancla,
    poligono: poligono.map(([a, b]) => [ancla.x + a * ux - b * uz, ancla.z + a * uz + b * ux]),
  }))
}

/**
 * Los pisos en pie en la `epoca`, repartidos en celdas para preguntar en cada cuadro. `suelo(x, z)`: el relieve que se
 * dibuja; `dibujado(x, z)`: el suelo con la malla de la hoja. → { alturaEn(x, z) }: la altura del piso más alto que hay
 * en ese punto, o null si no hay ninguno.
 */
export function crearPisos(pisos, { epoca, aMundo, suelo, dibujado = suelo }) {
  const celdas = new Map()
  for (const pieza of pisos.filter((p) => enPie(p, epoca)).flatMap((p) => enElMundo(p, aMundo))) {
    const [xs, zs] = [pieza.poligono.map(([x]) => x), pieza.poligono.map(([, z]) => z)]
    for (let i = Math.floor(Math.min(...xs) / CELDA_M); i <= Math.floor(Math.max(...xs) / CELDA_M); i++) {
      for (let j = Math.floor(Math.min(...zs) / CELDA_M); j <= Math.floor(Math.max(...zs) / CELDA_M); j++) {
        if (!celdas.has(clave(i, j))) celdas.set(clave(i, j), [])
        celdas.get(clave(i, j)).push(pieza)
      }
    }
  }
  const cota = {
    relieve: (_, x, z) => suelo(x, z),
    ancla: ({ ancla }, x, z) => Math.max(suelo(ancla.x, ancla.z), suelo(x, z)),
    dibujado: (_, x, z) => dibujado(x, z),
  }
  return Object.freeze({
    alturaEn(x, z) {
      const aqui = (celdas.get(clave(Math.floor(x / CELDA_M), Math.floor(z / CELDA_M))) ?? []).filter((p) => dentroDe(p.poligono, x, z))
      if (!aqui.length) return null
      return Math.max(...aqui.map((p) => cota[p.apoyo](p, x, z) + p.alto)) + SOBRE_PISO_M
    },
  })
}
