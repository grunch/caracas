/**
 * Las cocheras de tranvía (#570): dónde guardaban los coches las empresas cuyas líneas ya dibuja el mapa
 * (src/hitos/datos/tranvias-1889.js y tranvias.js). Las dos están en la avenida Este, en la esquina que el plano
 * de 1936 rotula «Cervecería», y en las dos lo que manda es la mancha de color del plano de su época, calzado al
 * mosaico de 1936 (fuentes/derivados/<año>/calzado.tif). Método, lecturas y lo que no se encontró:
 * docs/cocheras-tranvia-integracion.md.
 *
 * - 1889: el n.º 40 «Tranvías Bolívar» del plano de Mestre, un bloque rosado (edificio público) sobre la calle por
 *   donde pasa la línea hacia la estación del Ferrocarril Central.
 * - 1911: las oficinas y la cochera de los Tranvías Eléctricos de Caracas, «en el costado norte de la Av. Este
 *   esquina Av. Vollmer» (Morrison), que el plano de Razetti pinta de rojo sin número en ese lugar.
 *
 * Sin constructor propio: partes `cuerpo` y `ventanas` de src/hitos/partes.js. El marco de cada una: el origen en
 * el medio del bloque, el eje a lo largo de la calle (hacia el este) y b hacia la calle (el sur).
 */
import { rectanguloPx } from './marco.js'

const ZINC = 0x9aa3a6 // TONO.ZINC (src/hitos/piezas.js): los datos no cargan las piezas

const P89 = 'plano de Mestre de 1889 (BnF), lista de edificios: «40 Tranvías Bolívar», calzado al mosaico de 1936 (RMS LOO 7,81 m)'
const P11 = 'plano de Razetti de 1911 (Princeton), mancha roja sin número al norte de la avenida Este, calzado al mosaico de 1936 (RMS LOO 6,89 m)'
export const MORRISON = 'Allen Morrison, «Los tranvías de Caracas»: https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'
export const GOMEZ = 'Hannia Gómez, «Primera fila» (2019): http://hanniagomez.blogspot.com/2019/03/primera-fila.html'

// --- 1889: Tranvías Bolívar (Mestre, n.º 40) -------------------------------------------------------------
/** Las esquinas del bloque rosado n.º 40, sobre el trazo, leídas en el plano de 1889 calzado (px del mosaico). */
export const ESQUINAS_40_PX = Object.freeze({
  noroeste: [12050.5, 7229], noreste: [12118, 7241.5], sureste: [12103, 7316.5], suroeste: [12035.5, 7309],
})
/** El rectángulo que mejor cubre esas esquinas: 34 m sobre la calle y 40 m de fondo. */
export const BLOQUE_40 = Object.freeze({ frente: 34, fondo: 40 })
const marco40 = { x: 12076.8, y: 7274, eje: [0.983, 0.183] }
const solar40 = [rectanguloPx(marco40, BLOQUE_40.frente, BLOQUE_40.fondo)]
export const ALTO_COCHERA_1889 = 6 // estimado: una nave de una planta; ninguna fuente da el alto

/** Dos naves de 17 m con la cumbrera hacia la calle y un portón de coches en cada testero. */
const naves1889 = [-1, 1].map((s) => ({
  tipo: 'cuerpo', a: (s * BLOQUE_40.frente) / 4, b: 0, giro: Math.PI / 2,
  largo: BLOQUE_40.fondo, ancho: BLOQUE_40.frente / 2, alto: ALTO_COCHERA_1889, altoTecho: 3.4,
}))
const portones1889 = [-1, 1].map((s) => ({
  tipo: 'ventanas', a: (s * BLOQUE_40.frente) / 4, b: BLOQUE_40.fondo / 2, mira: [0, 1],
  largo: 6, n: 1, y: 0, ancho: 4.5, alto: 4.2, arco: false,
}))

export const tranviasBolivar = Object.freeze({
  id: 'tranvias-bolivar', nombre: 'Tranvías Bolívar', ...marco40, nace: 3, muere: 4,
  planta: solar40, suprime: solar40, sinArboles: solar40, solarCompleto: true,
  partes: [...naves1889, ...portones1889],
  fuente: `${P89}; la empresa y sus líneas: ${MORRISON}; el edificio en la esquina de La Cervecería: ${GOMEZ}; ver docs/cocheras-tranvia-integracion.md`,
  verificar: [
    'La planta es el bloque rosado n.º 40 de Mestre (unos 34 × 40 m, a escala 1:5.000), no un levantamiento: el calce de 1889 cierra con RMS LOO 7,81 m.',
    'El plano solo da la planta y el nombre. Las dos naves con la cumbrera hacia la calle, los portones, el alto de 6 m y el techo son una lectura del tipo de cochera de la época, no de una fuente.',
    'En 1889 los tranvías eran de caballos: ninguna fuente consultada describe caballerizas ni las separa en el plano, así que no se dibujan aparte. El plano no dibuja ningún desvío de la línea hacia el edificio.',
    'Solo en 1889. En 1911 la empresa ya es eléctrica y el plano de Razetti pinta en esa esquina, al otro lado de la manzana, la cochera de los Tranvías Eléctricos (tranvias-electricos-cochera); que fuera el mismo edificio ampliado lo sugiere Hannia Gómez, sin fecha ni plano.',
  ],
})

