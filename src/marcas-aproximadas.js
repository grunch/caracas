/**
 * Los rótulos aproximados de cada época, leídos de los límites R9 (src/marcas-aproximadas-lib.js). En el build,
 * tools/rendimiento/marcas-aproximadas-vite.mjs lo reemplaza por la lista ya calculada.
 */
import { aproximadasDeLimites } from './marcas-aproximadas-lib.js'

const archivos = import.meta.glob('../specs/reglas/limites-*.json', { eager: true, import: 'marcas' })

export const APROXIMADAS = aproximadasDeLimites(Object.fromEntries(
  Object.entries(archivos).map(([ruta, marcas]) => [ruta.match(/limites-(\d+)\.json$/)[1], marcas])))
