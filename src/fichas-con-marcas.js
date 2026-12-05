/**
 * Las fichas que comparten archivo con sus marcas: cuatro src/*-datos.js exportan a la vez sus `MARCAS_…` (que
 * reúne src/marcas-datos.js) y sus `FICHAS_…`. Ni unas ni otras viajan en el JS de entrada (#422): el visor pide
 * este módulo con un import() (src/fichas-partes.js), y el build lo deja en el mismo bloque que las marcas.
 */
import { FICHAS_PUENTES_CRUCES } from './puentes-cruces-datos.js'
import { FICHAS_PUENTES_RESTANTES } from './puentes-restantes-datos.js'
import { FICHAS_CIUDAD_UNIVERSITARIA } from './ucv-1946-datos.js'
import { FICHAS_INDUSTRIA } from './industria-datos.js'

export const FICHAS_CON_MARCAS = Object.freeze({
  ...FICHAS_PUENTES_CRUCES, ...FICHAS_PUENTES_RESTANTES, ...FICHAS_CIUDAD_UNIVERSITARIA, ...FICHAS_INDUSTRIA,
})
