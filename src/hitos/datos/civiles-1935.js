/**
 * Dos edificios civiles de 1935 (#260): el Palacio de la Gobernación, en el ángulo noreste de la esquina Principal
 * (frente norte de la Plaza Bolívar), y el Ministerio de Fomento, en el ángulo sureste de la esquina de Carmelitas.
 * Las plantas son los recuadros rayados del plano DCN de 1936, medidos desde la esquina de su manzana en el mapa;
 * los volúmenes, lo que describen el catálogo del IPC (citado de segunda mano) y la Guía de arquitectura de
 * Caracas. Van desde 1936. Ninguna altura está medida. El Banco de Venezuela no se dibuja: no se halló fuente
 * escrita fiable de su volumen (docs/civiles-1935-integracion.md).
 */
import { rectanguloPx } from './marco.js'

const BORDE = 0.5 // m que se dejan entre el hito y la línea de fachada de la manzana
const GUIA_GOBERNACION = 'https://guiaccs.com/obras/palacio-de-la-gobernacion-de-caracas/'
const BLOG_IPC = 'http://portaldelahistoriadecaracas.blogspot.com/2010/06/alcaldia-metropolitana-de-caracas.html'
const FAC_421 = 'https://fundaayc.com/2024/09/22/algo-mas-sobre-la-postal-no-421/'
const GUIA_FOMENTO = 'https://guiaccs.com/obras/ministerio-de-fomento-actual-ministerio-de-relaciones-interiores/'
const IAM_FOMENTO = 'https://iamvenezuela.org/2016/07/edificio-de-la-vicepresidencia-de-la-republica/'
const FAC_FOMENTO = 'https://fundaayc.com/2026/06/01/1935-ministerio-de-fomento/'

/** Una hilera de vanos rectos sobre un frente. */
const hilera = (a, b, mira, largo, n, y, alto, ancho = 1.5) => ({ tipo: 'ventanas', a, b, mira, largo, n, y, ancho, alto, arco: false })

// ---------------------------------------------------------------------------------------------------------------
// La Gobernación. Manzana del mapa U1772-0081: esquina suroeste en (8890, 6713), lado sur hacia (9081, 6745).
// `a` corre al este por el frente de la plaza y `b`, al sur. El origen, el centro de la planta.
// ---------------------------------------------------------------------------------------------------------------
const ESQUINA_GOBERNACION_PX = [8890, 6713]
const ESTE_GOBERNACION = [0.9863, 0.1652]
/** Rectángulo medio del recuadro de 1936 (lados de 30,6, 22,8, 29,7 y 18 m) y los pisos del IPC. */
export const GOBERNACION = Object.freeze({ ancho: 30, fondo: 20.5, pisos: 3, altoPiso: 4.5 })
const G = GOBERNACION
// el lado oeste de la manzana no es perpendicular al sur: a 21 m de fondo se corre 1,2 m al este
const RETIRO_OESTE = BORDE + 1.2
const gCentro = [RETIRO_OESTE + G.ancho / 2, BORDE + G.fondo / 2] // al este y al norte de la esquina
const gobernacionMarco = {
  x: ESQUINA_GOBERNACION_PX[0] + 2 * (gCentro[0] * ESTE_GOBERNACION[0] + gCentro[1] * ESTE_GOBERNACION[1]),
  y: ESQUINA_GOBERNACION_PX[1] + 2 * (gCentro[0] * ESTE_GOBERNACION[1] - gCentro[1] * ESTE_GOBERNACION[0]),
  eje: ESTE_GOBERNACION,
}
const ALTO_GOBERNACION = G.pisos * G.altoPiso
const solarGobernacion = [rectanguloPx(gobernacionMarco, G.ancho, G.fondo)]
const [SUR, OESTE] = [[0, 1], [-1, 0]]

