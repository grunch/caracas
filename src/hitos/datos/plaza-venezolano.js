/**
 * La plaza de San Jacinto, después Plaza El Venezolano (#245), como suelo propio: la terraza de tierra que ya usan
 * las plazas del mapa (src/hitos/datos/plazas-centro.js), en las seis épocas. Los seis planos la dejan abierta en el
 * ángulo noroeste de la cuadra del convento y del mercado: en blanco en 1772 y 1843, en verde («B», «del
 * Venezolano») en 1889, con la «S» de la leyenda en 1911, rotulada «Plaza El Venezolano» en 1936 y sin rótulo en
 * 1946. Lecturas en docs/san-jacinto-georreferencia.json.
 *
 * El cuadro va en el marco de los hitos de San Jacinto (src/hitos/datos/san-jacinto.js), medido desde la esquina
 * noreste de la manzana del mapa: del borde oeste del mercado (1 m de junta) al borde oeste de la manzana (0,5 m), y
 * de la línea del norte al fondo del cuerpo norte del mercado, que en el plano de 1936 es también el fondo de la
 * plaza. La manzana del mapa es 16 m más angosta que la cuadra de 1936, y el mercado se queda con su ancho: la plaza
 * mide 23 m de este a oeste, contra los unos 40 del plano de 1936.
 *
 * El cuadro es el mismo de 1772 a 1911 (#573): los planos de 1889, 1911 y 1936 dan una plaza de 40 a 42 m de
 * este a oeste, pero en el mapa el resto de la cuadra es del solar y del mercado, que conservan su ancho; las lecturas
 * de cada plano están en docs/san-jacinto-georreferencia.json (`plaza_por_plano`).
 *
 * Desde 1936 (#639), la plaza del plano DCN de 1936: la cuadra se parte en unidades propias (tools/geo/referencias/
 * 1936-cuadras.json), el mercado va en su lugar (src/hitos/datos/san-jacinto.js, MERCADO_1936) y la plaza es lo que el
 * plano deja en blanco al oeste de él, con el escalón que el mercado le mete a media cuadra, recortada a 3 m de los
 * ejes de las calles de 1936 como toda unidad de esa época y a 1 m del mercado.
 *
 * En el centro, de 1889 a 1936, el pedestal de la estatua de Antonio Leocadio Guzmán, a ras, como suelo de piedra
 * (como el de La India en src/hitos/datos/parques.js): el plano de 1936 dibuja un cuadrado de unos 3 m en el centro de
 * la plaza, y Landaeta Rosales dice que la estatua se puso en el centro, donde estaba la pila. Ninguna fuente da la
 * altura del pedestal ni de la estatua: no se levantan. La pila de piedra (1845–1879), la de mármol (1879–1883), la
 * baranda y el reloj de sol no se dibujan: ninguna fuente da su forma, sus medidas ni, para el reloj, su sitio.
 */
import { rectanguloPx } from './marco.js'
import { BORDE, CUERPO_NORTE, SUR, enSolar } from './san-jacinto.js'
import { PIEDRA, TIERRA, ALTO_SUELO_M, aMetrosDelMarco, sueloDeCapa } from './trazado-suelo.js'

const JUNTA_M = 1 // entre la plaza y el borde oeste del mercado
const OESTE_MANZANA_M = 108 // el borde oeste de la manzana del mapa, desde su esquina noreste
const desde = BORDE + CUERPO_NORTE.ancho + JUNTA_M
const hasta = OESTE_MANZANA_M - BORDE
const norte = 2 * BORDE
const sur = BORDE + CUERPO_NORTE.fondo

/** El cuadro: `ancho` corre hacia el sur (el eje del marco) y `fondo`, de este a oeste. */
export const CUADRO_VENEZOLANO = Object.freeze({ ancho: sur - norte, fondo: hasta - desde })
const [x, y] = enSolar((desde + hasta) / 2, (norte + sur) / 2)
export const MARCO_VENEZOLANO = Object.freeze({ x, y, eje: SUR })

/** El lado del pedestal: el cuadrado del plano de 1936 mide 6 × 5 px (3 × 2,5 m, ±0,5 m); va un cuadrado de 3 m. */
export const PEDESTAL_LADO_M = 3
const ALTO_PEDESTAL_M = 0.4 // 15 cm sobre la losa de la terraza (0,25 m): a ras, solo la huella
const m = PEDESTAL_LADO_M / 2
const PEDESTAL = Object.freeze([[-m, -m], [m, -m], [m, m], [-m, m]])

