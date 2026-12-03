/**
 * Tres plazas de iglesia que los planos dibujan y el mapa no tenía como suelo propio: la del Panteón (#386), la de
 * La Pastora (#387) y la de La Candelaria (#388). Ninguna es un edificio: son la terraza que ya usan las plazas del
 * mapa (parte `terraza`; piso `jardin`, con caminos en cruz y en X, vuelta del borde y redondel central, o `tierra`
 * donde la plaza todavía no era jardín), como el Parque Carabobo (#265) y la Plaza La República (#396).
 *
 * Cada cuadro es el rectángulo mínimo del verde que el plano DCN de 1936 (el escaneo base) dibuja en la plaza, más
 * una vuelta de 3 m hasta el borde que la encierra. Las lecturas de cada plano, con sus píxeles, están en
 * docs/plazas-historicas-georreferencia.json; lo que no tiene fuente queda en `verificar`.
 *
 * Las estatuas no se levantan: ninguna fuente publica la altura de la de Miranda (1883), la de José Gregorio Monagas
 * (1881) ni la del busto de José Félix Ribas (1911), ni se halló una vista de época con licencia comprobable. Los
 * redondeles quedan vacíos, como el de la estatua de Páez en la Plaza La República.
 */
import { rectanguloPx } from './marco.js'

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
    'El cuadro es el de 1936 en todas las épocas. En 1889 el verde ocupa solo la mitad este (unos 45 × 68 m, leídos a ojo) y la mitad oeste queda en blanco, aunque el rótulo «Plaza del Panteón» la cruza; en 1911 la plaza son dos piezas, un cuadro rayado al oeste (la K) y el parque verde al este. El piso es el jardín genérico de las plazas del mapa en las cuatro épocas: no distingue la parte empedrada de la ajardinada ni dibuja los canteros uno a uno.',
    'La estatua de Miranda no se dibuja: ninguna fuente consultada publica su altura ni la del pedestal, el autor (Vital Dubray, según el issue) no se cotejó y no se halló una vista de época con licencia comprobable. El plano de 1911 la dibuja en rojo en el parque verde.',
    'No se sabe cuándo se llevó la estatua a la Plaza Miranda de El Silencio: la crónica de la Cámara de Caracas solo dice «hace poco». Como no se dibuja, la fecha no cambia el modelo.',
    'El cuadro es el rectángulo del verde del plano de 1936 en el damero del Panteón, más 3 m de vuelta por el este, el oeste y el sur (por el norte, la vuelta pisaría la escalinata del Panteón), medido por segmentación del color sobre el escaneo base, no mensura. Los canteros de 1936 están algo más girados que el damero (su rectángulo mínimo va 11,5° al sur del este y mide 73,1 × 80,7 m). Los planos no separan la plaza de las calles que la rodean.',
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
    'Que la «T ” Ribas — N 10.» de la leyenda de 1911 sea esta plaza es probable y no está probado: el cuadro tiene el único monumento del sector y la leyenda pone a su lado el de J. F. Ribas, pero la letra T no aparece sobre el plano. Por eso el nombre que se usa en 1911 es el de 1889 y 1936.',
    'El busto de José Félix Ribas no se dibuja: ninguna fuente da sus medidas ni las del pedestal, y no se halló vista de época con licencia. Wikipedia lo pone en la parte sur de la plaza; el plano de 1911 dibuja el monumento en el centro. Tampoco se sabe si el plano de 1911 se dibujó antes o después de la inauguración del 3 de junio de 1911.',
    'La plaza de 1772 y 1843 no se dibuja: el texto al pie del plano de 1843 cuenta «la Pastora» entre las plazas, y el de 1772 deja un blanco al sur de la iglesia, pero ninguno da un cuadro que se pueda medir. Que se levantara en 1769 es una presunción de Wikipedia.',
    'El cuadro es el rectángulo mínimo del verde de 1936 más 3 m de vuelta, no mensura. El plano de 1889 dibuja los cuatro canteros unos 20 m al oeste (leído a ojo), del orden del error de su calce; el de 1911 coincide con el de 1936. Se usa el cuadro de 1936 en todas las épocas.',
  ],
})

