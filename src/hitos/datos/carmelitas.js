/**
 * La esquina de Carmelitas (#255): dos inmuebles distintos, uno a cada lado del cruce.
 *
 * - Al noreste, el convento de las carmelitas descalzas (1772 y 1843): dos hitos, `carmelitas` (iglesia, claustro
 *   procesional y casa del capellán) y `carmelitas-celdas` (el cuerpo de celdas, el claustro de los lavaderos, los
 *   corrales y la huerta), porque el terreno sube unos 4 m hacia el norte y cada hito toma una sola cota. La planta
 *   es la de los «planos altos y bajos» de 1736 del Archivo General de Indias, en el redibujo de la Fundación CIEV.
 *   Desde 1889 el solar es el Ministerio de Hacienda: va como volumen genérico con la planta del plano de 1936 y sin
 *   alzado con fuente (src/hitos/datos/hacienda.js, #565).
 * - Al suroeste, la casa que fue de los Tovar, Comandancia de Armas y Ministerio de Guerra y Marina: se dibuja
 *   desde 1936, reformada en 1932 para la Oficina Principal de Correos, como la describe la Guía de Caracas.
 *
 * Las dos plantas se miden desde la esquina de su manzana en el mapa, hacia adentro: ninguna pisa la calle.
 * Evidencias, tolerancias y dudas en docs/carmelitas-integracion.md.
 */
import { rectanguloPx } from './marco.js'

const CIEV = 'Fundación CIEV, «El convento de carmelitas descalzas de Caracas, una historia del siglo XVIII» (sin autor ni fecha): https://fundacionciev.com/convento-carmelitas-descalzas-caracas'
const GUIA = 'Iván González Viso, María Isabel Peña y Federico Vegas, Caracas del valle al mar. Guía de arquitectura y paisaje, obra 18: https://guiaccs.com/en/obras/post-and-telegraph-building/'
const BORDE = 0.5 // m que se dejan entre el hito y la línea de fachada de la manzana

// ---------------------------------------------------------------------------------------------------------------
// El convento. Manzana del mapa U1772-0067 (la misma en las seis épocas): esquina suroeste en (8691, 6402), lado
// sur hacia (8933, 6449). `a` corre al este por el frente sur y `n`, al norte, hacia adentro.
// ---------------------------------------------------------------------------------------------------------------
const ESQUINA_CONVENTO_PX = [8691, 6402]
const ESTE = [0.9817, 0.1907]
/** Metros por píxel del redibujo de CIEV (4169 px de ancho): no trae escala; ver `verificar`. */
export const ESCALA_PLANO_1736 = 0.04
const m = (px) => Math.round(px * ESCALA_PLANO_1736 * 10) / 10
// Lo leído del plano bajo, en metros desde el ángulo suroeste del edificio (a al este, n al norte)
export const CONVENTO = Object.freeze({
  ancho: m(1415), fondo: m(1880), // el cercado entero: 56,6 × 75,2 m
  iglesia: Object.freeze({ largo: m(1125), ancho: m(215), coro: m(245), nave: m(995), puertas: Object.freeze([m(351), m(563)]) }),
  alaOeste: m(175), // portería, torno y locutorios abajo; celdas arriba
  claustro: Object.freeze({ a0: m(175), a1: m(665), n0: m(215), n1: m(705), corredor: 3.4 }),
  alaEste: m(815), // hasta dónde llega, al este, lo de dos pisos (sacristía interior y sala del capítulo)
  capellan: Object.freeze({ a0: m(1045), a1: m(1185), n1: m(795) }),
  celdas: Object.freeze({ n0: m(705), n1: m(875), n2: m(1345), a0: m(325), a1: m(625) }), // n0–n1: el cuerpo que cruza; hasta n2: las alas
  lavaderos: Object.freeze({ a1: m(925), corredor: 4.4 }),
  huerta: Object.freeze({ n0: m(815) }),
})

