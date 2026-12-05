/**
 * Las vías de ferrocarril fuera de los patios (#273), como suelo: las que dibuja el plano de 1936 entre los patios de
 * src/hitos/datos/ferrocarriles.js y el borde de lo que se leyó, y las que dibuja el plano de Mestre de 1889. Con el mismo lecho que las vías de los patios (una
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
 *
 * En 1889, las cuatro «líneas férreas» que el texto del plano de Mestre hace partir de la ciudad, con el mismo trazo
 * ajedrezado de «Ferrocarril La Guaira a Caracas» (src/hitos/datos/ferrocarriles-vias-1889.js, que escribe
 * tools/geo/ferrocarriles_1889.py): la de La Guaira al noroeste; la del Gran Ferrocarril, del sur del patio de Caño
 * Amarillo al túnel de El Calvario y de su boca sur por El Guarataro hacia Antímano; la del Central al este, y la de El
 * Valle desde su estación junto al Puente de Hierro. Viven solo en 1889: las de 1911 no se leyeron.
 */
import { VIAS } from './ferrocarriles-vias.js'
import { VIAS_1889 } from './ferrocarriles-vias-1889.js'
import { lechoDeVia } from './ferrocarriles.js'
import { ALTO_SUELO_M, PIEDRA } from './trazado-suelo.js'

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (https://archive.org/details/WCWdb_18051)'
const CILENTO = 'Alfredo Cilento Sarli, Infraestructura petrolera y comunicaciones, siglos XIX y XX (Academia Nacional de la Ingeniería y el Hábitat): https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf'
const MORRISON_LG = 'Allen Morrison, «El ferrocarril La Guaira–Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html'
const MORRISON_TR = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025; también trata los ferrocarriles Central y Gran Ferrocarril): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'

/** El marco: la Plaza Bolívar (el origen del mundo, src/coords.js), con el eje al este. */
export const MARCO_LINEAS = Object.freeze({ x: 8968.2, y: 6839, eje: Object.freeze([1, 0]) })

/** Una losa de piedra con el lecho de unas vías, con su vida. */
const losa = (vias, nace, muere) => ({
  tipo: 'suelo', nace, muere, alto: ALTO_SUELO_M, color: PIEDRA,
  triangulos: vias.flatMap((via) => lechoDeVia(MARCO_LINEAS, via)),
})
/** Una línea de 1936: desde 1936 y sin muerte (sigue en 1946). */
const linea = (nombre) => losa(VIAS[nombre]['1936'], 5, 0)
/** Una línea de 1889: solo en la época de su plano (3; en 1911, 4, no se leyeron). */
const linea1889 = (nombre) => losa(VIAS_1889[nombre], 3, 4)

