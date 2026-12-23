/**
 * Las líneas de tranvía de caballos de 1889 (#274): la línea negra de trazo y punto que el plano de Mestre dibuja en el
 * medio de algunas calles, con dos rieles separados por 750 mm según la trocha de ambas compañías.
 * El ancho de cabeza es gráfico. En 1889 no hay
 * postes ni catenaria: la tracción es animal (el primer servicio eléctrico es de 1907).
 *
 * Que esa línea sea el tranvía es una inferencia: la leyenda del plano no la nombra. La sostienen el propio plano (su
 * texto cuenta «cinco líneas de tranvías» y la línea pasa frente al edificio 40, «Tranvías Bolívar») y las fuentes
 * escritas (llega a las estaciones de La Guaira y del Central, sale hacia Palo Grande y hacia el Puente de Hierro, como
 * las líneas que Morrison da a las dos empresas, y sube a La Pastora por el zigzag que describe Cilento). El detalle, en
 * docs/rieles-evidencia.md y docs/tranvias-1889-georreferencia.json.
 *
 * Los ejes salen de src/hitos/datos/tranvias-vias-1889.js (los escribe tools/geo/tranvias_1889.py). Vive solo en la
 * época de 1889, como la de 1911 vive solo en la suya: es la red de un plano, no la vida de las líneas.
 */
import { EJES_1889 } from './tranvias-vias-1889.js'
import { HIERRO, MARCO_TRANVIAS, rielesDeTrocha, encadenar } from './tranvias.js'
import { ALTO_SUELO_M } from './trazado-suelo.js'

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const MORRISON = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'
const CILENTO = 'Alfredo Cilento Sarli, «Caminos de hierro en Venezuela siglos XIX-XX. Ferrocarriles y tranvías», Tribuna del Investigador 22 (1-2), 2021: https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5'

export const tranvias1889 = Object.freeze({
  // Nace y muere con la época de 1889 (índice 3; 4 es 1911, que tiene su propia red).
  id: 'tranvias-1889', nombre: 'Líneas de tranvía de caballos (1889)', ...MARCO_TRANVIAS, nace: 3, muere: 4,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  partes: [{
    tipo: 'suelo', soloCaraSuperior: true, alto: ALTO_SUELO_M, color: HIERRO,
    triangulos: encadenar(EJES_1889['1889']).flatMap((eje) => rielesDeTrocha(MARCO_TRANVIAS, eje, 0.75)),
  }],
  fuente: `Hechos Criollos (https://hechoscriollos.com/tranvias-en-venezuela/, 750 mm para ambas compañías), ${P89} (la línea negra de trazo y punto en el medio de las calles, que la leyenda no nombra; el texto «Datos generales»: «La locomoción urbana de las personas se hace por medio de un buen servicio de coches y de cinco líneas de tranvías que van á los extremos de la ciudad»; la lista de edificios: «39 Tranvías de Caracas» y «40 Tranvías Bolívar», y la línea pasa frente al 40); ${MORRISON} (el Tranvía Caracas, de la Plaza Bolívar a Palo Grande desde 1882 y después al Puente de Hierro; el Tranvía Bolívar, de la Plaza Bolívar a la estación del ferrocarril de La Guaira en 1885 y a la del Central en 1886); ${CILENTO} (el tranvía de La Pastora: de Jesuitas dos cuadras al oeste hasta Altagracia y dos al norte hasta Caja de Agua, hasta El Guanábano y Los Amadores)`,
  verificar: [
    'Que la línea negra de trazo y punto sea el tranvía es una inferencia: la leyenda del plano de 1889 no tiene signo de tranvía. La sostienen el texto del plano, el edificio 40 («Tranvías Bolívar») junto a la línea y los recorridos que dan Morrison y Cilento (docs/rieles-evidencia.md).',
    'Los ejes salen de unas guías leídas a ojo y corridas hasta el trazo y punto del plano calzado (tools/geo/tranvias_1889.py); donde la línea roja de las parroquias lo tapa, hasta esa línea roja; donde no hay ninguno de los dos, quedan en la guía. Quedan donde los pone el calce del plano, salvo donde el eje caía en una manzana de 1889: ahí se corrió hasta 8 m hacia la calle o se cortó (docs/tranvias-1889-georreferencia.json).',
    'Trocha de 750 mm. La cabeza de 7 cm se estima para el dibujo. No se reconstruyen cambios ni durmientes y en 1889 no hay postes ni catenaria.',
    'El plano no dice qué empresa explotaba cada línea, ni dónde estaba la cochera 39 (Tranvías de Caracas); el tramo de Palo Grande sigue fuera de la hoja, al oeste.',
  ],
})
