/**
 * Tres plazas de iglesia que los planos dibujan y el mapa no tenía como suelo propio: la del Panteón (#386), la de
 * La Pastora (#387) y la de La Candelaria (#388). Ninguna es un edificio: son la terraza que ya usan las plazas del
 * mapa (parte `terraza`; piso `jardin`, con caminos en cruz y en X, vuelta del borde y redondel central) o, donde la
 * plaza todavía no era jardín, un suelo de tierra a ras (parte `suelo`, La Candelaria hasta 1889), como el Parque Carabobo (#265) y la Plaza La República (#396).
 *
 * Cada cuadro parte del verde que el plano DCN de 1936 (el escaneo base) dibuja en la plaza, con una vuelta de 3 m
 * hasta el borde que la encierra: en La Pastora, el rectángulo mínimo del verde y la vuelta por los cuatro lados; en
 * el Panteón, el verde en el eje del damero del Panteón, sin vuelta al norte (pisaría la escalinata); en La
 * Candelaria, el verde sin su ensanche del sureste (pisaría la fachada de la iglesia). Las lecturas de cada plano,
 * con sus píxeles, están en docs/plazas-historicas-georreferencia.json; lo que no tiene fuente queda en `verificar`.
 *
 * Las estatuas no se levantan: ninguna fuente publica la altura de la de Miranda (1883), la de José Gregorio Monagas
 * (1881) ni la del busto de José Félix Ribas (1911), ni se halló una vista de época con licencia comprobable. Los
 * redondeles quedan vacíos, como el de la estatua de Páez en la Plaza La República.
 */
import { rectanguloPx } from './marco.js'
import { TIERRA, sueloDeCapa } from './trazado-suelo.js'

/** La vuelta entre el verde del plano de 1936 y el borde de la plaza, en metros. */
export const BORDE_M = 3

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti)'
const P36 = 'plano DCN de 1936 (el escaneo base)'
const P46 = 'plano DCN de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn)'
const LEYENDA_11 = `${P11}, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS», con la columna «MONUMENTOS»`
const LANDAETA = 'Manuel Landaeta Rosales, La iglesia y plaza de la Candelaria de Caracas (1908), pp. 17–19, dominio público: https://archive.org/details/laiglesiayplazad00land'

/** Un hito de plaza: solo suelo, que se camina, y que reserva su cuadro (los árboles del plano se quedan). */
function plaza({ id, nombre, marco, cuadro, nace, partes, fuente, verificar }) {
  const planta = [rectanguloPx(marco, cuadro.ancho, cuadro.fondo)]
  return Object.freeze({
    id, nombre, ...marco, nace, muere: 0, planta, transitable: true, suprime: planta,
    partes: partes.map((p) => ({ tipo: 'terraza', ancho: cuadro.ancho, fondo: cuadro.fondo, ...p })),
    fuente, verificar,
  })
}

/**
 * La Plaza del Panteón: el verde de 1936 mide 78,9 × 81,5 m en el damero del Panteón (eje 6,8° al sur del este).
 * Por el norte no lleva vuelta: el verde llega a 3 m de la escalinata del Panteón, y la vuelta la pisaría.
 */
export const MARCO_PANTEON = Object.freeze({ x: 9441.0, y: 5414.6, eje: Object.freeze([0.99301, 0.118]) })
export const CUADRO_PANTEON = Object.freeze({ ancho: 84.9, fondo: 84.5 })