const LANDAETA_PILAS = 'Manuel Landaeta Rosales, Estatuas y pilas antiguas de Caracas (1907), dominio público: https://archive.org/details/estatuasypilasan00land'
/** El cuadro de 1772 a 1911, en píxeles del plano. */
export const CUADRO_VENEZOLANO_PX = Object.freeze(rectanguloPx(MARCO_VENEZOLANO, CUADRO_VENEZOLANO.ancho, CUADRO_VENEZOLANO.fondo))

/**
 * Desde 1936, la plaza del plano de 1936 en tres piezas convexas (de norte a sur: hasta el escalón del mercado, a su
 * lado y debajo), en píxeles del mosaico. Su contorno es el blanco del plano (de x ≈ 9298–9312 a 9384 y de y ≈ 7022
 * a 7130) menos el interior de la cara de 1936 (3 m de los ejes: por el oeste, la calle que la costura de las dos
 * hojas tapa) y menos el recinto del mercado de 1936 con 1 m de junta. Lecturas en docs/san-jacinto-georreferencia.json.
 */
export const PLAZA_1936_PX = Object.freeze([
  [[9323.6, 7024.7], [9383.1, 7037.9], [9383.5, 7046.6], [9379.1, 7066.1], [9359.6, 7061.8], [9317.9, 7052.6]],
  [[9317.9, 7052.6], [9359.6, 7061.8], [9352.6, 7093.0], [9311.55, 7083.8]],
  [[9311.55, 7083.8], [9352.6, 7093.0], [9372.2, 7097.4], [9365.1, 7129.0], [9304.9, 7116.4]],
])
/** El contorno de las tres piezas juntas: el suelo de tierra de 1936. */
const CONTORNO_1936_PX = [[9323.6, 7024.7], [9383.1, 7037.9], [9383.5, 7046.6], [9379.1, 7066.1], [9359.6, 7061.8], [9352.6, 7093.0], [9372.2, 7097.4], [9365.1, 7129.0], [9304.9, 7116.4]]
/** El cuadrado del pedestal en el plano de 1936 (de x = 9337 a 9344 y de y = 7075 a 7080): el ancla de la plaza. */
export const PEDESTAL_1936_PX = Object.freeze([9340.5, 7077.5])
const ALTO_PEDESTAL_1936_M = ALTO_SUELO_M + 0.15 // 15 cm sobre el suelo de tierra, como el de antes sobre la losa

const etapas = [
  { nace: 1, muere: 5, poligonos: [CUADRO_VENEZOLANO_PX] },
  { nace: 5, poligonos: PLAZA_1936_PX },
]
// el pedestal de 1936, en píxeles: un cuadrado de PEDESTAL_LADO_M alineado con el marco, centrado en el del plano
const [pa, pb] = aMetrosDelMarco(MARCO_VENEZOLANO)(PEDESTAL_1936_PX)
const PEDESTAL_1936_CUADRADO_PX = rectanguloPx(MARCO_VENEZOLANO, PEDESTAL_LADO_M, PEDESTAL_LADO_M, pa, pb)

