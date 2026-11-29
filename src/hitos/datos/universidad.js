/**
 * La Universidad (el antiguo convento de San Francisco) desde 1889, con su fondo completo (#254): la fachada
 * neogótica de 1872–1876 con el Museo de 1875–1883 como continuación y su torre hexagonal del observatorio, los
 * tres patios del claustro (los mismos del convento), el patio del noroeste y el fondo de la cuadra. El marco es
 * el de siempre: el origen, el medio del frente norte; +a al este, +b al sur. Las medidas de la columna de
 * claustros son las del levantamiento del edificio de hoy; los bordes de la cuadra y los otros patios se leyeron
 * de los planos calzados (docs/universidad-georreferencia.json).
 */
import { EJE_DAMERO, rectanguloPx } from './marco.js'
import { COLUMNA, PATIOS, crujia, corredores } from './convento-san-francisco.js'

const GUIACCS = 'ficha y planta del Palacio de las Academias en la guía de arquitectura de Caracas (ficha firmada IGV): https://guiaccs.com/obras/palacio-de-las-academias/'
const BRICENO = 'Leopoldo Briceño-Iragorry, «El Paraninfo del Palacio de las Academias. Personajes», Gaceta Médica de Caracas 109(3), 2001: https://ve.scielo.org/scielo.php?pid=S0367-47622001000300011&script=sci_arttext'
const IAM = 'ficha de IAM Venezuela (29-9-2015), que cita el catálogo del patrimonio cultural venezolano 2004-2007 del IPC (cita de segunda mano, no cotejada): https://iamvenezuela.org/2015/09/palacio-de-las-academias/'
const WIKIPEDIA = 'https://es.wikipedia.org/wiki/Palacio_de_las_Academias'

const marco = { x: 8645, y: 7192, eje: EJE_DAMERO }
/** La reserva: la cuadra de la Universidad, del frente a la calle del sur y de La Bolsa al muro de la iglesia. */
export const RECINTO = Object.freeze({ a0: -58, a1: COLUMNA.a1, b0: 0, b1: 105 })
/** El patio detrás de la Academia de la Historia: el hueco del plano de 1936, en H en el de 1946 (acá, rectángulo). */
export const PATIO_NOROESTE = Object.freeze({ a0: -47, a1: -35, b0: 10, b1: 31 })
/** El patio del suroeste que el plano de Mestre deja en blanco; el DCN de 1936 raya la cuadra entera y lo cierra. */
export const PATIO_SUROESTE = Object.freeze({ a0: -45, a1: -25, b0: 49, b1: 70 })

const FACHADA = { fondo: 10, alto: 9 } // el frente neogótico; detrás arranca el patio del norte del claustro
const ALTO_ALA = 6 // las alas del Museo y del fondo; sin fuente (ver `verificar`)
const TORRE = { a: -52.5, b: 5, radio: 3.4, alto: 16, lados: 6 } // la del observatorio, sobre el Museo
const DESDE_1936 = { nace: 5 }

/** Un ala rectangular [a0, a1] × [b0, b1]: su rectángulo de colisión y su cuerpo. */
const ala = ({ a0, a1, b0, b1, alto = ALTO_ALA, techo, altoTecho = 2, ...vida }) => {
  const [ancho, fondo] = [a1 - a0, b1 - b0]
  const alLargo = ancho >= fondo // la cumbrera, a lo largo del lado mayor
  return {
    planta: [rectanguloPx(marco, ancho, fondo, (a0 + a1) / 2, (b0 + b1) / 2)],
    partes: [{ tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro: alLargo ? 0 : Math.PI / 2,
      largo: alLargo ? ancho : fondo, ancho: alLargo ? fondo : ancho, alto, techo: techo ?? 'dos', altoTecho, ...vida }],
  }
}

