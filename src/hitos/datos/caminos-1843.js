import { MAT } from '../lienzo.js'
/**
 * Los caminos de Catia y de Sabana Grande que el plano de Jesurún de 1843 dibuja fuera de la ciudad (#270), como
 * suelo: franjas de tierra a ras, con el mismo mecanismo que los caminos de 1889 (src/hitos/datos/caminos-1889.js).
 * Viven solo en la época de 1843: es lo que dibuja ese plano, no la vida de los caminos.
 *
 * La leyenda de 1843 enumera el «Camino de Catia» («id. de Catia») con el signo ȝ̃, una z con tilde. Ese signo está
 * en el dibujo al noroeste de la ciudad, en la punta de un punteado sencillo que baja al sureste, distinto de los
 * punteados de la cuadrícula proyectada, que corren todos casi de oeste a este. El eje es la línea que pasa por el
 * centro de cada trazo del punteado, leído sobre el plano calzado (fuentes/derivados/1843/calzado.tif); los píxeles
 * están en docs/caminos-1843.md. Empieza en el primer trazo junto al signo y termina en el último que el punteado
 * dibuja antes de juntarse con una línea de la cuadrícula, 11 m antes de la manzana que el sitio pone ahí en 1843
 * (U1772-0190, heredada del plano de 1772).
 *
 * La leyenda enumera el «Camino de Sabana Grande» con la letra y. La y está en el borde este del dibujo, junto al camino
 * que sale de la Alcabala de Candelaria (x) y cruza el Anauco por su puente (f). Ese camino, al este del cauce, queda
 * fuera del recorte calzado: el eje es el medio de sus dos líneas, leído en el facsímil y llevado al mosaico con el calce
 * del plano, y se dibuja solo donde el plano de Mestre de 1889 (calzado aparte) pone el mismo camino a menos del error
 * del calce de 1843 (docs/caminos-1843.md).
 *
 * El camino de La Vega (la +) es la banda blanca que sale de San Juan al oeste-suroeste. Se dibuja solo su tramo dentro
 * del recorte calzado; las manzanas heredadas de 1772 que lo tapaban se abren (tools/claros-viales.mjs).
 */
import { MARCO_TRANVIAS, franjaDeEje } from './tranvias.js'
import { ALTO_SUELO_M, TIERRA } from './trazado-suelo.js'
import { ANCHO_CAMINO_M, SIN_ARBOLES_M, contornoDeEje } from './caminos-1889.js'
import { EPOCA, tramosDeVia } from '../../hidrografia-epocas.js'
import { damero1843SinArboles } from './calles-jesurun.js'
import { MARCAS_CAMINOS_1843 } from '../../caminos-datos.js'

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P43 = 'plano de Jesurún de 1843, facsímil de Müller & Stapler en la NYPL (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff)'

const congelar = (ejes) => Object.freeze(ejes.map((eje) => Object.freeze(eje.map(Object.freeze))))

/** El eje de 1843 de cada camino, en píxeles del mosaico de 1936 (docs/caminos-1843.md), como lo dibuja el plano. */
export const EJES_CAMINOS_1843 = Object.freeze({
  // del primer trazo junto al signo ȝ̃ al último antes de que el punteado se junte con la cuadrícula
  'camino-de-catia-1843': congelar([[
    [6588.5, 5099.7], [6883.6, 5480.3], [7008.1, 5622.9], [7086.7, 5698.0], [7196.4, 5788.1], [7264.3, 5824.9],
    [7380.1, 5861.9],
  ]]),
  // del primer perfil al este del puente de Anauco al último que el plano de 1889 confirma, unos 50 m antes del marco
  'camino-de-sabana-grande-1843': congelar([[
    [11612.0, 7251.2], [11956.0, 7315.8], [12058.2, 7338.5], [12192.6, 7377.0], [12472.1, 7434.3], [12605.5, 7475.9],
    [12657.4, 7499.4], [12732.8, 7546.3],
  ]]),
  // la banda blanca del camino de la +, del borde del recorte calzado (x 6202) a la boca de la cuadrícula
  'camino-de-la-vega-1843': congelar([[
    [6201.7, 8546.7], [6257.4, 8536], [6358.5, 8504.6], [6475.8, 8454], [6516.3, 8441.7], [6610.7, 8386.6],
    [6725.3, 8301.5],
  ]]),
})

