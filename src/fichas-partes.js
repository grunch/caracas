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

const BLOQUES = import.meta.glob('./*-fichas.js')

/** Las fichas que comparten archivo con sus marcas (src/fichas-con-marcas.js), fuera de la entrada como ellas. */
const CON_MARCAS = () => import('./fichas-con-marcas.js')

/**
 * Las partes, en el formato que espera `crearFichas({ partes })`: funciones que devuelven una promesa de un
 * objeto id → ficha. La primera son las que comparten archivo con sus marcas; cada una de las demás, un bloque.
 * Cada parte pide su módulo al llamarla. `bloques`: ruta → () => import(ruta), lo que da import.meta.glob, y
 * `conMarcas`, el import() de src/fichas-con-marcas.js (los tests pasan los suyos).
 */
export function partesDeFichas(bloques = BLOQUES, conMarcas = CON_MARCAS) {
  return [() => conMarcas().then(fichasDelModulo), ...Object.values(bloques).map((cargar) => () => cargar().then(fichasDelModulo))]
}