export const gobernacion = Object.freeze({
  id: 'gobernacion', nombre: 'Palacio de la Gobernación', ...gobernacionMarco, nace: 5, muere: 0,
  planta: solarGobernacion, suprime: solarGobernacion, sinArboles: solarGobernacion, solarCompleto: true,
  partes: [
    // «un volumen en esquina de planta rectangular […] de tres pisos […] en concreto armado de aspecto monolítico»
    { tipo: 'cuerpo', a: 0, b: 0, largo: G.ancho, ancho: G.fondo, alto: ALTO_GOBERNACION, techo: 'plano' },
    // «una composición de tres grandes portales en su basamento»
    hilera(0, G.fondo / 2, SUR, 15, 3, 0, G.altoPiso * 0.85, 2.8),
    // «y en el cuerpo central una serie de ventanales construidos en acero»
    ...[1, 2].map((piso) => hilera(0, G.fondo / 2, SUR, 17, 5, piso * G.altoPiso + 0.7, G.altoPiso * 0.68, 2)),
    // el costado sobre la calle del oeste: la fachada es «de tipo continua»
    ...[0, 1, 2].map((piso) => hilera(-G.ancho / 2, 0, OESTE, G.fondo * 0.86, 4, piso * G.altoPiso + 0.9, G.altoPiso * 0.6)),
  ],
  fuente: `Recuadro rayado «Palacio de la Gobernación» del plano DCN de 1936; Catálogo del Patrimonio Cultural Venezolano 2004–2007 del IPC (p. 90), citado por el blog Portal de la historia de Caracas (${BLOG_IPC}): resolución de 1933, obra de 1934, inauguración en 1935; volumen de esquina de planta rectangular, tres pisos de concreto armado, fachada de basamento, cuerpo y cornisa, tres grandes portales y ventanales de acero bajo una ancha cornisa; Guía de arquitectura y paisaje de Caracas (${GUIA_GOBERNACION}): 1935, solo se construyó el primer cuerpo de un proyecto para todo el frente norte de la plaza; Fundación Arquitectura y Ciudad (${FAC_421}): proyecto de Gustavo Wallis con Lahalle y Levard, sobre lo que quedaba del edificio del Telégrafo Nacional`,
  verificar: [
    'Alturas sin fuente: ninguna está medida. Los tres pisos son los del IPC, leído en un blog que lo transcribe y no en el catálogo; los 4,5 m por piso, proporción.',
    'Planta de 30 × 20,5 m: el rectángulo medio del recuadro del plano de 1936 (un cuadrilátero de lados 30,6, 22,8, 29,7 y 18 m), sin el patio chico que el plano abre en su lado norte.',
    'Lugar: pegado a la esquina suroeste de la manzana del mapa (U1772-0081), que queda unos 7 m al oeste de la esquina que dibuja el plano de 1936. El edificio va corrido unos 5 m al oeste (de 3,9 a 5,2 m en cada esquina) para no dejar un hueco entre él y la calle; el frente sobre la plaza coincide a menos de 3 m.',
    'El frente principal mira al sur, a la plaza: lo dicen el IPC («ubicado en el frente norte de la plaza Bolívar») y la Guía. Los vanos del costado oeste son interpretación; los lados norte y este van ciegos (medianeras).',
    'La «ancha cornisa», las pilastras, los balcones, el escudo y el asta no se modelan. Color: la cal de los demás hitos, sin fuente.',
    'Antes de 1936 no se dibuja nada propio: en el solar estuvo el edificio de dos plantas del Telégrafo Nacional (Fundación Arquitectura y Ciudad), sin planta ni descripción halladas. El plano de 1889 pone ahí «Correos» (10) y «Telégrafo» (11).',
    'El edificio vecino al este (el museo de Chataing de 1899, luego Prefectura) no es parte del palacio y no se dibuja.',
  ],
})