/** Los tramos de los caminos en 1843: el eje, cortado solo por el agua acreditada en 1843 (R10). */
export const TRAMOS_CAMINOS_1843 = congelar(Object.values(EJES_CAMINOS_1843).flat().flatMap((eje) => tramosDeVia(eje, EPOCA[1843])))

export const caminos1843 = Object.freeze({
  // Nace y muere con la época de 1843 (índice 2; 3 es 1889, cuya hoja no llega aquí con un camino propio).
  id: 'caminos-1843', nombre: 'Caminos de salida del plano de 1843', ...MARCO_TRANVIAS, nace: 2, muere: 3,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  // (x, y) es el origen del trazado, en la Plaza Bolívar: el buscador lleva a cada camino, al punto de su marca
  enBuscador: Object.freeze(MARCAS_CAMINOS_1843.map(({ id, x, y, nombres: [[, nombre]] }) => Object.freeze({ id, nombre, x, y }))),
  sinArboles: [...TRAMOS_CAMINOS_1843.map((eje) => contornoDeEje(eje, ANCHO_CAMINO_M / 2 + SIN_ARBOLES_M)), ...damero1843SinArboles],
  partes: [{
    tipo: 'suelo', alto: ALTO_SUELO_M, mat: MAT.CAMINO, color: TIERRA,
    triangulos: TRAMOS_CAMINOS_1843.flatMap((eje) => franjaDeEje(MARCO_TRANVIAS, eje, ANCHO_CAMINO_M)),
  }],
  fuente: `${P43} (la leyenda: «ȝ̃ id. de Catia», «y Camino de Sabana Grande» y «+ id. de la Vega», specs/auditoria-1843/leyenda.json; el dibujo: el signo ȝ̃ en la punta noroeste de un punteado sencillo que baja al sureste hasta juntarse con la cuadrícula, y la y en el borde este, junto al camino de dos líneas que sale del puente de Anauco); ${P89} (el mismo camino al este del Anauco, para confirmar el calce de 1843 fuera de su recorte)`,
  verificar: [
    'El eje de Catia pasa por el centro de los trazos del punteado del plano de 1843 calzado sobre el mosaico de 1936 (docs/caminos-1843.md). El error es el del calce (p90 18,27 m en 57 puntos de control), y aquí, fuera de la ciudad, puede ser mayor: no hay casas que lo amarren.',
    'El ancho (4 m) no es una medida: el plano dibuja el camino de Catia con una sola línea punteada, que no tiene ancho, y el de Sabana Grande con dos líneas a unos 11 m, que es su signo. Es el mismo núcleo con que el sitio dibuja los demás caminos.',
    'Se dibuja solo donde el punteado se distingue: desde el signo hasta que se junta con una línea de la cuadrícula proyectada. Más allá no se sabe si el camino sigue esa línea hasta la ciudad. Hacia el noroeste, más allá del signo, el plano calzado no dibuja el camino.',
    'El camino de Sabana Grande queda fuera del recorte calzado de 1843 y de sus puntos de control (el más oriental está en x 10994): su eje es una extrapolación del calce. Se dibuja solo hasta donde el plano de 1889 pone el mismo camino a menos de 18,27 m (el p90 del calce de 1843); en los últimos 50 m antes del marco el dibujo de 1843 se curva al sureste y se aparta más (docs/caminos-1843.md).',
    'El puente de Anauco (f) y el cauce no se dibujan: la franja empieza en el primer perfil al este del puente, unos 43 m después de donde termina la salida de la Alcabala de Candelaria.',
    'El camino de La Vega se dibuja solo dentro del recorte calzado de 1843 (x 6202 a 6725). La + que lo nombra está unos 540 m más al oeste, donde ningún punto de control sostiene el calce. El eje es el medio de la banda blanca que el plano deja entre las manzanas (docs/caminos-1843.md).',
    'La leyenda da el signo del camino de Catia como de lectura dudosa. Que este camino sea el «Viejo Camino del Oeste» de 1772, la carretera de La Guaira en obra o ninguno de los dos no está resuelto: el eje de 1772 (L1772-0076) corre más al sur (docs/caminos-avenidas-evidencia.md).',
  ],
})

export const caminosDe1843 = Object.freeze([caminos1843])