// El frente: la fachada neogótica de Hurtado Manrique (1872–1876) y el Museo (1875–1883) como su continuación,
// de La Bolsa al muro oeste de la iglesia; encima del Museo, la torre hexagonal del observatorio.
const frente = {
  planta: [rectanguloPx(marco, RECINTO.a1 - RECINTO.a0, FACHADA.fondo, (RECINTO.a0 + RECINTO.a1) / 2, FACHADA.fondo / 2)],
  partes: [
    { tipo: 'frenteNeogotico', a: (RECINTO.a0 + RECINTO.a1) / 2, b: FACHADA.fondo / 2, mira: [0, -1], largo: RECINTO.a1 - RECINTO.a0, fondo: FACHADA.fondo, alto: FACHADA.alto },
    { tipo: 'tronco', ...TORRE },
  ],
}
// La columna de claustros del convento, ahora detrás de la fachada: las dos crujías de en medio y los corredores
// de los tres patios. La crujía del fondo solo desde 1936: hasta la reforma de 1930 la fachada sur era abierta
// (Briceño-Iragorry) y el plano de Mestre dibuja el patio del sur abierto a la calle.
const claustro = [
  crujia([PATIOS[0].b1, PATIOS[1].b0]), crujia([PATIOS[1].b1, PATIOS[2].b0]),
  corredores(PATIOS[0]), corredores(PATIOS[1]), corredores(PATIOS[2]),
]
const crujiaDelFondo = crujia([PATIOS[2].b1, COLUMNA.b1], DESDE_1936)
// El cuerpo del Museo y de la Exposición (luego la Academia de la Historia), alrededor del patio del noroeste,
// y el fondo de la cuadra alrededor del patio del suroeste, hasta la hondura de la columna (b = 97).
const oeste = [
  ala({ a0: RECINTO.a0, a1: PATIO_NOROESTE.a0, b0: FACHADA.fondo, b1: PATIO_SUROESTE.b0 }), // el ala de La Bolsa... hasta el patio del suroeste
  ala({ a0: PATIO_NOROESTE.a1, a1: COLUMNA.a0, b0: FACHADA.fondo, b1: PATIO_SUROESTE.b0, techo: 'cuatro', altoTecho: 2.5 }),
  ala({ a0: PATIO_NOROESTE.a0, a1: PATIO_NOROESTE.a1, b0: PATIO_NOROESTE.b1, b1: PATIO_SUROESTE.b0 }),
]
const fondo = [
  ala({ a0: RECINTO.a0, a1: PATIO_SUROESTE.a0, b0: PATIO_SUROESTE.b0, b1: COLUMNA.b1 }),
  ala({ a0: PATIO_SUROESTE.a1, a1: COLUMNA.a0, b0: PATIO_SUROESTE.b0, b1: COLUMNA.b1, techo: 'cuatro', altoTecho: 2.5 }),
  ala({ a0: PATIO_SUROESTE.a0, a1: PATIO_SUROESTE.a1, b0: PATIO_SUROESTE.b1, b1: COLUMNA.b1, techo: 'cuatro', altoTecho: 2.5 }),
]
const cierreDelSuroeste = ala({ ...PATIO_SUROESTE, alto: 5, techo: 'cuatro', altoTecho: 2, ...DESDE_1936 })

const desde1889 = [frente, ...claustro, ...oeste, ...fondo]
const desde1936 = [crujiaDelFondo, cierreDelSuroeste]
const recinto = [rectanguloPx(marco, RECINTO.a1 - RECINTO.a0, RECINTO.b1 - RECINTO.b0, (RECINTO.a0 + RECINTO.a1) / 2, (RECINTO.b0 + RECINTO.b1) / 2)]