const ALTO_PISO = 3.2
const ALTO_IGLESIA = 8
const ALTO_TAPIA = 3.4
const C = CONVENTO

/** Marco de un hito del convento con el origen en (a0, n0) de la planta: +a al este, +b al sur. */
function marcoConvento(a0, n0) {
  const [a, n] = [BORDE + a0, BORDE + n0]
  const marco = {
    x: ESQUINA_CONVENTO_PX[0] + 2 * (a * ESTE[0] + n * ESTE[1]),
    y: ESQUINA_CONVENTO_PX[1] + 2 * (a * ESTE[1] - n * ESTE[0]),
    eje: ESTE,
  }
  /** Un ala de a0 a a1 y de n0 a n1: su rectángulo de colisión y su cuerpo, con la cumbrera a lo largo. */
  const ala = (a0b, a1b, n0b, n1b, alto, extra = {}) => {
    const [ancho, fondo] = [a1b - a0b, n1b - n0b]
    const [ca, cb] = [(a0b + a1b) / 2 - a0, -((n0b + n1b) / 2 - n0)]
    const aLoLargo = ancho >= fondo
    return {
      planta: rectanguloPx(marco, ancho, fondo, ca, cb),
      parte: { tipo: 'cuerpo', a: ca, b: cb, giro: aLoLargo ? 0 : Math.PI / 2, largo: Math.max(ancho, fondo), ancho: Math.min(ancho, fondo), alto, ...extra },
    }
  }
  const recinto = (a0b, a1b, n0b, n1b) => rectanguloPx(marco, a1b - a0b, n1b - n0b, (a0b + a1b) / 2 - a0, -((n0b + n1b) / 2 - n0))
  const enMarco = (a, n) => [a - a0, -(n - n0)]
  return { marco, ala, recinto, enMarco }
}

// --- La iglesia sobre la calle del sur, el claustro procesional detrás y la casa del capellán al este ---
const cl = C.claustro
const sur = marcoConvento((cl.a0 + cl.a1) / 2, (cl.n0 + cl.n1) / 2) // la cota, la del medio del claustro
const DOS_PISOS = 2 * ALTO_PISO
const alasSur = [
  sur.ala(0, C.iglesia.nave, 0, C.iglesia.ancho, ALTO_IGLESIA, { altoTecho: 2.6 }), // coro bajo y alto, cañón y capilla mayor
  sur.ala(C.iglesia.nave, C.iglesia.largo, 0, C.iglesia.ancho, 4.6, { altoTecho: 1.8 }), // la sacristía de los clérigos
  sur.ala(0, C.alaOeste, C.iglesia.ancho, cl.n1, DOS_PISOS, { altoTecho: 1.8 }), // portería y torno; celdas arriba
  sur.ala(cl.a1, C.alaEste, C.iglesia.ancho, cl.n1, DOS_PISOS, { altoTecho: 1.8 }), // sacristía interior; sala del capítulo arriba
  // los cuatro corredores del claustro, de dos pisos («claustro alto»)
  sur.ala(cl.a0, cl.a1, cl.n0, cl.n0 + cl.corredor, DOS_PISOS, { altoTecho: 0.9 }),
  sur.ala(cl.a0, cl.a1, cl.n1 - cl.corredor, cl.n1, DOS_PISOS, { altoTecho: 0.9 }),
  sur.ala(cl.a0, cl.a0 + cl.corredor, cl.n0 + cl.corredor, cl.n1 - cl.corredor, DOS_PISOS, { altoTecho: 0.9 }),
  sur.ala(cl.a1 - cl.corredor, cl.a1, cl.n0 + cl.corredor, cl.n1 - cl.corredor, DOS_PISOS, { altoTecho: 0.9 }),
  sur.ala(C.capellan.a0, C.capellan.a1, C.iglesia.ancho, C.capellan.n1, 3.6, { altoTecho: 1.5 }), // sala del capellán y cuarto del sacristán
]
// «dos puertas de entrada por donde hoy es la Av. Urdaneta»: las dos, en el muro del sur
const puertas = C.iglesia.puertas.map((a) => {
  const [pa, pb] = sur.enMarco(a, 0)
  return { tipo: 'portadaLateral', a: pa, b: pb, mira: [0, 1], ancho: 3.4, alto: 5 }
})
const recintoSur = [sur.recinto(0, C.capellan.a1, 0, C.capellan.n1)]

