/**
 * Las huellas de los hitos: qué techos y árboles quita cada uno, con su id y su vida (src/hitos/livianos-lib.js). Solo hacen
 * falta cuando llegan las casas y los árboles, así que no van en el JS de entrada: src/main.js pide este módulo con
 * import() al arrancar y baja mientras tanto. En el build, tools/rendimiento/hitos-livianos-vite.mjs lo reemplaza
 * por el mismo resultado en JSON, sin src/hitos/datos/.
 */
import { HITOS } from './datos/index.js'
import { livianoDe, CAMPOS_CON_HUELLAS } from './livianos-lib.js'

export const HITOS_CON_HUELLAS = Object.freeze(HITOS.map((h) => livianoDe(h, CAMPOS_CON_HUELLAS)))
