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
 * El lugar, por época, siempre dentro de la plaza de esa época (regla del dueño, #656), del lado más cercano a donde lo
 * ponen las fuentes; nunca sobre la calzada, dentro del mercado ni sobre lo que choca en la plaza:
 * - 1843: en el centro del cuadro de la plaza. El Troudi lo pone en la plazuela de la esquina, y otra crónica dice que
 *   en los años sesenta volvió «a su sitio original», el centro; Esteva-Grillet dice «frente a la fachada del
 *   templo», que da al norte, a la calle. El cuadro no es un borde leído en el plano.
 * - 1889: en la plaza B, a 1,5 m de la baranda oriental, a la altura del frente norte del solar del mercado «23»: el
 *   punto de la plaza más cercano a «la esquina del antiguo mercado», donde lo pone desde 1866 J. Fernando Capriles
 *   (sin fuente citada). La esquina misma queda al otro lado del pasaje, a unos 20 m.
 * - 1911–1946: en la esquina noreste de la plaza, junto a la esquina noroeste del mercado de 1936, con su cara sur en
 *   la línea del frente. Moya Martínez: el frente del mercado llegaba «exactamente hasta donde estuvo ubicado,
 *   últimamente, “El Reloj de Piedra”, al frente de los Almacenes Caracas», con el «pedestal cilíndrico» «sobre la
 *   acera norte»; *Caracas ayer*: «frente al puesto de flores, en la parte norte del mercado». La foto lo muestra
 *   junto al alero. Va en la plaza y no en la acera, a 1,8 m de la pared del mercado. Que estuviera ahí ya en 1911 no
 *   está verificado: las memorias son de los años treinta y cuarenta.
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

const DE_LA_BARANDA_M = 1.5 // 1889: de la baranda oriental de la plaza al centro del reloj, por dentro
const DE_LA_PARED_M = 1.8 // 1911–1946: de la pared oeste del mercado al centro (1 m de junta hasta la plaza, 0,8 adentro)
const DEL_FRENTE_M = 0.5 // 1911–1946: del frente del mercado al centro, hacia el norte: la cara sur de la basa en la línea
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
  // 1889: el frente norte del solar 23 (a) y la baranda oriental de la plaza B (b)
  const [aSolar] = aMetros(enSolar(CUADRA_MESTRE.solar.oeste[1], CUADRA_MESTRE.solar.sur[0]))
  const [, bBaranda] = aMetros(enSolar(CUADRA_MESTRE.plaza.oeste[0], CUADRA_MESTRE.solar.sur[0]))
  const [aFrente, bEsquina] = aMetros(MERCADO_1936.esquinaPx)
  const enEpoca = (nace, muere, a, b, sobre) => {
    const [x, y] = rectanguloPx(marco, 0, 0, a, b)[0]
    return Object.freeze({ nace, ...(muere ? { muere } : {}), a, b, px: Object.freeze([x, y]), mira, ...(sobre ? { sobre } : {}) })
  }
  return Object.freeze([
    // en 1843, sobre la terraza de la plaza (la losa a nivel del ancla del hito): en la cuesta, el terreno queda debajo
    enEpoca(2, 3, 0, 0, 'terraza'),
    enEpoca(3, 4, aSolar, bBaranda + DE_LA_BARANDA_M),
    // hasta 1946, la última época: se desmontó hacia 1953. «Ver lo de hoy» no es una época, sino la capa roja de OSM
    // sobre la época elegida: con ella el reloj se sigue viendo y chocando como en esa época
    enEpoca(4, undefined, aFrente - DEL_FRENTE_M, bEsquina + DE_LA_PARED_M),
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