const FUENTE_CONVENTO = `«Planos altos y bajos del convento de religiosas carmelitas descalzas, construido en la ciudad de Caracas […], 1736», Archivo General de Indias, redibujados y publicados por la ${CIEV}; el mismo texto: iglesia de una nave con dos puertas a la calle del sur, coro en la esquina y puertas del claustro sobre la calle del oeste; símbolo de iglesia del plano de 1772 y letra H «Conv. de Carmelitas» del plano de Jesurún de 1843, que deja en blanco un recuadro de unos 28 × 8 m sobre el frente sur`
const DUDAS_CONVENTO = [
  `Tamaño: el redibujo de CIEV no trae escala. Se puso a ${ESCALA_PLANO_1736} m por píxel de su imagen (4169 px de ancho), entre dos calces que no coinciden: 0,043 si el cercado mide de ancho lo que el recuadro 18 del plano de Mestre de 1889 (unos 62 m), y 0,035 si de fondo llega al lindero de la iglesia de Altagracia en el plano de 1936 (68 m). El error puede ser de un 10 %: 5 m en el frente y 7 m en el fondo. No se cotejó con el original del Archivo General de Indias, que debería traer su escala en varas.`,
  'Orientación: el redibujo rotula «Av. Urdaneta» a la izquierda y su rosa pone el norte a la derecha, lo que dejaría la iglesia sobre un lindero interior de la manzana. Acá va como dice el texto de la misma página (puertas de la iglesia a la calle del sur, coro en la esquina con la Norte 4, portería sobre esa calle) y como la ponen los planos de 1772 y 1843, que dibujan la iglesia sobre el frente sur. La contradicción de la lámina queda sin resolver.',
  'Alturas sin fuente: ninguna está medida. Los planos dan dos pisos (celdas y claustro alto arriba) y un coro alto sobre el bajo; los 3,2 m por piso y los 8 m de la nave son proporción.',
  'Lugar: medido desde la esquina suroeste de la manzana del mapa (U1772-0067), no desde el plano de 1843, cuyo calce es de 12,4 m RMS. El frente sur de la manzana del mapa queda de 2 a 5 m al sur del que dibuja el plano de 1936.',
  'El plano es de 1736, cuando el convento empezó a ocuparse. En 1772 va igual: no se halló qué se hizo entre tanto. Entre 1808 y 1809 hubo «algunas remodelaciones» (CIEV) que no se distinguen.',
  'En 1843 va igual que en 1772: el terremoto de 1812 dejó el monasterio «en ruinas» y las monjas volvieron «apenas se concluyeron las reparaciones» (CIEV, sin fecha ni detalle). Una profesión de 1826 y las 17 monjas exclaustradas en 1874 lo dan por habitado; cómo quedó reparado, no se halló.',
  'Simplificado: los corredores van como cuerpos cerrados, sin arcos; el patio con tanque, la cocina, el refectorio y la enfermería del plano alto no se distinguen dentro de sus alas; la casa del capellán va como un solo cuerpo. Sin torre ni espadaña: el plano no dibuja ninguna.',
]

export const carmelitas = Object.freeze({
  id: 'carmelitas', nombre: 'Convento de las Carmelitas Descalzas: iglesia y claustro', ...sur.marco, nace: 1, muere: 3,
  planta: alasSur.map((p) => p.planta), suprime: recintoSur, sinArboles: recintoSur, solarCompleto: true,
  partes: [...alasSur.map((p) => p.parte), ...puertas],
  fuente: FUENTE_CONVENTO,
  verificar: DUDAS_CONVENTO,
})