export const plazaVenezolano = Object.freeze({
  id: 'plaza-venezolano', nombre: 'Plaza de San Jacinto', ...MARCO_VENEZOLANO, nace: 1, muere: 0,
  // el cuadro hasta 1911; desde 1936, la plaza del plano de 1936 (#639)
  planta: [], transitable: true,
  plantaPorEpoca: etapas.map(({ nace, muere, poligonos }) => ({ nace, muere, poligonos, suprime: poligonos })),
  suprimePorEpoca: etapas.flatMap(({ nace, muere, poligonos }) => poligonos.map((poligono) => ({ nace, muere, poligono }))),
  partes: [
    { tipo: 'terraza', ancho: CUADRO_VENEZOLANO.ancho, fondo: CUADRO_VENEZOLANO.fondo, nace: 1, muere: 5, piso: 'tierra' },
    sueloDeCapa(MARCO_VENEZOLANO, [[CONTORNO_1936_PX.flat()]], { nace: 5, color: TIERRA }),
    // de 1889 (la estatua, de 1882 o 1883, cayó el 25-10-1889) a 1936 (el plano la dibuja); en 1946, nada la muestra.
    // En 1889 y 1911, en el centro del cuadro; en 1936, en el punto del plano
    { tipo: 'prismas', poligonos: [PEDESTAL], alto: ALTO_PEDESTAL_M, color: PIEDRA, nace: 3, muere: 5 },
    // como suelo y no como prisma: va sobre el suelo dibujado, como la plaza, y no sobre el ancla del hito, que queda
    // en el cuadro de antes, a unos 14 m y más abajo en la cuesta (como prisma, el suelo de la plaza lo tapaba)
    sueloDeCapa(MARCO_VENEZOLANO, [[PEDESTAL_1936_CUADRADO_PX.flat()]], { nace: 5, muere: 6, alto: ALTO_PEDESTAL_1936_M, color: PIEDRA }),
  ],
  fuente: `Exato mapa de 1772 (la plaza en blanco al oeste y al norte del símbolo de la iglesia); plano de Jesurún de 1843 (plaza en blanco, y «San Jacinto» entre las plazas en el texto al pie); plano de Mestre de 1889 («B», plaza «del Venezolano», en verde); plano de Razetti de 1911, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS» («S ” El Venezolano — E 2.», y en monumentos «” de A. L. Guzmán»); plano DCN de 1936 («Plaza El Venezolano»); plano DCN de 1946 (el mismo blanco, sin rótulo); pilas, estatua y baranda: ${LANDAETA_PILAS}; el pedestal: el cuadrado de unos 3 m que el plano DCN de 1936 dibuja en el centro de la plaza; derribo de la estatua el 25-10-1889 y reposición el 24-7-1893: Wikipedia, «Plaza El Venezolano», https://es.wikipedia.org/wiki/Plaza_El_Venezolano; reloj de sol de 1802, mercado de 1809, cárcel de 1828, estatua de 1882, reforma de 1967: https://guiaccs.com/obras/plaza-el-venezolano-antigua-plaza-de-san-jacinto/ y Fundación Arquitectura y Ciudad, https://fundaayc.com/2024/06/09/sabia-usted-117/; la plaza de 1933 a 1953 (Revista Élite, 1933; José Veloso Saad): https://urbanoycotidiano.wordpress.com/2014/05/28/un-paseo-por-el-mercado-de-san-jacinto-y-la-plaza-el-venezolano-de-1900-1950/`,
  verificar: [
    `El cuadro (${String(CUADRO_VENEZOLANO.ancho).replace('.', ',')} × ${CUADRO_VENEZOLANO.fondo} m) es el espacio entre el mercado y el borde oeste de la manzana del mapa, no un borde leído en un plano, y va de 1772 a 1911. Los planos calzados dan otra plaza: la «B» de 1889 mide unos 42 × 47 m, con una franja libre de unos 20 m hasta el mercado; la de 1911, unos 42 × 40 m, pegada al mercado (la rosa de los vientos tapa su borde norte); la de 1936, unos 40 × 47 m, también pegada al mercado. No se usan: la manzana del mapa (la de 1772, en todas las épocas) es 16 m más angosta que la cuadra de 1936 y el solar de 1889 y el mercado se quedan con su ancho; por eso, hasta 1911, no se ensancha. Desde 1936 la cuadra se parte en unidades leídas en el plano de 1936 (#639) y la plaza es la de ese plano: unos 32 × 47 m (recortada a 3 m del eje de la calle del oeste del modelo; el plano da unos 37 m, pero su calle del oeste se pierde en la unión de las dos hojas), con el escalón del mercado. En 1772 y 1843 el blanco de los planos cruza la calle del norte; dentro de la manzana, en 1772 llega unos 15 m más al sur que el cuadro, y en 1843 unos 20 m más al este, hasta donde el mapa pone la iglesia.`,
    'El piso es de tierra en las seis épocas: el verde de 1889 es el color con que Mestre pinta todas las plazas y no prueba un jardín. Los planos no dibujan árboles en la plaza en ninguna época, y ninguna descripción dice si los había: no se ponen, sin afirmar que no los hubiera.',
    'El pedestal es la huella del cuadrado de unos 3 m que el plano de 1936 dibuja en el centro de la plaza, a ras: ni la altura del pedestal ni la de la estatua de Antonio Leocadio Guzmán están publicadas, así que no se levantan. En 1889 y 1911 va en el centro del cuadro del mapa, no en el punto del plano, que cae a unos 14 m de él; en 1936, en el punto del plano (píxel 9340,5; 7077,5 del mosaico), que es el ancla de la plaza de ese año. En 1889 va aunque la estatua cayó el 25-10-1889: no se sabe en qué mes se levantó el plano de Mestre. En 1946 no va: el plano no lo dibuja y ninguna fuente dice que la estatua siguiera.',
    'La pila de piedra (traída de San Pablo en 1845), la de mármol «la India» (en el centro de 1879 a 1883, y después junto a la baranda oriental hasta 1891), la baranda y el reloj de sol no se dibujan: no se halló su forma ni sus medidas, y del reloj de sol tampoco su sitio antes de la reforma de 1967.',
  ],
})
