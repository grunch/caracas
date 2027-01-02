/**
 * Los hitos para el hilo de la página al abrir, sin su geometría ni sus huellas (src/hitos/livianos-lib.js; las
 * huellas, en src/hitos/huellas.js). En el servidor de desarrollo y en los tests se calculan de
 * src/hitos/datos/index.js; en el build, tools/rendimiento/hitos-livianos-vite.mjs pone en su lugar el mismo
 * resultado en JSON, y los datos de los hitos solo viajan a los workers.
 */
import { HITOS } from './datos/index.js'
import { livianoDe, seLeeAlAbrir, CAMPOS_AL_ABRIR } from './livianos-lib.js'

export const HITOS_LIVIANOS = Object.freeze(HITOS.filter(seLeeAlAbrir).map((h) => livianoDe(h, CAMPOS_AL_ABRIR)))
