/**
 * La Casona Anauco Arriba de San Bernardino (#385): la casa de hacienda de una planta que «perteneció en 1792 a Luis
 * García Espinoza», en el camino que sube al Ávila, hoy en la avenida Arístides Rojas con avenida Fernando Peñalver.
 * No es la Quinta de Anauco (#262, src/hitos/datos/quinta-anauco.js), 1,3 km al sur-sureste. La planta es la del bloque
 * que el plano DCN de 1936 dibuja en el ángulo noreste de ese cruce (docs/casas-georreferencia.json): un cuerpo al
 * sur con su patio y tres alas que salen hacia el norte, con dos huecos abiertos entre ellas. El plano de 1946 dibuja
 * el mismo bloque. Ningún plano anterior llega hasta aquí (en los de 1889 y 1911 este lugar queda fuera de la hoja): la planta
 * de 1936 se lleva hacia atrás hasta 1843, la primera época después de 1792, y la ficha de cada época lo dice.
 * Envolvente de un piso con tejados de teja, como la Quinta de Anauco; ninguna altura está publicada.
 *
 * El marco va con el edificio, que el plano dibuja girado unos 12° respecto del este: a = metros hacia el este del
 * edificio, b = metros hacia el sur. El origen es un punto del cuerpo del sur, al este del patio.
 */
import { rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 11130, y: 3280, eje: Object.freeze([0.978, 0.208]) })

/** Las crujías, [a0, a1, b0, b1] en metros del marco, leídas sobre el plano de 1936. */
export const CRUJIAS = Object.freeze({
  norte: Object.freeze([-17.5, 19.8, -5, 1]),
  oesteDelPatio: Object.freeze([-17.5, -13.5, 1, 9]),
  esteDelPatio: Object.freeze([-1.5, 19.8, 1, 9]),
  sur: Object.freeze([-17.5, 19.8, 9, 13.3]),
  alaOeste: Object.freeze([-17.5, -9.4, -15.3, -5]),
  alaMedio: Object.freeze([-7.6, -2, -19, -5]),
  alaEste: Object.freeze([6.2, 14.5, -18.5, -5]),
})
/** El patio del cuerpo del sur y los dos huecos entre las alas del norte: quedan abiertos. */
export const PATIOS = Object.freeze({
  patio: Object.freeze([-13.5, -1.5, 1, 9]),
  entreAlasOeste: Object.freeze([-9.4, -7.6, -15, -5]),
  entreAlasEste: Object.freeze([-2, 6.2, -18.5, -5]),
})

export const ALTO_M = 4.5 // estimado: «una sola planta» (Guía de Arquitectura y Paisaje de Caracas), sin medida
const HOLGURA_M = 1

const rect = ([a0, a1, b0, b1]) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
// tejado a dos aguas con la cumbrera a lo largo de cada crujía; el alto del tejado es el que da `cuerpo` (0,3 del ancho)
const cuerpo = ([a0, a1, b0, b1]) => {
  const [da, db] = [a1 - a0, b1 - b0]
  return { tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro: da >= db ? 0 : Math.PI / 2, largo: Math.max(da, db), ancho: Math.min(da, db), alto: ALTO_M }
}
const H = HOLGURA_M
// la reserva: el cuerpo del sur y la franja de las alas, con su holgura; no el anexo del oeste ni el camino
const reserva = [rect([-17.5 - H, 19.8 + H, -5, 13.3 + H]), rect([-17.5 - H, 14.5 + H, -19 - H, -5])]

export const GUIA_ANAUCO_ARRIBA = 'Guía de Arquitectura y Paisaje de Caracas (Iván González Viso, Federico Vegas y María Isabel Peña), «Casona Anauco Arriba»: https://guiaccs.com/obras/casona-anauco-arriba/'

export const anaucoArriba = Object.freeze({
  // Nace en 1843: la casa ya está en 1792 (la Guía); 1772 queda fuera porque nada la fecha antes (el «1632» del
  // título de la Guía no tiene explicación). No muere: sigue en pie.
  id: 'anauco-arriba', nombre: 'Casona Anauco Arriba', ...MARCO, nace: 2, muere: 0,
  planta: Object.values(CRUJIAS).map(rect),
  suprime: reserva, sinArboles: reserva, solarCompleto: true,
  partes: Object.values(CRUJIAS).map(cuerpo),
  fuente: `${GUIA_ANAUCO_ARRIBA} («perteneció en 1792 a Luis García Espinoza»; «en una sola planta»; «Con un área aproximada de 746 m2»; «con corredores abiertos sobre tres de sus fachadas»; «muros portantes en tapia y adobe»; pares y nudillos «originalmente elaborado a base de caña amarga con teja de barro»; «Avenida Arístides Rojas con avenida Fernando Peñalver, San Bernardino»); plano DCN de 1936 (bloque con patio y tres alas al norte, en el ángulo noreste del cruce de hoy, sin rótulo); plano DCN de 1946 (el mismo bloque); el cruce, de OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0, fuentes/derivados/hoy/osm.json)`,
  verificar: [
    'Que el bloque del plano de 1936 sea la casona es lectura nuestra: el plano no lo rotula. Es el único edificio del ángulo noreste del cruce que da la Guía, con su centro a unos 45 m de él, sobre el camino que sube al Ávila, y tiene patio, como la casona que describe la Guía.',
    'Alturas sin fuente: va un piso de 4,5 m con tejados a dos aguas de teja sobre cada crujía. No se modelan los corredores de tres fachadas, las terrazas ni el jardín.',
    'La planta es la del plano de 1936 leída a ojo, girada unos 12° (no es mensura): unos 37 × 32 m, con un patio de 12 × 8 m; las siete crujías suman unos 860 m², contra los «746 m2» aproximados de la Guía. Se lleva hacia atrás hasta 1843 sin prueba de que la casa no cambió: ningún plano anterior llega a este lugar.',
    'La fecha: la Guía da «1632» en el título de la entrada sin explicarlo y solo documenta al dueño de 1792. Por eso no está en 1772.',
    'El edificio chico que el plano de 1936 dibuja unos 10 m al oeste, al otro lado del camino, no se modela: función y fecha desconocidas.',
  ],
})
