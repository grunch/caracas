/**
 * La medida de tools/techos-en-agua-1772.mjs, sin efectos (#977): cuánto techo de cada casa cae en el agua. Se muestrea
 * con la misma grilla que la puerta de la calzada (tools/techos-en-calzada-1772-lib.mjs).
 */
import { dentro } from './techos-en-calzada-1772-lib.mjs'

/** Map techo → m² en el agua. `triangulos`: [{ techo, puntos (px) }]; `enAgua(x, y)`, en px; `metro`: m por px. */
export function metrosEnAgua(triangulos, enAgua, { metro, paso = 0.5 }) {
  const d = paso / metro
  const muestras = new Map() // techo → celdas contadas: los triángulos de un techo comparten aristas
  for (const { techo, puntos } of triangulos) {
    const xs = puntos.map((p) => p[0]), ys = puntos.map((p) => p[1])
    for (let i = Math.floor(Math.min(...xs) / d); (i + 0.5) * d < Math.max(...xs); i++) {
      for (let j = Math.floor(Math.min(...ys) / d); (j + 0.5) * d < Math.max(...ys); j++) {
        const [x, y] = [(i + 0.5) * d, (j + 0.5) * d]
        if (!dentro(x, y, puntos) || !enAgua(x, y)) continue
        if (!muestras.has(techo)) muestras.set(techo, new Set())
        muestras.get(techo).add(`${i},${j}`)
      }
    }
  }
  return new Map([...muestras].map(([techo, celdas]) => [techo, celdas.size * paso * paso]))
}
