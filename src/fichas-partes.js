/**
 * Las fichas por partes, como las pide el visor (src/ficha-panel.js): cada src/*-fichas.js es un bloque propio
 * del build (vite lo parte solo, por el import.meta.glob), que el panel pide en reposo y une a medida que llega.
 * Así el texto histórico puede crecer sin un bloque único que lo frene: cada bloque tiene su tope
 * (`fichasParteKB`, tools/rendimiento/presupuesto.json) y uno que lo pase se parte en dos archivos.
 *
 * Para agregar fichas no se toca este archivo: basta con que el archivo se llame `src/<tema>-fichas.js` y
 * exporte `FICHAS_<TEMA>` (ver src/fichas-datos.js).
 */
import { fichasDelModulo } from './fichas.js'
import { FICHAS_PUENTES_CRUCES } from './puentes-cruces-datos.js'
import { FICHAS_PUENTES_RESTANTES } from './puentes-restantes-datos.js'
import { FICHAS_CIUDAD_UNIVERSITARIA } from './ucv-1946-datos.js'
import { FICHAS_INDUSTRIA } from './industria-datos.js'

/**
 * Las fichas que ya viajan en el JS de entrada porque comparten archivo con sus marcas (src/marcas-datos.js
 * importa esos cuatro módulos): pedirlas aparte no ahorraría nada.
 */
export const FICHAS_DE_LA_ENTRADA = Object.freeze({
  ...FICHAS_PUENTES_CRUCES, ...FICHAS_PUENTES_RESTANTES, ...FICHAS_CIUDAD_UNIVERSITARIA, ...FICHAS_INDUSTRIA,
})

const BLOQUES = import.meta.glob('./*-fichas.js')

/**
 * Las partes, en el formato que espera `crearFichas({ partes })`: funciones que devuelven (una promesa de) un
 * objeto id → ficha. La primera son las de la entrada; cada una de las demás pide su bloque al llamarla.
 * `bloques`: ruta → () => import(ruta), lo que da import.meta.glob (los tests pasan los suyos).
 */
export function partesDeFichas(bloques = BLOQUES) {
  return [() => FICHAS_DE_LA_ENTRADA, ...Object.values(bloques).map((cargar) => () => cargar().then(fichasDelModulo))]
}
