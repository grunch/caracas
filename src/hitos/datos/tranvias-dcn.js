/** Recorridos de Cilento y de Sosa sobre las calles del DCN (#274). Las líneas se dibujan una vez
 * por calle compartida, sin repetir el tramo Gradillas–Jesuitas de La Pastora.
 * Los desvíos nombrados indican calles, no la separación de los dos rieles.
 * Evidencias y extremos provisionales en docs/tranvias-dcn.md.
 */
import { HIERRO, MARCO_TRANVIAS, encadenar, rielesElectricos } from './tranvias.js'
import { ALTO_SUELO_M } from './trazado-suelo.js'
import { ESQUINAS_LA_PASTORA } from './tranvia-la-pastora.js'
import { CIERRAN_ANTES_DE_1946, ejesSosa } from './tranvias-red-1936.js'

const { gradillas, laTorre, jesuitas } = ESQUINAS_LA_PASTORA
const salvador = [9838.7, 7134.2]
const coliseo = [9786, 7396]
const perico = [10306.1, 7513.7]
const monjas = [8846, 6914]
const jesus = [7158, 8061]

export const ejesDCN = Object.freeze({
  // El primer cruce hacia el norte es Tienda Honda (#358). La vía acaba junto al hospital.
  // Junto al Panteón va entre la línea de la cuadra y la planta del hito, que entra unos 5 m en la calle del plano.
  vargas: [jesuitas.px, [9244.3, 5976], [9292, 5718], [9300.5, 5672.1], [9308, 5624.7], [9315, 5600], [9324, 5556],
    [9340, 5480], [9354.5, 5400], [9356.6, 5374.4], [9362, 5318], [9371.6, 5249], [9380.8, 5189], [9387, 5172],
    [9394.9, 5148.4], [9401.5, 5113.5], [9410.6, 5064.3], [9413.2, 5046], [9488, 4681.8], [9526.6, 4465.4]],
  // Parque Carabobo, Nuevo Circo y Puente de Hierro. El paradero de El Valle
  // entre Cují y Salvador de León ya pertenece a este tramo.
  este: [laTorre.px, [9347.7, 6805.5], [9608.4, 6850.6], [9881, 6901], salvador, coliseo],
  regreso: [salvador, [9559, 7070], [9301, 7011], gradillas.px],
  parque: [coliseo, [10038, 7459], perico, [10418.5, 7537.8], [10516.4, 7558], [10623.8, 7579.3], [10739.1, 7604.1],
    [10856.6, 7628.4], [10970.4, 7650.5]],
  circo: [perico, [10262, 7783.9], [10226, 7960]],
  hierro: [coliseo, [9734.5, 7656.6], [9641.5, 7933.8], [9597.5, 8193.7],
    [9552.5, 8522], [9522.9, 8809.9], [9485.4, 9070.8], [9448, 9371]],
  // Avenida Sur hasta Las Piedras. El origen hasta Monjas también sirve al oeste.
  sur: [gradillas.px, monjas, [8798, 7182], [8789.4, 7220.5], [8780.1, 7269.1], [8767.8, 7327.9], [8757.7, 7368.9],
    [8744.8, 7446.6], [8737.4, 7479.7], [8700.1, 7668.1], [8691.7, 7711], [8898, 7754], [8846, 8024],
    [8781, 8379.5], [8733, 8647.5], [8681, 8921.5], [8635.1, 9188.3]],
  oeste: [monjas, [8581.6, 6865.4], [8518, 7127], [8472.8, 7391.1], [8405.9, 7644.1],
    [8366, 7922.8], [8116, 7859], [7823.5, 7796], [7760.2, 7778], [7690.5, 7759.9], [7597.5, 7736.1], [7565, 7732],
    [7539.9, 7746.9], [7511.5, 7769], [7465.8, 7804.4], [7418.4, 7841.2], [7371.5, 7878.7], [7333.6, 7909.8],
    [7300, 7936], [7260.6, 7966.7], [7197.3, 8015.7], [7167, 8041], jesus],
  // Los frentes a ambos lados de la calle fijan el eje. Perfiles en docs/tranvias-dcn.md.
  paloGrande: [jesus, [7100, 8088.5], [7025, 8139], [6975, 8165], [6948, 8178],
    [6880, 8212], [6825, 8243], [6775, 8271], [6700, 8308], [6650, 8341.5], [6575, 8391],
    [6550, 8412], [6525, 8440], [6475, 8507], [6450, 8536], [6350, 8615.5], [6275, 8672],
    [6230, 8695], [6175, 8723.5], [6125, 8741.75], [6075, 8755], [5975, 8779.5], [5900, 8798], [5820, 8816]],
  paraiso: [jesus, [7157.9, 8084.8], [7150.7, 8120.1], [7141.4, 8167.1], [7121.7, 8261.1], [7111.9, 8308.1],
    [7104.6, 8344.5], [7091.5, 8444.4], [7083.7, 8503.9], [7074.6, 8575.3], [7064.8, 8634.6], [7009, 9132], [6995, 9272]],
  ...ejesSosa,
})

const franja = eje => rielesElectricos(MARCO_TRANVIAS, eje)
// Los ejes que siguen a otro sin desvío se dibujan seguidos (encadenar): oeste con paloGrande en Jesús y regreso con sur
// en Las Gradillas. En El Coliseo nacen dos ramales y no se une.
const parte = (ejes, muere) => ({
  tipo: 'suelo', soloCaraSuperior: true, alto: ALTO_SUELO_M, color: HIERRO, nace: 5, muere,
  triangulos: encadenar(ejes).flatMap(franja),
})
const cierra = nombre => CIERRAN_ANTES_DE_1946.includes(nombre)
const ejes = filtro => Object.entries(ejesDCN).filter(([nombre]) => filtro(nombre)).map(([, eje]) => eje)
export const tranviasDCN = Object.freeze({
  id: 'tranvias-dcn', nombre: 'Red de tranvías eléctricos (1936 y 1946)',
  ...MARCO_TRANVIAS, nace: 5, muere: 0, planta: [], transitable: true,
  partes: [parte(ejes(n => !cierra(n)), 0), parte(ejes(cierra), 6)],
  fuente: 'Alfredo Cilento Sarli, 2021, Tranvías hacia el Norte y hacia el Sur, https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5. Ramón Sosa B., Plano de Caracas monumental, hacia 1936-1937, https://collections.lib.uwm.edu/digital/collection/agdm/id/24440. Ricardo Razetti, Plano de Caracas, 1919 (línea del Matadero), fuentes/mapas/1919-umn-plano-de-caracas. Callejero DCN de 1936 https://archive.org/details/WCWdb_18053. Allen Morrison, https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html.',
  verificar: [
    'Cilento no fecha cada recorrido. El DCN fija las calles. El trazado de 1936 es probable y su continuidad en 1946 es provisional.',
    'El plano de Sosa es una vista pictórica de entre julio de 1936 y octubre de 1937. Dice por qué calles iban las líneas, no la posición de los rieles, que se ponen en el centro de la calle del DCN. No se dibujan el túnel de Roca Tarpeya ni la vía a El Valle más allá de El Rincón.',
    'Catia pasó a trolebús en 1938 y San José a autobús hacia el mismo año, según Morrison, que en San José lo deduce de una postal. El Paraíso cerró en 1941. En 1946 se mantiene el tramo común hasta Jesús por la línea de Palo Grande.',
    'No se sitúan cambios ni terminales exactos sin evidencia localizable. Los postes van solo donde una postal los muestra (src/hitos/datos/tendido-tranvia.js). Los límites de cada eje se explican en docs/tranvias-dcn.md.',
  ],
})