export const lineasFerrocarril = Object.freeze({
  // Nace en 1889, con las vías que dibuja el plano de Mestre; en 1911 no hay ninguna (ese plano no se leyó fuera de los
  // patios), y desde 1936 las de su plano. No muere: en 1946 las tres líneas de 1936 seguían tendidas.
  id: 'lineas-ferrocarril', nombre: 'Vías de ferrocarril fuera de los patios (1889 y 1936)', ...MARCO_LINEAS, nace: 3, muere: 0,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  partes: [
    linea('catia'), linea('calvario'), linea('sabana-grande'),
    linea1889('la-guaira'), linea1889('gran-ferrocarril'), linea1889('central'), linea1889('el-valle'),
  ],
  fuente: `${P89} (el texto «Datos generales»: «De la ciudad parten cuatro líneas férreas que van à la Guayra, Petare (Ferrocarril central), Antímano (Gran Ferrocarril de Venezuela), y El Valle»; el trazo ajedrezado de «Ferrocarril La Guaira a Caracas», que sale del patio de la «Estación» al noroeste hacia «La Guayra» y al sur hasta el Paseo El Calvario, lo cruza con dos líneas finas de trazos y sigue por la Pedrera de San Felipe y El Guarataro hasta el borde; el que sale de la «Estación» del Central hacia «Ferrocarril Central Petare →», y el que sale de la «Estación del Ferrocarril del Valle», junto al Puente de Hierro); ${P36} (el trazo ajedrezado de las vías: la de La Guaira, que baja por Catia junto al rótulo «Carretera Caracas–La Guaira», la que sube de Palo Grande por Potrerito hasta el pie de El Calvario y la del Central por Sabana Grande hasta el borde del dibujo); ${P46} (todavía dibuja las vías en Catia y, en Sabana Grande, una línea de trazos con el rótulo «Calle La Línea» sobre la traza del Central; leído reducido a 2 m por píxel, docs/rieles-evidencia.md); ${CILENTO} (el Gran Ferrocarril salía de la estación Caracas en Caño Amarillo, pasaba el túnel de El Calvario y seguía a Palo Grande y Antímano, p. 15); ${MORRISON_LG} (la línea de La Guaira no vuelve a operar tras las tormentas de 1951); ${MORRISON_TR} (el Central lleva tranvías eléctricos hasta Petare desde 1907 y quita la electrificación más allá de Sabana Grande en 1933)`,
  verificar: [
    'Cada vía es la línea media del signo del plano de 1936: el camino más oscuro del trazo negro entre puntos guía leídos a mano, comprobado encima del plano (docs/ferrocarriles-georreferencia.json). Donde la vía es doble (Catia, junto al río Caroata) se dibuja una sola, la del norte.',
    'El ancho del lecho (2,5 m) es el del signo de la vía en el plano de 1936, no una medida, como en los patios. No se dibujan rieles, durmientes, cambios, puentes, cruces a nivel ni estaciones intermedias.',
    'El túnel de El Calvario no se dibuja: entre el sur del patio de Caño Amarillo y el pie de El Calvario el plano no tiene vía. Dónde están sus bocas y cuánto mide no se pudo documentar; la vía del Gran Ferrocarril empieza donde el plano la empieza a dibujar.',
    'La vía de La Guaira se dibuja hasta el pie de la montaña, al norte de Catia; de ahí sube en curvas hasta el borde del plano y no se leyó. La del Gran Ferrocarril al oeste de Palo Grande, hacia Antímano, tampoco.',
    'En 1889 las vías son las que dibuja el plano de Mestre (src/hitos/datos/ferrocarriles-vias-1889.js): el camino más oscuro del trazo ajedrezado entre guías leídas a mano, donde lo pone el calce del plano (docs/ferrocarriles-georreferencia.json, «lineas1889»). El plano no rotula la vía que sale al sur del patio de Caño Amarillo: que sea la del Gran Ferrocarril es una inferencia. La sostienen el texto del plano, que cuenta entre las cuatro líneas la de «Antímano (Gran Ferrocarril de Venezuela)»; el signo, el mismo de la línea de La Guaira; el recorrido, el que Cilento da al Gran Ferrocarril (de la estación de Caño Amarillo por el túnel de El Calvario hacia Antímano); y el túnel mismo, que el plano dibuja bajo el Paseo El Calvario. Su primer tramo abre en 1890 (llega a Las Adjuntas en febrero): si en 1889 la vía estaba en obra o en servicio, el plano no lo dice.',
    'El túnel de 1889 no se dibuja: entre sus dos bocas (las barras que cierran el trazo ajedrezado, a 194 m en el calce del plano) no hay losa. La boca sur de 1889 queda unos 82 m al noreste de donde el plano de 1936 empieza a dibujar la vía; puede ser el calce, que tiene 7,8 m de residuo medio, o el sitio.',
    'La de El Valle (el Ferrocarril del Sur, a vapor desde 1883) se dibuja solo lo que el plano trae: de su estación junto al Puente de Hierro hasta el marco de la hoja. Las de La Guaira y del Central, hasta donde el plano termina el signo con la flecha o el rótulo; la del Gran Ferrocarril, hasta el borde del calce.',
    'En 1911 no hay vías fuera de los patios: el plano de Razetti no se leyó fuera de las estaciones, y el plano de 1946 (a 4 m por píxel) no deja leerlas. En 1946 sigue la geometría de 1936: la de La Guaira cierra en 1951 o 1952 y el Gran Ferrocarril corre hasta 1966; si en 1946 había servicio en la del Central, que deja de funcionar hacia 1947, no se sabe.',
    'La losa no retira manzanas ni casas: donde la vía cruza manzanas del sitio de 1936 y 1946 queda debajo de ellas (cuánto pisa de cada una, en docs/ferrocarriles-georreferencia.json, «medicion»).',
  ],
})

export const lineas = Object.freeze([lineasFerrocarril])