// --- Detrás: el cuerpo de celdas, el claustro de los lavaderos, los corrales y la huerta ---
const ce = C.celdas
const lav = C.lavaderos
const norte = marcoConvento(C.alaOeste, ce.n2) // la cota, la del fondo de lo edificado: lo más alto
const tapia = (a0, a1, n0, n1) => norte.ala(a0, a1, n0, n1, ALTO_TAPIA, { techo: 'plano' })
const GRUESO = 0.6
const alasNorte = [
  norte.ala(0, C.alaEste, ce.n0, ce.n1, DOS_PISOS, { altoTecho: 1.8 }), // refectorio y escalera; celdas arriba
  norte.ala(0, C.alaOeste, ce.n1, ce.n2, DOS_PISOS, { altoTecho: 1.8 }), // locutorios y proveeduría; celdas arriba
  norte.ala(ce.a0, ce.a1, ce.n1, ce.n2, DOS_PISOS, { altoTecho: 2.2 }), // sala de profundis, fregadero y cocina; celdas arriba
  // el claustro de los lavaderos: corredores de un piso al sur y al norte de su patio
  norte.ala(ce.a1, lav.a1, ce.n1, ce.n1 + lav.corredor, ALTO_PISO, { altoTecho: 1 }),
  norte.ala(ce.a1, lav.a1, ce.n2 - lav.corredor, ce.n2, ALTO_PISO, { altoTecho: 1 }),
  tapia(lav.a1 - GRUESO, lav.a1, ce.n1 + lav.corredor, ce.n2 - lav.corredor),
  // la tapia de los corrales y de la huerta
  tapia(0, GRUESO, ce.n2, C.fondo),
  tapia(0, C.ancho, C.fondo - GRUESO, C.fondo),
  tapia(C.ancho - GRUESO, C.ancho, C.huerta.n0, C.fondo - GRUESO),
  tapia(C.capellan.a1, C.ancho - GRUESO, C.huerta.n0, C.huerta.n0 + GRUESO),
]
const recintoNorte = [norte.recinto(0, C.ancho, C.capellan.n1, C.fondo), norte.recinto(0, C.alaEste, ce.n0, C.capellan.n1)]

export const carmelitasCeldas = Object.freeze({
  id: 'carmelitas-celdas', nombre: 'Convento de las Carmelitas Descalzas: celdas, lavaderos y huerta', ...norte.marco, nace: 1, muere: 3,
  planta: alasNorte.map((p) => p.planta), suprime: recintoNorte, sinArboles: recintoNorte, solarCompleto: true,
  partes: alasNorte.map((p) => p.parte),
  fuente: FUENTE_CONVENTO,
  verificar: [
    ...DUDAS_CONVENTO.slice(0, 4),
    'Los corrales (16 y 46 del plano) y la huerta (23) van como suelo libre dentro de su tapia, sin árboles ni cultivos: el plano solo los nombra. La tapia, de 3,4 m, es proporción.',
    'Es un hito aparte del de la iglesia solo porque el terreno sube hacia el norte y cada hito toma una cota: el escalón entre los dos no está en ninguna fuente.',
  ],
})

