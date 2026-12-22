// Lógica pura: los árboles que en una época quedan plantados en su agua (#977). El monte del valle nace a la orilla del
// agua de 1936; donde la época tiene cauces propios, algunos caen en medio. Solo cuenta el tronco: la copa de un árbol
// de ribera sí cuelga sobre la quebrada.
import { visibleEn } from '../src/epocas.js'
import { sinEpocas } from './arboles-vias-lib.mjs'

const cajaDe = (anillo) => anillo.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)],
  [Infinity, Infinity, -Infinity, -Infinity])

/** ¿Está (x, y) en alguno de los cuerpos [[contorno, ...huecos], …]? Par-impar por filas, con los lados ordenados en franjas. */
export function pruebaDeAgua(cuerpos, franja = 64) {
  const franjas = new Map()
  cuerpos.forEach((anillos, cuerpo) => anillos.forEach((anillo) => anillo.forEach(([ax, ay], k) => {
    const [bx, by] = anillo[(k + 1) % anillo.length]
    for (let f = Math.floor(Math.min(ay, by) / franja); f <= Math.floor(Math.max(ay, by) / franja); f++) {
      if (!franjas.has(f)) franjas.set(f, [])
      franjas.get(f).push([ax, ay, bx, by, cuerpo])
    }
  })))
  const cajas = cuerpos.map(([contorno]) => cajaDe(contorno))
  return (x, y) => {
    const dentro = new Set()
    for (const [ax, ay, bx, by, cuerpo] of franjas.get(Math.floor(y / franja)) ?? []) {
      if ((ay > y) === (by > y) || x >= ax + ((y - ay) * (bx - ax)) / (by - ay)) continue
      if (!dentro.delete(cuerpo)) dentro.add(cuerpo)
    }
    return [...dentro].some((c) => x >= cajas[c][0] && x <= cajas[c][2])
  }
}

/** [{ x, y (px), nace, muere, … }] → { arboles, retirados }: sin la época `epoca` los que tienen el tronco en el agua. */
export function retirarArbolesDelAgua(arboles, cuerpos, epoca) {
  const enAgua = pruebaDeAgua(cuerpos)
  let retirados = 0
  const quedan = arboles.flatMap((arbol) => {
    if (!visibleEn(arbol.nace, arbol.muere, epoca) || !enAgua(arbol.x, arbol.y)) return [arbol]
    retirados++
    return sinEpocas(arbol, 1 << epoca)
  })
  return { arboles: quedan, retirados }
}
