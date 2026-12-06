/**
 * El Cuño, frente a la esquina de Caja de Agua (#604): la Casa de Moneda de 1889 y el Cuartel del Cuño de 1911, cada
 * uno con la planta de su plano. No es la Real Casa de la Moneda de la esquina de Jesuitas (src/centro-fichas.js).
 *
 * - 1889: el plano de Mestre pinta de rosado (edificio) un bloque en el ángulo noroeste de la manzana que queda al
 *   noreste de la esquina, junto al Catuche, y lo numera «20 Casa de Moneda». La planta es escalonada: el ala
 *   oriental baja un escalón. Se parte en dos piezas convexas.
 * - 1911: el plano de Razetti pinta de rojo (edificio público) un bloque de cinco lados en el mismo ángulo, con el lado
 *   noreste en chaflán sobre la calle del Catuche, y lo numera «37 Cuartel del Cuño.—N. 4.—Caja de Agua».
 *
 * Las dos plantas no coinciden (la de 1911 queda unos 20 m más al sur por el norte y es más chica): no se fuerza una
 * común. Esquinas leídas en los planos calzados al mosaico de 1936, en píxeles del mosaico (0,5 m por píxel), sobre el
 * eje del trazo: docs/el-cuno-georreferencia.json.
 *
 * Volúmenes genéricos: ningún plano ni fuente consultada da el alzado, la fachada ni la cubierta. La altura es la del
 * volumen genérico (src/hitos/volumen-generico.js) para una planta de menos de 2000 m²: dos pisos de 5 m.
 */
import { ALTO_PISO_PUBLICO_M } from '../volumen-generico.js'
import { METRO } from './marco.js'

/** Bloque rosado n.º 20 de Mestre, en dos piezas convexas: el cuerpo y el ala oriental, más baja en planta. */
export const PIEZAS_20_PX = Object.freeze([
  Object.freeze([[8872.5, 5394], [8961.5, 5412.5], [8960, 5433.5], [8956, 5486.5], [8862.5, 5466.5]]),
  Object.freeze([[8960, 5433.5], [8984.5, 5436.5], [8975.5, 5490.5], [8956, 5486.5]]),
])
/** Bloque rojo n.º 37 de Razetti: noroeste, norte, noreste (fin del chaflán), sureste, suroeste. */
export const CONTORNO_37_PX = Object.freeze([[8886.5, 5434], [8923.5, 5437], [8982, 5479], [8977.5, 5510], [8875, 5491]])
export const PISOS_EL_CUNO = 2

const MESTRE = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), «20 Casa de Moneda» en la lista de edificios, calzado al mosaico de 1936 (RMS LOO 7,81 m)'
const RAZETTI = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti; https://maps.princeton.edu/catalog/princeton-05741v14j), «37 Cuartel del Cuño.—N. 4.—Caja de Agua» en la lista de edificios públicos, calzado al mosaico de 1936 (RMS LOO 6,89 m)'
export const RECOPILACION = 'Recopilación de leyes y decretos de Venezuela, t. XV (1890–1891), pp. 53–55 impresas: contrato de 1885 aprobado en mayo de 1886, resolución del 12 de junio de 1889 que suspende la acuñación de plata y exposición de la Casa de Moneda («En octubre de 1886 empezó á funcionar la Casa de Moneda»): https://cidep.online/files/recopilacion/tomo-15-1890-1891.pdf#page=55'
export const TORREALBA = 'Víctor Torrealba, «La triste historia de la Casa de Moneda de Caracas, parte II» (2022): https://www.monedasdevenezuela.com/numismatica/la-triste-historia-de-la-casa-de-moneda-de-caracas-parte-ii/'

/** Las piezas en metros del marco (derecho con el plano: a al este, b al sur). */
const enMetros = (piezas, [x, y]) => piezas.map((p) => p.map(([px, py]) => [(px - x) * METRO, (py - y) * METRO]))

const ORIGEN_1889 = [8920, 5446]
export const casaDeMoneda = Object.freeze({
  id: 'casa-de-moneda-cuno', nombre: 'Casa de Moneda', x: ORIGEN_1889[0], y: ORIGEN_1889[1], eje: [1, 0],
  nace: 3, muere: 4,
  planta: PIEZAS_20_PX.map((p) => p.map((v) => [...v])),
  suprime: PIEZAS_20_PX.map((p) => p.map((v) => [...v])),
  sinArboles: PIEZAS_20_PX.map((p) => p.map((v) => [...v])), solarCompleto: true,
  partes: [{ tipo: 'prismas', poligonos: enMetros(PIEZAS_20_PX, ORIGEN_1889), alto: PISOS_EL_CUNO * ALTO_PISO_PUBLICO_M }],
  fuente: `${MESTRE}; ${RECOPILACION}; ${TORREALBA}; ver docs/el-cuno-integracion.md`,
  verificar: [
    `Volumen genérico: la planta es la del plano; la altura no tiene fuente. Son ${PISOS_EL_CUNO} pisos de ${ALTO_PISO_PUBLICO_M} m, los del volumen genérico para un edificio de menos de 2000 m² (src/hitos/volumen-generico.js). La planta de Mestre da 2.009 m², encima del umbral por menos que el error de lectura: se toman dos pisos, los mismos que en 1911. Sin fachada, cubierta ni vanos.`,
    'Planta: el bloque rosado n.º 20 de Mestre, a escala 1:5.000, sobre un calce con RMS de 7,81 m; no es mensura. El plano no dibuja patios.',
    'En 1889 la casa ya no acuñaba todo el año: la resolución del 12 de junio de 1889 suspende la acuñación de plata. El nombre es el del inmueble, no un estado de actividad.',
  ],
})

const ESCALA_1911 = 'Planta: el bloque rojo n.º 37 de Razetti, a escala 1:10.000, sobre un calce con RMS de 6,89 m; no es mensura. Queda unos 20 m al sur del bloque de Mestre por el norte y es más chico: no se sabe si el edificio cambió o si es la diferencia entre los dos planos.'
const ORIGEN_1911 = [8930, 5472]
/**
 * Armado aquí y no con volumenGenerico(): sin patios, este recorta el contorno contra su propia caja y repite vértices,
 * y el prisma lo rechaza por no convexo. Misma regla de altura.
 */
export const cuartelDelCuno = Object.freeze({
  id: 'cuartel-del-cuno', nombre: 'Cuartel del Cuño', x: ORIGEN_1911[0], y: ORIGEN_1911[1], eje: [1, 0], nace: 4, muere: 5,
  planta: [CONTORNO_37_PX.map((v) => [...v])],
  suprime: [CONTORNO_37_PX.map((v) => [...v])],
  sinArboles: [CONTORNO_37_PX.map((v) => [...v])], solarCompleto: true,
  partes: [{ tipo: 'prismas', poligonos: enMetros([CONTORNO_37_PX], ORIGEN_1911), alto: PISOS_EL_CUNO * ALTO_PISO_PUBLICO_M }],
  fuente: `${RAZETTI}; ${TORREALBA} («A partir de 1909 en el establecimiento funcionó el llamado «Cuartel del Cuño»»); ver docs/el-cuno-integracion.md`,
  verificar: [
    `Volumen genérico: la planta es la del plano; la altura no tiene fuente. Son ${PISOS_EL_CUNO} pisos de ${ALTO_PISO_PUBLICO_M} m, los del volumen genérico para un edificio de menos de 2000 m² (src/hitos/volumen-generico.js). Sin fachada, cubierta ni vanos.`,
    ESCALA_1911,
  ],
})

export const elCuno = Object.freeze([casaDeMoneda, cuartelDelCuno])