/** La Plaza de La Candelaria: el verde de 1936 sin el ensanche del sureste, al oeste de la iglesia. */
export const MARCO_CANDELARIA = Object.freeze({ x: 11095.7, y: 7023.4, eje: Object.freeze([0.99075, 0.13572]) })
export const CUADRO_CANDELARIA = Object.freeze({ ancho: 54.1, fondo: 72.6 })

export const plazaCandelaria = plaza({
  // Nace en 1772: la plaza se demarcó con la iglesia y el plano de 1772 la cerca con trazos (Landaeta Rosales).
  // Hasta 1877 es una plaza de tierra con pilastras; desde la obra de 1877 y los árboles de 1879, jardín.
  id: 'plaza-candelaria', nombre: 'Plaza de La Candelaria', marco: MARCO_CANDELARIA, cuadro: CUADRO_CANDELARIA, nace: 1,
  partes: [{ nace: 1, muere: 3, piso: 'tierra' }, { nace: 3, piso: 'jardin' }],
  fuente: `plano de 1772, «Exato mapa de la ciudad de Caracas» (fuentes/mapas/1772-pares-agi-exato-mapa: un cuadro blanco al oeste de la iglesia, cercado con trazos); plano de Jesurún de 1843 (fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler: el blanco al oeste de la iglesia J, y «Candelaria» entre las plazas del texto al pie); ${P89} (plaza D «de Candelaria»: un cuadro de unos 60 × 72 m con ocho caminos radiales); ${LEYENDA_11} («L ” Candelaria — Av. E.», y en monumentos «” de J. G. Monagas»; el cuadro con sus diagonales y el monumento en rojo en el centro); ${P36} («Plaza de Candelaria»); ${P46} (los mismos canteros); ${LANDAETA} («se demarcó la plaza y á los muchos años, ó sea á mediados del siglo XVIII, se le pusieron grandes pilastras de ladrillo por los cuatro costados»; el 6-9-1877 «la plaza de Candelaria á la que se dio el nombre de Carabobo», «demoliéndose las antiguas pilastras y colocándose una gran pila de cimento romano y otras fuentes pequeñas»; en 1879 «sembrándosele árboles»; la estatua de José Gregorio Monagas, «inauguradas solemnemente el 28 de octubre de 1881»; en 1906 «se pavimentó de cimento romano toda la plaza, se le pusieron escalinatas al Sur» y «cuatro fuentes ó pilas de adorno»)`,
  verificar: [
    'El cuadro es el verde del plano de 1936 sin su ensanche del sureste: en 1936 la mitad sur de la plaza se alarga unos 24 m hacia el este, por delante de la iglesia, y un solo rectángulo que lo incluyera pisaría la fachada. Los planos de 1889 y 1911 no tienen ese ensanche (el de 1889 dibuja un cuadro de unos 60 × 72 m, leído a ojo, y el que se usa mide 54,1 × 72,6). Es el rectángulo mínimo del verde más 3 m de vuelta, no mensura.',
    'En 1772 y 1843 la plaza es de tierra, sin pilastras: Landaeta Rosales dice que desde mediados del siglo XVIII tenía «grandes pilastras de ladrillo por los cuatro costados», refaccionadas en 1862–1863 y demolidas en 1877, pero no da su número, su alto ni su forma, y no se halló una vista. Tampoco se dibujan la capilla del ángulo sureste levantada después de 1812 ni las dos cruces de hierro.',
    'Desde 1889 el piso es el jardín genérico de las plazas del mapa, que coincide con los ocho caminos radiales de 1889 y con las diagonales de 1911. No se dibujan la pila de 1877, las barandas y los candelabros, el reloj público de 1889, el pavimento, las escalinatas ni las cuatro pilas de 1906.',
    'La estatua de José Gregorio Monagas (1881) no se dibuja: ninguna fuente da su alto ni el del pedestal. Cuándo se retiró está en duda: la guía «Caracas del valle al mar» dice que se desmontó poco después de 1895, pero la leyenda del plano de 1911 todavía pone «” de J. G. Monagas» en la línea de la plaza.',
    'El calce del plano de 1772 tiene 18,7 m de error medio y el centro de su cuadro cercado cae unos 15 m al este del de 1936 (leído a ojo); se usa el de 1936 en todas las épocas.',
  ],
})

export const plazasHistoricas = Object.freeze([plazaPanteon, plazaPastora, plazaCandelaria])