// --- 1911: oficinas y cochera de los Tranvías Eléctricos de Caracas --------------------------------------
/** El contorno de la mancha roja de Razetti en el plano de 1911 calzado (px del mosaico), de oeste a este. */
export const MANCHA_1911_PX = Object.freeze([[12096, 7156], [12074, 7231], [12169, 7251], [12202, 7183], [12160, 7167]])
const marco11 = { x: 12136.6, y: 7203.3, eje: [0.98, 0.2] }
export const ALTO_OFICINAS = 9 // dos plantas, como en la postal; el alto es estimado
export const ALTO_COBERTIZO = 8 // estimado: la nave de la foto de 1911, más alta que un piso

/** Lo que va en el marco de 1911, en metros: [a, b, largo sobre el eje, fondo]. */
export const CUERPOS_1911 = Object.freeze({
  oficinas: [-1, 14.5, 38, 10], // sobre la avenida, con el portón de coches al oeste
  cobertizo: [-2, -10, 40, 16], // la cochera, detrás del patio
})
const [of, co] = [CUERPOS_1911.oficinas, CUERPOS_1911.cobertizo]

export const tranviasElectricosCochera = Object.freeze({
  id: 'tranvias-electricos-cochera', nombre: 'Tranvías Eléctricos de Caracas', ...marco11, nace: 4, muere: 5,
  planta: [MANCHA_1911_PX.map((p) => [...p])], suprime: [MANCHA_1911_PX.map((p) => [...p])], sinArboles: [MANCHA_1911_PX.map((p) => [...p])],
  solarCompleto: true,
  partes: [
    { tipo: 'cuerpo', a: of[0], b: of[1], largo: of[2], ancho: of[3], alto: ALTO_OFICINAS, techo: 'plano',
      ventanas: { n: 12, y: 5.4, ancho: 1.2, alto: 2.2, arco: false } },
    { tipo: 'ventanas', a: of[0], b: of[1] + of[3] / 2, mira: [0, 1], largo: of[2] * 0.86, n: 12, y: 0.9, ancho: 1.2, alto: 2.4, arco: false },
    { tipo: 'cuerpo', a: co[0], b: co[1], largo: co[2], ancho: co[3], alto: ALTO_COBERTIZO, altoTecho: 4, teja: ZINC },
    // el portón de los coches, en el muro bajo que cierra el patio al oeste de las oficinas
    { tipo: 'cuerpo', a: of[0] - of[2] / 2 - 3.5, b: of[1] + 2, largo: 7, ancho: 1, alto: 3, techo: 'plano' },
    { tipo: 'ventanas', a: of[0] - of[2] / 2 - 3.5, b: of[1] + 2.5, mira: [0, 1], largo: 6, n: 1, y: 0, ancho: 5, alto: 2.8, arco: false },
  ],
  fuente: `${P11}; las oficinas y los cobertizos «en el costado norte de la Av. Este esquina Av. Vollmer», con la foto del patio y la cochera de la Revista Técnica del MOP (4/1911): ${MORRISON}; ver docs/cocheras-tranvia-integracion.md`,
  verificar: [
    'La planta es la mancha roja de Razetti (unos 2.000 m², a escala 1:10.000), que la leyenda no numera: se asigna a la empresa porque Morrison pone sus oficinas y su cochera en ese costado de la avenida Este, en la esquina de la avenida Vollmer, y su mapa marca el depósito ahí. El calce de 1911 cierra con RMS LOO 6,89 m.',
    'Oficinas de dos plantas sobre la avenida, un portón de coches al oeste, el patio y una nave alta detrás: es la disposición que describe Morrison («Los tranvías entraban por los portones de la izquierda para llegar al depósito ubicado atrás») y muestran la postal y la foto de 1911 que él publica, sin licencia identificada. Las medidas de cada cuerpo, las alturas y los vanos son estimados.',
    'Ningún plano dibuja las vías del patio ni el desvío desde la avenida: no se dibujan.',
    'Siguió siendo el depósito de la avenida Este hasta poco antes del cierre de 1947 (Morrison), pero el plano DCN de 1936 no lo rotula: en 1936 y 1946 el mapa usa lo que dibuja ese plano y no lleva este hito.',
  ],
})

export const cocherasTranvia = Object.freeze([tranviasBolivar, tranviasElectricosCochera])
