/**
 * De las filas de datos (src/marcas-datos.js) a las marcas que dibuja la capa. Aparte de src/marcas.js, la lógica de
 * cada cuadro, para que viaje con los datos (src/marcas-del-mapa.js) y no en el JS de entrada.
 */
import { PRIMERA_EPOCA } from './epocas.js'

const RADIO_M = 30

/** Los nombres de una fila como lista ordenada [{ desde, nombre, nota }]. */
export function nombresDe(f, nace) {
  const lista = f.nombres ?? [[nace, f.nombre, f.nota]]
  return lista.map(([desde, nombre, nota]) => Object.freeze({ desde, nombre, nota: nota ?? f.nota ?? '' }))
}

/**
 * Filas de datos → marcas listas para dibujar: posición en metros del mundo, vida y nombres resueltos.
 * Las que apuntan a un hito (`hito`) toman de él la posición y, si no traen la suya, la época en que nace.
 * `aproximada` ({ [época]: aviso }): en cuáles el punto no señala un edificio dibujado (src/marcas-del-mapa.js, #979).
 */
export function normalizarMarcas(filas, { hitos = [], coords }) {
  const porId = new Map(hitos.map((h) => [h.id, h]))
  return Object.freeze(filas.map((f, orden) => {
    const hito = f.hito ? porId.get(f.hito) : null
    if (f.hito && !hito) throw new Error(`marca ${f.id}: hito desconocido "${f.hito}"`)
    const [px, py] = [f.x ?? hito?.x, f.y ?? hito?.y]
    const nace = f.nace ?? hito?.nace ?? PRIMERA_EPOCA
    const { x, z } = coords.aMundo(px, py)
    return Object.freeze({
      id: f.id, orden, px, py, x, z, nace, naceHito: hito?.nace ?? nace, muere: f.muere ?? 0, nivel: f.nivel,
      alto: f.alto ?? 0, radio: f.radio ?? RADIO_M, hito: f.hito ?? null,
      nombres: Object.freeze(nombresDe(f, nace)), fuente: f.fuente, dudas: f.dudas ?? '',
      aproximada: f.aproximada,
    })
  }))
}