export const plazaPanteon = plaza({
  // Nace en 1889: la estatua de Miranda se descubrió en 1883 en la plazoleta del Panteón (IAM Venezuela) y el plano
  // de Mestre la dibuja (plaza C). Sigue en los planos de 1911, 1936 y 1946.
  id: 'plaza-panteon', nombre: 'Plaza del Panteón', marco: MARCO_PANTEON, cuadro: CUADRO_PANTEON, nace: 3,
  partes: [{ nace: 3, piso: 'jardin' }],
  fuente: `${P89} (plaza C «Plaza del Panteón»: un cuadro verde al sur del Panteón, con el rótulo sobre el verde y el blanco que tiene al oeste); ${LEYENDA_11} («K ” Panteón y Parque Miranda — Av. N.», y en la columna de monumentos «” de Miranda»; dibuja un cuadro rayado con la K al oeste, un cuadro verde al este y el monumento en rojo); ${P36} («Plaza del Panteón»: nueve canteros verdes, que en el damero del Panteón ocupan 78,9 × 81,5 m); ${P46} (los mismos canteros); IAM Venezuela, «Monumento al Generalísimo Francisco de Miranda» («el 23 de julio de 1883 es desvelada su estatua en la plazoleta del Panteón Nacional, (trasladada la plaza Miranda, en El Silencio, Caracas)»): https://iamvenezuela.org/2017/09/monumento-al-generalisimo-francisco-de-miranda/`,
  verificar: [
    'El cuadro es el verde de 1936 en el damero del Panteón más 3 m de vuelta al este, oeste y sur (al norte pisaría la escalinata), por segmentación del escaneo, no mensura; se usa en todas las épocas. En 1889 el verde ocupa solo la mitad este y en 1911 la plaza son dos piezas (lecturas en docs/plazas-historicas-georreferencia.json). El piso es el jardín genérico: no dibuja los canteros.',
    'La estatua de Miranda no se dibuja: ninguna fuente publica su altura ni la del pedestal y no se halló vista de época con licencia. No se sabe cuándo se llevó a la Plaza Miranda de El Silencio.',
  ],
})

/** La Plaza La Pastora: el verde de 1936 (los dos triángulos de la X) mide 22,9 × 43,6 m. */
export const MARCO_PASTORA = Object.freeze({ x: 8110.3, y: 4963.4, eje: Object.freeze([0.99462, 0.10361]) })
export const CUADRO_PASTORA = Object.freeze({ ancho: 28.9, fondo: 49.6 })

export const plazaPastora = plaza({
  // Nace en 1889: el plano de Mestre la dibuja con cuatro canteros (plaza L). Sigue en los de 1911, 1936 y 1946.
  id: 'plaza-la-pastora', nombre: 'Plaza La Pastora', marco: MARCO_PASTORA, cuadro: CUADRO_PASTORA, nace: 3,
  partes: [{ nace: 3, piso: 'jardin' }],
  fuente: `${P89} (plaza L «de la Pastora»: cuatro canteros verdes al sur de la iglesia); ${P11} (un cuadro con su X de caminos y un monumento en rojo en el centro, al sur de la iglesia (7); la leyenda trae «T ” Ribas — N 10.» y, en monumentos, «” de J. F. Ribas», pero la T no está rotulada sobre el cuadro); ${P36} («Plaza la Pastora»: una X verde de 22,9 × 43,6 m dentro de un cuadro); ${P46} («PLAZA LA PASTORA»); Wikipedia, «Plaza La Pastora» («Se presume que la plaza se levantó en 1769» y «El 3 de junio de 1911 se inauguró en la parte sur de la plaza un busto de José Félix Ribas»): https://es.wikipedia.org/wiki/Plaza_La_Pastora`,
  verificar: [
    'Que la «T ” Ribas» de la leyenda de 1911 sea esta plaza es probable, no probado: la T no aparece sobre el plano.',
    'El busto de José Félix Ribas no se dibuja: ninguna fuente da sus medidas y no se halló vista de época con licencia.',
    'La plaza de 1772 y 1843 va como suelo de tierra en el hito la-pastora, con el contorno inferido: ningún plano da un cuadro medible, y 1769 es una presunción de Wikipedia. El cuadro es el verde de 1936 más 3 m de vuelta, no mensura; el de 1889 cae unos 20 m al oeste, del orden de su calce.',
  ],
})

/**
 * La Plaza de La Candelaria: desde 1889, el verde de 1936 sin el ensanche del sureste, al oeste de la iglesia. Antes, la
 * plaza de tierra (#967): el cuadro de 1936 tapaba la calle del oeste de 1772 y dejaba pasto delante de la iglesia.
 */
export const MARCO_CANDELARIA = Object.freeze({ x: 11095.7, y: 7023.4, eje: Object.freeze([0.99075, 0.13572]) })
export const CUADRO_CANDELARIA = Object.freeze({ ancho: 54.1, fondo: 72.6 })

/**
 * La plaza de tierra de 1772 y 1843, en dos piezas convexas y píxeles del mosaico: el blanco que el plano de 1772 cerca
 * con trazos, ajustado a lo que el mapa levanta alrededor. Al oeste y al sur, el borde de la calle, a 5 m de su eje (al
 * sur, en línea con la manzanita del sureste); al norte, las casas de la otra manzanita; al este, la fachada de la
 * iglesia y la del sureste.
 */
