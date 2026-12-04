/**
 * El paseo de El Calvario como lo dibuja cada plano (#436): los caminos y la explanada de tierra, los jardines de
 * césped y la escalinata de piedra. Es **solo suelo**, como los parques de #265: una losa de 15 cm que sigue el
 * terreno (la parte `suelo`, src/hitos/suelo.js). La capilla de Lourdes y el Arco de la Federación ya son hitos
 * (src/hitos/datos/calvario.js); las estatuas no se levantan, porque ninguna fuente da sus medidas.
 *
 * Cada época lleva el trazado de su plano, leído con tools/geo/calvario_paseo.py (src/hitos/datos/calvario-paseo-trazado.js):
 * - 1889, el de Mestre: caminos en zigzag, la explanada, los jardines redondos de la cima y el abanico de la escalinata.
 *   El cerro está mal calzado en ese plano (la capilla queda 25 m corrida): se lleva al mosaico con una semejanza
 *   ajustada a cuatro puntos del cerro.
 * - 1911, el de Razetti: otros caminos en zigzag, la explanada de la cima y el abanico del este. También corrido
 *   (la capilla, 25 m): se lleva con una afín ajustada a los mismos cuatro puntos.
 * - 1936, el DCN: solo los jardines (su verde) y las escalinatas (el abanico rotulado «Escalinatas» y dos rayados
 *   chicos). Los caminos no se dibujan: el plano los traza con líneas grises sueltas, iguales a las de los taludes.
 * - 1946, el DCN: los caminos blancos sobre el amarillo del parque y el abanico del este.
 * Lo que cae en la capilla, en el arco o en una manzana de la época se recorta. Las cifras están en
 * docs/calvario-paseo-georreferencia.json.
 */
import { PIEDRA, TIERRA, CESPED, MAT_JARDIN, ALTO_SUELO_M, sueloDeCapa } from './trazado-suelo.js'
import { PASEO_1889, PASEO_1911, PASEO_1936, PASEO_1946 } from './calvario-paseo-trazado.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre, https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti, https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (el escaneo base, https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn, https://archive.org/details/WCWdb_18051)'
const ALMANDOZ = 'Arturo Almandoz Marte, «Retratos, hitos y bastidores: obras públicas e impresiones viajeras en la Caracas guzmancista, I», El Archivo (2021): https://elarchivo.org/retratos-hitos-y-bastidores-obras-publicas-e-impresiones-viajeras-en-la-caracas-guzmancista-i/'

export { ALTO_SUELO_M }

/** El marco del hito: la capilla de Lourdes, con el eje al este (a hacia el este, b hacia el sur, en metros). */
export const MARCO_PASEO = Object.freeze({ x: 7370, y: 6990, eje: Object.freeze([1, 0]) })

/** Cada época con su trazado: [nace, muere, trazado] (muere 0: sigue hasta la última época). */
export const ETAPAS_PASEO = Object.freeze([[3, 4, PASEO_1889], [4, 5, PASEO_1911], [5, 6, PASEO_1936], [6, 0, PASEO_1946]])
const ESTILO = Object.freeze({ caminos: { color: TIERRA }, jardines: { color: CESPED, mat: MAT_JARDIN }, escalinata: { color: PIEDRA } })

/** Las partes de una etapa: una losa por capa con algo dibujado, en el orden caminos, jardines, escalinata. */
const partesDe = ([nace, muere, trazado]) => Object.entries(ESTILO)
  .filter(([capa]) => trazado[capa].length)
  .map(([capa, estilo]) => ({ capa, ...sueloDeCapa(MARCO_PASEO, trazado[capa], { nace, muere, ...estilo }) }))

export const paseoCalvario = Object.freeze({
  // nace con el plano de 1889 (el paseo es de 1873, pero ningún plano anterior lo dibuja) y sigue en todas las
  // épocas siguientes, cada una con el trazado de su plano
  id: 'calvario-paseo', nombre: 'Paseo de El Calvario', ...MARCO_PASEO, nace: 3, muere: 0,
  // se camina, como una plaza; no reserva nada: el trazado ya viene sin las manzanas de cada época ni la capilla
  // planta vacía: los pasos de retiro (hitosConPlanta) no lo ven y no retira manzanas
  planta: [], transitable: true,
  partes: ETAPAS_PASEO.flatMap(partesDe),
  fuente: `${P89} («Paseo El Calvario»: los caminos en zigzag y la explanada en el papel crema entre dos líneas, los jardines en verde y un abanico rayado al este, al pie del cerro); ${P11} («EL CALVARIO» e «INDEPENDENCIA»: otros caminos en zigzag, el papel sin rayado entre dos líneas negras, la explanada de la cima y un abanico de arcos al este); ${P36} («Paseo Independencia», la «Capilla del Calvario», los jardines en verde y las «Escalinatas» al este; los caminos, con líneas grises sin relleno); ${P46} («EL CALVARIO»: los caminos en blanco sobre el amarillo del parque y el abanico al este); ${ALMANDOZ} (el paseo, inaugurado en 1873)`,
  verificar: [
    'Trazados leídos por color sobre los planos calzados. En 1889 y 1911 el cerro está corrido en el calce del plano y se lleva al mosaico con un calce local de cuatro puntos (capilla, pie del Viaducto Unión, escalinata y punta del estanque): en 1889 una semejanza, con residuos de 3 a 4 m (dejando uno fuera, de 5 a 15 m); en 1911 una afín, con residuos de 0,4 a 6,8 m (la semejanza los dejaba a 9–14 m). Dejando uno fuera, la afín de los otros tres yerra 11,6 m en la capilla y 14,0 m en el viaducto, pero 179 m en la escalinata y 108 m en el estanque: lejos de los otros tres puntos no es estable, y no hay otro control medido. Los puntos de 1936 se toman por fijos, aunque el paseo pudo cambiar.',
    'Que el abanico del este sea la escalinata es inferencia en 1889, 1911 y 1946: solo el plano de 1936 lo rotula «Escalinatas». Los dos rayados chicos al este de los jardines, en 1936, se leen como escalinatas por el mismo dibujo, sin rótulo.',
    'En 1911 una banda oliva lisa (sin rótulo) cruza el cerro y tapa el papel: los caminos se siguen a través de ella donde hay camino arriba y abajo. En 1946 el amarillo del parque es ralo en partes y algunos caminos de la ladera oeste no se leen: faltan, no se inventan.',
    'En 1936 no se dibujan caminos: el plano los traza con dos líneas grises sin relleno, iguales a los bordes de los taludes, y no se distingue cuál franja es camino. El de 1946 sí los rellena, pero tomarlos para 1936 sería llevar hacia atrás el estado de 1946 sin una fuente que diga que el trazado era el mismo.',
    'No se levantan las estatuas, las balaustradas, los miradores ni los muros de las terrazas: ninguna fuente consultada da sus medidas. Las terrazas no se nivelan: el suelo sigue el terreno de hoy.',
    'Lo que el trazado pisa de una manzana de la época, de la capilla o del arco se recorta: el calce no es exacto.',
  ],
})

export const calvarioPaseo = Object.freeze([paseoCalvario])