// ---------------------------------------------------------------------------------------------------------------
// Fomento. Manzana del mapa U1772-0205: esquina noroeste en (8688, 6417), lado norte hacia (8930, 6464).
// `a` corre al este por el frente norte y `b`, al sur. El origen, el medio del frente norte.
// ---------------------------------------------------------------------------------------------------------------
const ESQUINA_FOMENTO_PX = [8688, 6417]
const ESTE_FOMENTO = [0.9817, 0.1907]
/** Rectángulo medio del recuadro de 1936 (56 m de frente; 21 m de fondo al oeste y 32 al este) y lo que dicen las fuentes. */
export const FOMENTO = Object.freeze({ ancho: 56, fondo: 23, radio: 4, pisos: 3, altoPiso: 4.2, semisotano: 1.6 })
const F = FOMENTO
const RETIRO_NORTE = BORDE + 0.9 // lo que salen las cuatro columnas del frente
const fomentoMarco = {
  x: ESQUINA_FOMENTO_PX[0] + 2 * ((BORDE + F.ancho / 2) * ESTE_FOMENTO[0] - RETIRO_NORTE * ESTE_FOMENTO[1]),
  y: ESQUINA_FOMENTO_PX[1] + 2 * ((BORDE + F.ancho / 2) * ESTE_FOMENTO[1] + RETIRO_NORTE * ESTE_FOMENTO[0]),
  eje: ESTE_FOMENTO,
}
const ALTO_FOMENTO = F.semisotano + F.pisos * F.altoPiso
const [W, R] = [F.ancho / 2, F.radio]
// la planta, sin el cuadrado de la esquina noroeste, que es curva
const cuerposFomento = [
  [-W + R, W, 0, F.fondo],
  [-W, -W + R, R, F.fondo],
]
const cajaDe = ([a0, a1, b0, b1]) => ({ tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro: a1 - a0 >= b1 - b0 ? 0 : Math.PI / 2, largo: Math.max(a1 - a0, b1 - b0), ancho: Math.min(a1 - a0, b1 - b0), alto: ALTO_FOMENTO, techo: 'plano' })
const rectDe = (marco, [a0, a1, b0, b1]) => rectanguloPx(marco, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const solarFomento = [rectDe(fomentoMarco, [-W, W, 0, F.fondo])]
/** Un punto (a, b) del marco de Fomento, en píxeles del plano. */
const pxFomento = (a, b) => [fomentoMarco.x + 2 * (a * ESTE_FOMENTO[0] - b * ESTE_FOMENTO[1]), fomentoMarco.y + 2 * (a * ESTE_FOMENTO[1] + b * ESTE_FOMENTO[0])]
// la esquina curva también choca a pie: el triángulo bajo su cuerda
const plantaCurva = [pxFomento(-W + R, 0), pxFomento(-W + R, R), pxFomento(-W, R)]
const NORTE = [0, -1]

export const fomento = Object.freeze({
  id: 'fomento', nombre: 'Ministerio de Fomento', ...fomentoMarco, nace: 5, muere: 0,
  planta: [...cuerposFomento.map((c) => rectDe(fomentoMarco, c)), plantaCurva], suprime: solarFomento, sinArboles: solarFomento, solarCompleto: true,
  partes: [
    // «tres pisos más semisótano», «de apariencia maciza»
    ...cuerposFomento.map(cajaDe),
    // «volumen medianero en esquina, cuya arista es curva»
    { tipo: 'tronco', a: -W + R, b: R, radio: R, alto: ALTO_FOMENTO, lados: 16 },
    // «cuatro columnas ciclópeas» en la fachada norte, con la entrada entre ellas
    { tipo: 'portico', a: 0, b: 0, mira: NORTE, ancho: 13, alto: F.semisotano + 2 * F.altoPiso, columnas: 4, fondo: 0.9, conFronton: false },
    // los vanos del frente norte, a los lados de las columnas, y los del costado oeste
    ...[0, 1, 2].flatMap((piso) => {
      const y = F.semisotano + piso * F.altoPiso + 0.8
      const alto = F.altoPiso * 0.58
      const [desdeOeste, hastaEste] = [-W + R, W]
      return [
        hilera((desdeOeste - 7.5) / 2, 0, NORTE, -7.5 - desdeOeste - 1, 4, y, alto),
        hilera((hastaEste + 7.5) / 2, 0, NORTE, hastaEste - 7.5 - 1, 5, y, alto),
        hilera(-W, (R + F.fondo) / 2, OESTE, (F.fondo - R) * 0.86, 4, y, alto),
      ]
    }),
  ],
  fuente: `Recuadro rayado «Min. de Fomento» del plano DCN de 1936, con la esquina noroeste en ochava; Guía de arquitectura y paisaje de Caracas (${GUIA_FOMENTO}): lote de 1.584 m² en la esquina de Carmelitas, cuatro plantas (semisótano, planta baja y dos plantas tipo), basamento, cuerpo y cornisa, bajorrelieves de Renzo Bianchini; Catálogo del Patrimonio Cultural Venezolano 2004–2007 del IPC, citado por IAM Venezuela (${IAM_FOMENTO}): ejecutado por el Ministerio de Obras Públicas en 1934, tres pisos más semisótano, «volumen medianero en esquina, cuya arista es curva»; Fundación Arquitectura y Ciudad (${FAC_FOMENTO}): proyecto de Carlos Guinand Sandoz, decretado el 19-12-1933 y terminado en 1935, fachada norte alargada con cuatro columnas que llevan esculturas, patios de servicio`,
  verificar: [
    'Alturas sin fuente: ninguna está medida. El semisótano y los tres pisos son los de la Guía y del IPC; los 4,2 m por piso y 1,6 m del semisótano, proporción.',
    'Planta de 56 × 23 m (1.288 m²): el frente del recuadro del plano de 1936 y un fondo medio, porque el recuadro mide 21 m de fondo al oeste y 32 al este, con un saliente al sureste que no se modela. La Guía da 1.584 m² para el lote.',
    'Lugar: pegado a la esquina noroeste de la manzana del mapa (U1772-0205), que coincide con la del plano de 1936 a menos de 4 m. El frente va 1,4 m adentro de la línea de la manzana para que las columnas no pisen la calle.',
    'La esquina curva va con 4 m de radio, lo que mide la ochava del plano; ninguna fuente da el radio.',
    'Las cuatro columnas van exentas y con su entablamento, sin las esculturas de Bianchini: la Fundación Arquitectura y Ciudad habla de «columnas ciclópeas» con capiteles corintios y la Guía y el IPC, de pilastras. La entrada va entre ellas; el plano de planta baja que publica la Fundación (sin procedencia) la pone hacia el centro del frente largo.',
    'Los patios de servicio que nombran las fuentes y dibuja el plano no se modelan: la azotea va entera. Los lados sur y este van ciegos (medianeras).',
    'La piedra reconstituida «de apariencia verdosa» del IPC no se representa: va la cal de los demás hitos. Sin medallones, rejas ni cornisa.',
    'Antes de 1936 no se dibuja nada propio: ninguna fuente dice qué había en el solar. La avenida Urdaneta (1953) no existe en ninguna época del mapa: el frente da a la calle Este–Oeste 1.',
  ],
})

export const civiles1935 = Object.freeze([gobernacion, fomento])
