/**
 * El reloj de sol de San Jacinto, «el reloj de piedra» (#639), en el marco de la Plaza El Venezolano
 * (src/hitos/datos/plaza-venezolano.js): a hacia el sur, b hacia el oeste. El objeto, en src/hitos/reloj-de-sol.js.
 *
 * Fechas: de mármol, en la plazuela de la esquina de San Jacinto desde 1802 (Haiman El Troudi, guiaccs.com) o 1803
 * (Esteva-Grillet, «frente a la fachada del templo y sobre un alto pedestal»); en 1866, a la esquina del mercado
 * (J. Fernando Capriles, sin fuente citada); se mantuvo con el mercado de hierro (Esteva-Grillet) y se desmontó cuando
 * se demolió el edificio, hacia 1953 (El Troudi). Lo de la plaza desde 1967 es una réplica según El Troudi, el mismo
 * según *Caracas ayer*: no se usa para el lugar.
 *
 * La forma y las medidas: la foto del original junto al alero del mercado que publica El Troudi (sin fecha ni autor;
 * la ropa sugiere los años cuarenta), con las personas de escala: unos 4–4,5 m de alto y un fuste de 0,6–0,7 m de
 * diámetro. Las proporciones entre las piezas salen de la misma foto. Todo es estimado: ninguna medida está escrita.
 *
 * El lugar, por época:
 * - 1843: en el centro del cuadro de la plaza. El Troudi lo pone en la plazuela de la esquina, y otra crónica dice que
 *   en los años sesenta volvió «a su sitio original», el centro; Esteva-Grillet dice «frente a la fachada del
 *   templo», que da al norte, a la calle. El cuadro no es un borde leído en el plano.
 * - 1889: en la esquina noroeste del solar del mercado «23» de Mestre, en el pasaje del norte: «la esquina del
 *   antiguo mercado» desde 1866 (Capriles), donde lo ponen después las memorias.
 * - 1911–1946: en la acera norte, delante del extremo oeste del frente del mercado de 1936. Moya Martínez: el frente
 *   del mercado llegaba «exactamente hasta donde estuvo ubicado, últimamente, “El Reloj de Piedra”, al frente de los
 *   Almacenes Caracas», con el «pedestal cilíndrico» «sobre la acera norte»; *Caracas ayer*: «frente al puesto de
 *   flores, en la parte norte del mercado». La foto lo muestra pegado al alero. Que estuviera ahí ya en 1911 no está
 *   verificado: las memorias son de los años treinta y cuarenta.
 */
import { enSolar, CUADRA_MESTRE, MERCADO_1936 } from './san-jacinto.js'
import { aMetrosDelMarco } from './trazado-suelo.js'
import { rectanguloPx } from './marco.js'

/** Las piezas, de abajo arriba, en metros (estimadas por la foto; ver arriba). */
export const RELOJ_DE_SOL = Object.freeze({
  // `hundido`: lo que la basa sigue bajo el piso del pintor, para que en la acera (sin losa) toque el suelo con su cuesta
  basa: Object.freeze({ lado: 0.9, alto: 0.95, hundido: 0.5 }),
  fuste: Object.freeze({ radio: 0.325, alto: 1.7 }),
  anillo: Object.freeze({ radio: 0.37, alto: 0.12 }),
  collarino: Object.freeze({ radio: 0.34, alto: 0.25 }),
  cornisa: Object.freeze({ radio: 0.6, alto: 0.32 }),
  esfera: Object.freeze({ radio: 0.34 }),
  disco: Object.freeze({ radio: 0.3, grueso: 0.1 }),
})

/** Del pie de la basa al canto de arriba del disco (el disco se apoya hundido en la media esfera: 0,85 de su radio). */
export const altoDelReloj = ({ basa, fuste, anillo, collarino, cornisa, esfera, disco }) =>
  basa.alto + fuste.alto + anillo.alto + collarino.alto + cornisa.alto + esfera.radio * 0.85 + 2 * disco.radio

const AL_FRENTE_M = 1.5 // del frente (del mercado o del solar) al centro del reloj: pegado al alero, como en la foto
const DESDE_LA_ESQUINA_M = 1.5 // de la esquina noroeste hacia el este, a lo largo del frente
const LADO_CHOQUE_M = 1 // lo que choca a pie: la basa, de 0,9 m entre caras

/**
 * El reloj en cada época: { nace, muere, a, b, px, mira, sobre? } en el marco de la plaza (`sobre: 'terraza'` lo pone sobre la
 * terraza del hito; si no, sobre el suelo dibujado bajo su punto). Mira al sur verdadero: el norte
 * del plano está arriba, y la cara del sur es la que se ve en la foto desde la plaza.
 */
export function relojesPorEpoca(marco) {
  const aMetros = aMetrosDelMarco(marco)
  const [ux, uy] = marco.eje.map((v) => v / Math.hypot(...marco.eje))
  const mira = Object.freeze([uy, ux]) // el sur del plano (+y) en el marco, como lo lleva aMetrosDelMarco
  const [aSolar, bSolar] = aMetros(enSolar(CUADRA_MESTRE.solar.oeste[1], CUADRA_MESTRE.solar.sur[0]))
  const [aFrente, bEsquina] = aMetros(MERCADO_1936.esquinaPx)
  const enEpoca = (nace, muere, a, b, sobre) => {
    const [x, y] = rectanguloPx(marco, 0, 0, a, b)[0]
    return Object.freeze({ nace, ...(muere ? { muere } : {}), a, b, px: Object.freeze([x, y]), mira, ...(sobre ? { sobre } : {}) })
  }
  return Object.freeze([
    // en 1843, sobre la terraza de la plaza (la losa a nivel del ancla del hito): en la cuesta, el terreno queda debajo
    enEpoca(2, 3, 0, 0, 'terraza'),
    enEpoca(3, 4, aSolar - AL_FRENTE_M, bSolar - DESDE_LA_ESQUINA_M),
    // hasta 1946, la última época: se desmontó hacia 1953 (el modo de hoy no es una época: no lo muestra)
    enEpoca(4, undefined, aFrente - AL_FRENTE_M, bEsquina - DESDE_LA_ESQUINA_M),
  ])
}

/** Las partes del hito: un reloj por época. */
export const partesDelReloj = (marco) =>
  relojesPorEpoca(marco).map(({ px, ...lugar }) => ({ tipo: 'relojDeSol', ...lugar, ...RELOJ_DE_SOL }))

/** Lo que choca a pie (src/hitos/plantas.js, `chocanPorEpoca`): la basa, en cada época. */
export const chocanDelReloj = (marco) =>
  relojesPorEpoca(marco).map(({ nace, muere, a, b }) => ({
    nace, ...(muere ? { muere } : {}), poligonos: [rectanguloPx(marco, LADO_CHOQUE_M, LADO_CHOQUE_M, a, b)],
  }))