export const CANDELARIA_TIERRA_PX = Object.freeze([
  Object.freeze([[11082, 6927], [11190, 6940.5], [11178.8, 7027], [11053, 7108]]),
  Object.freeze([[11178.8, 7027], [11206.5, 7031], [11249, 7065], [11235.5, 7130], [11053, 7108]]),
])
const DE_TIERRA = { nace: 1, muere: 3 }
const DE_JARDIN = { nace: 3, muere: 0 }

const candelaria = plaza({
  // Nace en 1772: la plaza se demarcó con la iglesia y el plano de 1772 la cerca con trazos (Landaeta Rosales).
  // Hasta 1877 es una plaza de tierra con pilastras; desde la obra de 1877 y los árboles de 1879, jardín.
  id: 'plaza-candelaria', nombre: 'Plaza de La Candelaria', marco: MARCO_CANDELARIA, cuadro: CUADRO_CANDELARIA, nace: 1,
  partes: [{ nace: 3, piso: 'jardin' }],
  fuente: `plano de 1772, «Exato mapa de la ciudad de Caracas» (fuentes/mapas/1772-pares-agi-exato-mapa: un cuadro blanco al oeste de la iglesia, cercado con trazos); plano de Jesurún de 1843 (fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler: el blanco al oeste de la iglesia J, y «Candelaria» entre las plazas del texto al pie); ${P89} (plaza D «de Candelaria»: un cuadro de unos 60 × 72 m con ocho caminos radiales); ${LEYENDA_11} («L ” Candelaria — Av. E.», y en monumentos «” de J. G. Monagas»; el cuadro con sus diagonales y el monumento en rojo en el centro); ${P36} («Plaza de Candelaria»); ${P46} (los mismos canteros); ${LANDAETA} («se demarcó la plaza y á los muchos años, ó sea á mediados del siglo XVIII, se le pusieron grandes pilastras de ladrillo por los cuatro costados»; el 6-9-1877 «la plaza de Candelaria á la que se dio el nombre de Carabobo», «demoliéndose las antiguas pilastras y colocándose una gran pila de cimento romano y otras fuentes pequeñas»; en 1879 «sembrándosele árboles»; la estatua de José Gregorio Monagas, «inauguradas solemnemente el 28 de octubre de 1881»; en 1906 «se pavimentó de cimento romano toda la plaza, se le pusieron escalinatas al Sur» y «cuatro fuentes ó pilas de adorno»)`,
  verificar: [
    'El cuadro es el verde de 1936 sin su ensanche del sureste (un rectángulo que lo incluyera pisaría la fachada de la iglesia), más 3 m de vuelta, no mensura; se usa desde 1889.',
    'En 1772 y 1843 la plaza es de tierra y su contorno es el blanco del plano de 1772 (calce de 18,7 m RMS) ajustado a las calles y casas del mapa, no mensura; el de Jesurún, sin cerca, también llega a la iglesia. Va sin pilastras: Landaeta no da su número, alto ni forma. Desde 1889, jardín genérico; no se dibujan la pila de 1877, el pavimento, las escalinatas ni las pilas de 1906.',
    'La estatua de José Gregorio Monagas (1881) no se dibuja: ninguna fuente da su alto; cuándo se retiró está en duda.',
  ],
})

const etapasCandelaria = [{ ...DE_TIERRA, poligonos: CANDELARIA_TIERRA_PX }, { ...DE_JARDIN, poligonos: candelaria.planta }]

export const plazaCandelaria = Object.freeze({
  ...candelaria, planta: [], suprime: [],
  plantaPorEpoca: etapasCandelaria.map((e) => ({ ...e, suprime: e.poligonos })),
  suprimePorEpoca: etapasCandelaria.flatMap(({ nace, muere, poligonos }) => poligonos.map((poligono) => ({ nace, muere, poligono }))),
  // el jardín primero: su primer vértice ancla el hito en su origen
  partes: [...candelaria.partes, sueloDeCapa(MARCO_CANDELARIA, CANDELARIA_TIERRA_PX.map((p) => [p.flat()]), { ...DE_TIERRA, color: TIERRA })],
})

export const plazasHistoricas = Object.freeze([plazaPanteon, plazaPastora, plazaCandelaria])