export const universidad = Object.freeze({
  id: 'universidad', nombre: 'Universidad Central (antiguo convento de San Francisco)', ...marco, nace: 3, muere: 0,
  planta: desde1889.flatMap((p) => p.planta),
  plantaPorEpoca: [{ nace: 5, poligonos: desde1936.flatMap((p) => p.planta) }],
  suprime: recinto, sinArboles: recinto, solarCompleto: true,
  partes: [...desde1889, ...desde1936].flatMap((p) => p.partes),
  fuente: `Plano de Mestre de 1889 (3 «Universidad»: la cuadra edificada con tres patios en fila, el del sur abierto a la calle, y un patio en blanco al suroeste; el número 4 rotula otro cuerpo junto a La Bolsa, cuyo nombre no se leyó porque la leyenda de Mestre no está transcrita en el repo); plano de Razetti de 1911 (16, la franja de los claustros de calle a calle; 24 y 25, al noroeste); plano DCN de 1936 («Universidad Central» y «Academia de la Historia»: la cuadra entera rayada, con el frente de a = −58 a 50, los dos patios grandes y el hueco del noroeste); plano DCN de 1946 (lo mismo, con el patio del noroeste en forma de H); ${GUIACCS} (medidas de la columna de claustros, leídas de su escala gráfica; el edificio de hoy es el Palacio de las Academias); fachada neogótica de 1872–1876 de Juan Hurtado Manrique, Museo de 1875–1883 «una continuación de la fachada» coronado por «la torre de planta hexagonal proyectada como observatorio» y Exposición Nacional de 1883: ${IAM}; paraninfo de 1876 y fachada sur abierta hasta la reforma de 1930: ${BRICENO}; fachada norte extendida en 1922: ${WIKIPEDIA} (sin citas); foto de fines del XIX (fuentes/imagenes/1895-commons-universidad-palacio-de-las-academias: la fachada con su torre central de reloj)`,
  verificar: [
    'El interior fuera de la columna de claustros es una lectura de los planos calzados, no un levantamiento: Mestre (1889) queda corrido de 10 a 15 m al oeste en esta cuadra y solo da el orden de los cuerpos; el DCN de 1936 raya la cuadra sin separar sus partes. Las alas del oeste y del fondo van como volúmenes lisos.',
    'Todas las alturas sin fuente: 9 m el cuerpo de la fachada (como el modelo anterior; la parte frenteNeogotico la dibuja con un gablete central que llega a 20,2 m y con 12 m en los extremos), 6 m las alas, 5 m las crujías del claustro (las del convento: la guía de arquitectura dice que la reforma de 1872-76 mantuvo la altura; Wikipedia le atribuye un segundo piso; Briceño-Iragorry pone el paraninfo en el piso alto de la fachada norte).',
    'La torre del observatorio: el lugar (sobre el Museo, la continuación oeste de la fachada) y la planta hexagonal son de la ficha de IAM Venezuela; la altura (16 m) es una proporción, sin medida, y el remate va llano porque no se halló una vista cotejada. Así puesta, la torre asoma 4 m sobre el frente que la rodea (12 m), pero queda por debajo del gablete central con su aguja (20,2 m): no es lo más alto del conjunto.',
    'El patio del suroeste es el que Mestre deja en blanco, corrido por su calce (±10 m); se cierra en 1936 porque el DCN raya la cuadra entera, sin que se sepa en qué año se cubrió. El del noroeste va rectangular; el plano de 1946 lo dibuja en H.',
    'La crujía del fondo del claustro nace en 1936 por la reforma de 1930 de la fachada sur (Briceño-Iragorry: «era abierta, con escalinatas»); la escalinata y la estatua de Bolívar que describe no se dibujan.',
    'La extensión de la fachada norte de 1922 (Wikipedia, sin citas) no se diferencia: el frente va igual de 1889 a 1946, porque el Museo de 1875-1883 ya lo llevaba de La Bolsa a la iglesia (IAM).',
    'En 1911 Razetti pinta de rojo solo la franja de los claustros y los cuerpos 24 y 25: el resto de la cuadra va acá igual que en 1889 y 1936, sin fuente propia de esa época.',
    'La reserva cubre la cuadra de calle a calle (b = 105): desde 1889 el conjunto ocupa más de la mitad de la manzana U1772-0202 y la regla R13 la retira entera al regenerar los datos.',
    'El frente va en la línea del de siempre; el hito de la iglesia tiene su fachada 8 m más al norte (#323). No se movió ninguno, y la marca tampoco.',
    'Los cuerpos entre la torre central de reloj de la foto de fines del XIX y el resto de la fachada no se modelan aparte: la parte frenteNeogotico pone el gablete central con su aguja.',
    'La foto de 1880 con la estatua de Guzmán Blanco (fuentes/imagenes) sigue con la identificación dudosa y ya no se usa como fuente del frente; la estatua no se modela.',
  ],
})
