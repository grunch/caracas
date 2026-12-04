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
 * mide 23 m de este a oeste, contra los unos 42 del plano de 1936.
 *
 * La pila de piedra (1845–1879), la de mármol (1879–1883), la estatua de Antonio Leocadio Guzmán (desde 1883), la
 * baranda y el reloj de sol no se levantan: ninguna fuente consultada da su forma ni sus medidas.
 */
import { rectanguloPx } from './marco.js'
import { BORDE, CUERPO_NORTE, SUR, enSolar } from './san-jacinto.js'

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

const LANDAETA_PILAS = 'Manuel Landaeta Rosales, Estatuas y pilas antiguas de Caracas (1907), dominio público: https://archive.org/details/estatuasypilasan00land'
const planta = [rectanguloPx(MARCO_VENEZOLANO, CUADRO_VENEZOLANO.ancho, CUADRO_VENEZOLANO.fondo)]

export const plazaVenezolano = Object.freeze({
  id: 'plaza-venezolano', nombre: 'Plaza de San Jacinto', ...MARCO_VENEZOLANO, nace: 1, muere: 0,
  planta, transitable: true, suprime: planta,
  partes: [{ tipo: 'terraza', ancho: CUADRO_VENEZOLANO.ancho, fondo: CUADRO_VENEZOLANO.fondo, nace: 1, piso: 'tierra' }],
  fuente: `Exato mapa de 1772 (la plaza en blanco al oeste y al norte del símbolo de la iglesia); plano de Jesurún de 1843 (plaza en blanco, y «San Jacinto» entre las plazas en el texto al pie); plano de Mestre de 1889 («B», plaza «del Venezolano», en verde); plano de Razetti de 1911, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS» («S ” El Venezolano — E 2.», y en monumentos «” de A. L. Guzmán»); plano DCN de 1936 («Plaza El Venezolano»); plano DCN de 1946 (el mismo blanco, sin rótulo); pilas, estatua y baranda: ${LANDAETA_PILAS}`,
  verificar: [
    `El cuadro (${String(CUADRO_VENEZOLANO.ancho).replace('.', ',')} × ${CUADRO_VENEZOLANO.fondo} m) es el espacio entre el mercado y el borde oeste de la manzana del mapa, no un borde leído en un plano: la plaza del plano de 1936 mide unos 42 × 47 m, pero la manzana del mapa es 16 m más angosta que la cuadra de 1936 y el mercado se queda con su ancho. Se usa en las seis épocas; en 1772 y 1843 el blanco de los planos es más grande y cruza la calle del norte.`,
    'El piso es de tierra en las seis épocas: el verde de 1889 es el color con que Mestre pinta todas las plazas y no prueba un jardín, y los planos de 1936 y 1946 la dejan en blanco, sin árboles ni canteros.',
    'La pila de piedra (traída de San Pablo en 1845), la de mármol «la India» (en el centro de la plaza de 1879 a 1883), la estatua de Antonio Leocadio Guzmán (desde 1883), la baranda y el reloj de sol no se dibujan: no se halló su forma ni sus medidas.',
  ],
})