// ---------------------------------------------------------------------------------------------------------------
// Correos. Manzana del mapa U1772-0199: esquina noreste en (8672, 6414), lado norte desde (8422, 6368). Coincide
// con el recuadro rayado «Ofic. Principal de Correos» del plano de 1936 a menos de 1,5 m.
// ---------------------------------------------------------------------------------------------------------------
const ESQUINA_CORREOS_PX = [8672, 6414]
const ESTE_CORREOS = [0.9835, 0.181]
/** Rectángulo medio del recuadro de 1936 (lados de 28,3 + ochava, 38,5, 32 y 36 m) y lo que dice la Guía. */
export const CORREOS = Object.freeze({ ancho: 31, fondo: 37.5, ochava: 4.1, pisos: 3, altoPiso: 4.5, patioM2: 260 })
const K = CORREOS
// el lado este de la manzana no es perpendicular al norte: a 38 m de fondo se corre 1 m al oeste
const RETIRO_ESTE = BORDE + 1
// crujía que deja un patio de 260 m²
const CRUJIA = (() => {
  const [s, p] = [K.ancho + K.fondo, K.ancho * K.fondo - K.patioM2]
  return Math.round(((s - Math.sqrt(s * s - 4 * p)) / 4) * 10) / 10
})()
const aCentro = -(RETIRO_ESTE + K.ancho / 2)
const correosMarco = {
  x: ESQUINA_CORREOS_PX[0] + 2 * (aCentro * ESTE_CORREOS[0] - BORDE * ESTE_CORREOS[1]),
  y: ESQUINA_CORREOS_PX[1] + 2 * (aCentro * ESTE_CORREOS[1] + BORDE * ESTE_CORREOS[0]),
  eje: ESTE_CORREOS,
} // el medio del frente norte: +a al este, +b al sur
const ALTO = K.pisos * K.altoPiso
const [W2, F, O] = [K.ancho / 2, K.fondo, K.ochava]
const VIDRIO_Y_METAL = 0x9fb3ae
// [a0, a1, b0, b1, alto, extra]: las cuatro crujías, con la del norte y la del este cortadas por la ochava
const cajas = [
  [-W2, W2 - O, 0, CRUJIA], // norte, sobre la Oeste 1
  [W2 - O, W2, O, CRUJIA], // el relleno entre la ochava y la crujía del este
  [W2 - CRUJIA, W2, CRUJIA, F - CRUJIA], // este, sobre la Sur 4
  [-W2, W2, F - CRUJIA, F], // sur, medianera
  [-W2, -W2 + CRUJIA, CRUJIA, F - CRUJIA], // oeste, medianera
]
const cuerpoDe = ([a0, a1, b0, b1], alto, extra = {}) => ({ tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, largo: a1 - a0, ancho: b1 - b0, alto, techo: 'plano', ...extra })
const rectDe = ([a0, a1, b0, b1]) => rectanguloPx(correosMarco, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const patio = [-W2 + CRUJIA, W2 - CRUJIA, CRUJIA, F - CRUJIA]
const DIAGONAL = [Math.SQRT1_2, -Math.SQRT1_2] // hacia el cruce: al noreste
const medioOchava = [W2 - O / 2, O / 2]
const ALTO_FRONTIS = ALTO + 2.6
const hileras = Array.from({ length: K.pisos }, (_, piso) => {
  const vanos = { y: piso * K.altoPiso + K.altoPiso * 0.22, ancho: 1.3, alto: K.altoPiso * 0.55, arco: piso === 0 }
  return [
    { tipo: 'ventanas', a: -O / 2, b: 0, mira: [0, -1], largo: (K.ancho - O) * 0.92, n: 6, ...vanos },
    { tipo: 'ventanas', a: W2, b: (O + F) / 2, mira: [1, 0], largo: (F - O) * 0.92, n: 8, ...vanos },
  ]
}).flat()
const solarCorreos = [rectDe([-W2, W2, 0, F])]
/** Un punto (a, b) del marco de Correos, en píxeles del plano. */
const pxCorreos = (a, b) => [correosMarco.x + 2 * (a * ESTE_CORREOS[0] - b * ESTE_CORREOS[1]), correosMarco.y + 2 * (a * ESTE_CORREOS[1] + b * ESTE_CORREOS[0])]
// el cuerpo de la ochava también choca a pie: el triángulo entre la crujía del norte, el relleno y el chaflán
const plantaOchava = [pxCorreos(W2 - O, 0), pxCorreos(W2, O), pxCorreos(W2 - O, O)]

export const correos = Object.freeze({
  id: 'correos', nombre: 'Oficina Principal de Correos (Carmelitas)', ...correosMarco, nace: 5, muere: 0,
  planta: [...cajas.map(rectDe), plantaOchava], suprime: solarCorreos, sinArboles: solarCorreos, solarCompleto: true,
  partes: [
    ...cajas.map((c) => cuerpoDe(c, ALTO)),
    // «patio central […] cubierto por una estructura de vidrio y metal»
    cuerpoDe(patio, ALTO - 1.2, { techo: 'cuatro', altoTecho: 2, teja: VIDRIO_Y_METAL }),
    // «el acceso en la esquina se destaca por un frontispicio más alto, rematado con un frontón con volutas»
    { tipo: 'cuerpo', a: W2 - O, b: O, giro: Math.PI / 4, largo: O * Math.SQRT2, ancho: O * Math.SQRT2, alto: ALTO_FRONTIS, techo: 'plano' },
    { tipo: 'portadaLateral', a: medioOchava[0], b: medioOchava[1], mira: DIAGONAL, ancho: 3.6, alto: K.altoPiso * 1.2 },
    { tipo: 'frontonDeVolutas', a: medioOchava[0], b: medioOchava[1], h: ALTO_FRONTIS, mira: DIAGONAL, ancho: O * Math.SQRT2, alto: 2.4 },
    ...hileras,
  ],
  fuente: `Recuadro rayado «Ofic. Principal de Correos» del plano DCN de 1936, con la esquina en ochava, contrastado con el recuadro «1» del plano de 1946; ${GUIA}: reforma de Luis Eduardo Chataing (1932) de la casa del conde Martín de Tovar, por encargo de Juan Vicente Gómez; concreto armado, tres pisos, patio central de 260 m² cubierto con vidrio y metal, acceso en la esquina con un frontispicio más alto rematado por un frontón de volutas neobarrocas; conservó muros y las fachadas este y norte. Antes: 17 «Comandancia de armas» (plano de Mestre de 1889) y 7 «Ministerio de Guerra y Marina — N. 4 y O. 1, esquina Carmelitas» (plano de Razetti de 1911).`,
  verificar: [
    'Alturas sin fuente: ninguna está medida. Los tres pisos son los de la Guía; los 4,5 m por piso y los 2,6 m que sube el frontispicio, proporción.',
    'Planta de 31 × 37,5 m: el rectángulo medio del recuadro del plano de 1936 (un cuadrilátero de lados 28,3 m más la ochava al norte, 38,5 al este, 32 al sur y 36 al oeste), no una mensura. Va pegado a la esquina noreste de la manzana del mapa (U1772-0199), que coincide con el recuadro a menos de 1,5 m.',
    'El patio: la Guía da su área (260 m²), no su forma ni su lugar. Va al centro, con crujías iguales por los cuatro lados; la cubierta de vidrio, como un techo bajo a cuatro aguas.',
    'La Guía pone la casa «en el ángulo sureste» de la esquina; el plano de 1936 rotula y raya el suroeste, donde sigue el edificio. Va donde lo pone el plano.',
    'Antes de 1936 no se dibuja. De la casa de 1781 (Fundación Arquitectura y Ciudad, sin fuente citada) solo se halló que era una «mansión colonial» y que la reforma le añadió el tercer piso (Wikipedia, sin cita): ni planta ni alturas. La fecha del paso a Correos (1933 según el issue #255) no se halló en una fuente; el plano de 1936 ya lo rotula.',
    'Vanos, portada y frontón: interpretativos, en el lugar que pide la descripción. Wikipedia llama «neogótica» la fachada de 1932 y la Guía, «neobarroco» el frontón: va el de la Guía, que firma su texto. Sin frisos, pilastras ni herrajes.',
    'Los lados sur y oeste van ciegos (medianeras). Color: la cal de los demás hitos, sin fuente.',
  ],
})

export const esquinaDeCarmelitas = Object.freeze([carmelitas, carmelitasCeldas, correos])
