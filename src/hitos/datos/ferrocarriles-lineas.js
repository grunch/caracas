/**
 * Las vías de ferrocarril fuera de los patios (#273), como suelo: las que dibuja el plano de 1936 entre los patios de
 * src/hitos/datos/ferrocarriles.js y el borde de lo que se leyó. Con el mismo lecho que las vías de los patios (una
 * losa de piedra de 15 cm y 2,5 m de ancho que sigue el terreno): ni rieles, ni durmientes, ni cambios, ni puentes.
 *
 * Tres líneas, cada una una vía (src/hitos/datos/ferrocarriles-vias.js):
 * - «catia»: la de La Guaira, desde el norte del patio de Caño Amarillo por El Buen Consejo, el río Caroata y Catia,
 *   hasta el pie de la montaña, donde sube junto a la carretera a La Guaira;
 * - «calvario»: la del Gran Ferrocarril, desde donde el plano la empieza a dibujar al pie de El Calvario (la boca sur
 *   del túnel) por Potrerito y la calle Sucre hasta el patio de Palo Grande. Entre el sur del patio de Caño Amarillo y
 *   ese punto el plano no dibuja vía: es el túnel, y no se dibuja nada;
 * - «sabana-grande»: la del Central, desde el este de su patio por Sabana Grande hasta el borde del dibujo.
 *
 * Viven desde 1936 y siguen en 1946, como las de los patios.
 */
import { VIAS } from './ferrocarriles-vias.js'
import { lechoDeVia } from './ferrocarriles.js'
import { ALTO_SUELO_M, PIEDRA } from './trazado-suelo.js'

const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (https://archive.org/details/WCWdb_18051)'
const CILENTO = 'Alfredo Cilento Sarli, Infraestructura petrolera y comunicaciones, siglos XIX y XX (Academia Nacional de la Ingeniería y el Hábitat): https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf'
const MORRISON_LG = 'Allen Morrison, «El ferrocarril La Guaira–Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html'
const MORRISON_TR = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025; también trata los ferrocarriles Central y Gran Ferrocarril): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'

/** El marco: la Plaza Bolívar (el origen del mundo, src/coords.js), con el eje al este. */
export const MARCO_LINEAS = Object.freeze({ x: 8968.2, y: 6839, eje: Object.freeze([1, 0]) })

/** Una línea: la losa de su vía de 1936, desde 1936 y sin muerte (sigue en 1946). */
const linea = (nombre) => ({
  tipo: 'suelo', nace: 5, muere: 0, alto: ALTO_SUELO_M, color: PIEDRA,
  triangulos: VIAS[nombre]['1936'].flatMap((via) => lechoDeVia(MARCO_LINEAS, via)),
})

export const lineasFerrocarril = Object.freeze({
  // Nace en 1936: es el único plano en que se leyeron. No muere: en 1946 las tres líneas seguían tendidas.
  id: 'lineas-ferrocarril', nombre: 'Vías de ferrocarril fuera de los patios (1936)', ...MARCO_LINEAS, nace: 5, muere: 0,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  partes: [linea('catia'), linea('calvario'), linea('sabana-grande')],
  fuente: `${P36} (el trazo ajedrezado de las vías: la de La Guaira, que baja por Catia junto al rótulo «Carretera Caracas–La Guaira», la que sube de Palo Grande por Potrerito hasta el pie de El Calvario y la del Central por Sabana Grande hasta el borde del dibujo); ${P46} (todavía dibuja las vías en Catia y, en Sabana Grande, una línea de trazos con el rótulo «Calle La Línea» sobre la traza del Central; leído reducido a 2 m por píxel, docs/rieles-evidencia.md); ${CILENTO} (el Gran Ferrocarril salía de la estación Caracas en Caño Amarillo, pasaba el túnel de El Calvario y seguía a Palo Grande y Antímano, p. 15); ${MORRISON_LG} (la línea de La Guaira no vuelve a operar tras las tormentas de 1951); ${MORRISON_TR} (el Central lleva tranvías eléctricos hasta Petare desde 1907 y quita la electrificación más allá de Sabana Grande en 1933)`,
  verificar: [
    'Cada vía es la línea media del signo del plano de 1936: el camino más oscuro del trazo negro entre puntos guía leídos a mano, comprobado encima del plano (docs/ferrocarriles-georreferencia.json). Donde la vía es doble (Catia, junto al río Caroata) se dibuja una sola, la del norte.',
    'El ancho del lecho (2,5 m) es el del signo de la vía en el plano de 1936, no una medida, como en los patios. No se dibujan rieles, durmientes, cambios, puentes, cruces a nivel ni estaciones intermedias.',
    'El túnel de El Calvario no se dibuja: entre el sur del patio de Caño Amarillo y el pie de El Calvario el plano no tiene vía. Dónde están sus bocas y cuánto mide no se pudo documentar; la vía del Gran Ferrocarril empieza donde el plano la empieza a dibujar.',
    'La vía de La Guaira se dibuja hasta el pie de la montaña, al norte de Catia; de ahí sube en curvas hasta el borde del plano y no se leyó. La del Gran Ferrocarril al oeste de Palo Grande, hacia Antímano, tampoco.',
    'Solo el plano de 1936: las mismas líneas en 1889 y 1911 no se leyeron, y el plano de 1946 (a 4 m por píxel) no deja leerlas. En 1946 sigue la geometría de 1936: la de La Guaira cierra en 1951 o 1952 y el Gran Ferrocarril corre hasta 1966; si en 1946 había servicio en la del Central, que deja de funcionar hacia 1947, no se sabe.',
    'La losa no retira manzanas ni casas: donde la vía cruza manzanas del sitio de 1936 y 1946 queda debajo de ellas (cuánto pisa de cada una, en docs/ferrocarriles-georreferencia.json, «medicion»).',
  ],
})

export const lineas = Object.freeze([lineasFerrocarril])
