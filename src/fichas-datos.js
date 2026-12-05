/**
 * Todas las fichas juntas: lo que el proyecto puede decir de cada lugar marcado, por época (formato en
 * src/fichas.js y specs/05). La clave es el id de la marca (src/marcas-datos.js). Este archivo no guarda textos:
 * los reúne de cada src/*-fichas.js (y de los cuatro *-datos.js cuyas fichas comparten archivo con sus marcas, en
 * src/fichas-con-marcas.js) solo para los tests. El sitio no lo importa: el visor (src/ficha-panel.js) y la vitrina
 * (src/edificios.js) piden cada bloque por separado con `partesDeFichas()` y los unen con `unirFichas()`, así
 * ningún bloque único crece sin tope.
 *
 * AGREGAR FICHAS: en el archivo `src/<tema>-fichas.js` de su tanda, `export const FICHAS_<TEMA> = Object.freeze({ … })`.
 * No hace falta ninguna línea más: el nombre basta para que entre aquí y en el sitio (import.meta.glob). Si un
 * bloque pasa del tope por bloque (`fichasParteKB`, tools/rendimiento/presupuesto.json), se parte en dos.
 *
 * Cada ficha:
 *   id: { textos: [[desde, 'párrafo'], …],   // desde = índice de época (1 = 1772 … 5 = 1936), en orden
 *         hoy: 'qué es hoy', dudas: 'lo que falta verificar' }
 *
 * De dónde sale cada frase: de lo que dibujan y rotulan los planos del catálogo (la leyenda numerada del de
 * 1889, los rótulos de los de 1911 y 1936), de las imágenes de fuentes/imagenes (sus fichas y el README) y de
 * las notas de las marcas y de los hitos. Lo que es conocimiento general de la historia de la ciudad, sin
 * cotejar todavía con una fuente del catálogo, no va en el texto como un hecho más: va en `dudas`, que la
 * ficha muestra como «Por verificar». `hoy` nombra lo que hay en el lugar en la ciudad actual.
 * La leyenda del plano de 1843 (Jesurún) está transcrita y cotejada en specs/auditoria-1843 (T81): se cita con su
 * letra. La del plano de 1772, no.
 * Un lugar sin entrada muestra la nota de su marca y la fuente de su nombre.
 */
import { fichasDelModulo, unirFichas } from './fichas.js'
import { FICHAS_CON_MARCAS } from './fichas-con-marcas.js'

const BLOQUES = import.meta.glob('./*-fichas.js', { eager: true })

export const FICHAS = unirFichas([FICHAS_CON_MARCAS, ...Object.values(BLOQUES).map(fichasDelModulo)])
