/**
 * El camino de Catia que el plano de Jesurún de 1843 dibuja fuera de la ciudad (#270), como suelo: una franja de
 * tierra a ras, con el mismo mecanismo que los caminos de 1889 (src/hitos/datos/caminos-1889.js). Vive solo en la
 * época de 1843: es lo que dibuja ese plano, no la vida del camino.
 *
 * La leyenda de 1843 enumera el «Camino de Catia» («id. de Catia») con el signo ȝ̃, una z con tilde. Ese signo está
 * en el dibujo al noroeste de la ciudad, en la punta de un punteado sencillo que baja al sureste, distinto de los
 * punteados de la cuadrícula proyectada, que corren todos casi de oeste a este. El eje es la línea que pasa por el
 * centro de cada trazo del punteado, leído sobre el plano calzado (fuentes/derivados/1843/calzado.tif); los píxeles
 * están en docs/caminos-1843.md. Empieza en el primer trazo junto al signo y termina en el último que el punteado
 * dibuja antes de juntarse con una línea de la cuadrícula, 11 m antes de la manzana que el sitio pone ahí en 1843
 * (U1772-0190, heredada del plano de 1772).
 */
import { MARCO_TRANVIAS, franjaDeEje } from './tranvias.js'
import { ALTO_SUELO_M, TIERRA } from './trazado-suelo.js'
import { ANCHO_CAMINO_M, SIN_ARBOLES_M, contornoDeEje } from './caminos-1889.js'
import { EPOCA, tramosDeVia } from '../../hidrografia-epocas.js'

const P43 = 'plano de Jesurún de 1843, facsímil de Müller & Stapler en la NYPL (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff)'

const congelar = (ejes) => Object.freeze(ejes.map((eje) => Object.freeze(eje.map(Object.freeze))))

/** El eje de 1843 del camino, en píxeles del mosaico de 1936 (docs/caminos-1843.md), como lo dibuja el plano. */
export const EJES_CAMINOS_1843 = Object.freeze({
  // del primer trazo junto al signo ȝ̃ al último antes de que el punteado se junte con la cuadrícula
  'camino-de-catia-1843': congelar([[
    [6588.5, 5099.7], [6883.6, 5480.3], [7008.1, 5622.9], [7086.7, 5698.0], [7196.4, 5788.1], [7264.3, 5824.9],
    [7380.1, 5861.9],
  ]]),
})

/** Los tramos del camino en 1843: el eje, cortado solo por el agua acreditada en 1843 (R10). */
export const TRAMOS_CAMINOS_1843 = congelar(Object.values(EJES_CAMINOS_1843).flat().flatMap((eje) => tramosDeVia(eje, EPOCA[1843])))

export const caminos1843 = Object.freeze({
  // Nace y muere con la época de 1843 (índice 2; 3 es 1889, cuya hoja no llega aquí con un camino propio).
  id: 'caminos-1843', nombre: 'Camino de Catia del plano de 1843', ...MARCO_TRANVIAS, nace: 2, muere: 3,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  sinArboles: TRAMOS_CAMINOS_1843.map((eje) => contornoDeEje(eje, ANCHO_CAMINO_M / 2 + SIN_ARBOLES_M)),
  partes: [{
    tipo: 'suelo', alto: ALTO_SUELO_M, color: TIERRA,
    triangulos: TRAMOS_CAMINOS_1843.flatMap((eje) => franjaDeEje(MARCO_TRANVIAS, eje, ANCHO_CAMINO_M)),
  }],
  fuente: `${P43} (la leyenda: «ȝ̃ id. de Catia», specs/auditoria-1843/leyenda.json; el dibujo: el signo ȝ̃ en la punta noroeste de un punteado sencillo que baja al sureste hasta juntarse con la cuadrícula)`,
  verificar: [
    'El eje pasa por el centro de los trazos del punteado del plano de 1843 calzado sobre el mosaico de 1936 (docs/caminos-1843.md). El error es el del calce (p90 18,27 m en 57 puntos de control), y aquí, fuera de la ciudad, puede ser mayor: no hay casas que lo amarren.',
    'El ancho (4 m) no es una medida: el plano dibuja el camino con una sola línea punteada, que no tiene ancho. Es el mismo núcleo con que el sitio dibuja los demás caminos.',
    'Se dibuja solo donde el punteado se distingue: desde el signo hasta que se junta con una línea de la cuadrícula proyectada. Más allá no se sabe si el camino sigue esa línea hasta la ciudad. Hacia el noroeste, más allá del signo, el plano calzado no dibuja el camino.',
    'La leyenda da el signo del camino de Catia como de lectura dudosa. Que este camino sea el «Viejo Camino del Oeste» de 1772, la carretera de La Guaira en obra o ninguno de los dos no está resuelto: el eje de 1772 (L1772-0076) corre más al sur (docs/caminos-avenidas-evidencia.md).',
  ],
})

export const caminosDe1843 = Object.freeze([caminos1843])
