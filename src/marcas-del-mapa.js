/**
 * Las marcas como las pide el visor (src/main.js), en un solo import(): normalizadas desde las filas de
 * src/marcas-datos.js, con las épocas en que su ubicación es aproximada y lo que la ficha dice de eso
 * (src/marcas-aproximadas.js, #979). No va en marcas-datos.js porque ese módulo también lo leen las herramientas de
 * Node, sin Vite.
 */
import { MARCAS } from './marcas-datos.js'
import { APROXIMADAS } from './marcas-aproximadas.js'
import { normalizarMarcas } from './marcas-filas.js'

/** Qué carteles están tapados: viaja en este mismo bloque, fuera del JS de entrada. */
export { vigilarTapadas } from './marcas-tapadas.js'

const FILAS = MARCAS.map((f) => (APROXIMADAS[f.id] ? { ...f, aproximada: APROXIMADAS[f.id] } : f))

/** `hitos` y `coords`: los de normalizarMarcas (src/marcas-filas.js). */
export const marcasDelMapa = (contexto) => normalizarMarcas(FILAS, contexto)
