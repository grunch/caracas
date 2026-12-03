/**
 * María Auxiliadora de los salesianos, en Sarría (#338): el templo que los primeros salesianos llegados a
 * Venezuela, con el padre Enrique Riva, levantaron junto a su colegio, en la calle Norte 17, de la esquina de
 * Paradero a la de María Auxiliadora. Dos etapas, cada una con la planta del plano que la dibuja: el bloque rojo
 * (17) del plano de Razetti de 1911 y la cruz del plano DCN de 1936, que la rotula «Capilla Salesianos»
 * (docs/maria-auxiliadora-georreferencia.json, docs/maria-auxiliadora-integracion.md). El colegio no es hito:
 * queda el tejido que el mapa ya levanta del plano, y lo cuenta la ficha (src/salesianos-fichas.js).
 * El origen es el pie de la fachada, al oeste, en el medio del muro; el eje entra en la nave hacia el este.
 */
import { rectanguloPx } from './marco.js'

const ESTIMULO = 'El Estímulo, «Iglesias de Caracas» (25-7-2026): https://elestimulo.com/terremoto-en-venezuela/2026-07-25/iglesias-de-caracas/'
const SALESIANOS = 'Salesianos de Venezuela, «50 aniversario Parroquia María Auxiliadora de Sarría»: https://salesianosvenezuela.com/50-aniversario-parroquia-maria-auxiliadora-de-sarria/'
const PLANOS = 'templo (17) «María Auxiliadora (Salecianos)» y edificio 34 «Colegio Salesiano.— N. 17.—Paradero á María Auxiliadora» del plano de Razetti de 1911; contorno en cruz con el símbolo de iglesia y el rótulo «Capilla Salesianos» del plano DCN de 1936'

/** El pie de la fachada oeste: píxeles del mosaico de 1936 (0,5 m por píxel). El eje es el de la cruz tendida del DCN. */
export const MARCO = Object.freeze({ x: 12508.9, y: 7205.5, eje: [0.9814, 0.192] })

/** 1911: el bloque rojo (17) de Razetti, sin el filete negro; `b` es su centro, a la derecha (al sur) del eje. */
export const TEMPLO_1911 = Object.freeze({ largo: 43, ancho: 22, b: 1 })
/** Desde 1936, la cruz del plano DCN: la nave desde la fachada hasta el muro este del crucero. */
export const NAVE = Object.freeze({ largo: 36.8, ancho: 12 })
/** El crucero, el brazo largo de la cruz (de norte a sur), centrado en (a, b). */
export const CRUCERO = Object.freeze({ a: 30.3, b: 0.3, largo: 46.4, ancho: 13 })
/** El ábside semicircular que el plano dibuja al este del crucero. */
export const ABSIDE = Object.freeze({ a: 37, b: 0.3, radio: 6.6 })

export const ALTO_M = 10
const ALTO_ABSIDE_M = 8
const ALTO_TECHO_M = 4
const HOLGURA_M = 0.5

const rect = (largo, ancho, a, b) => rectanguloPx(MARCO, largo, ancho, a, b)
const bloque1911 = rect(TEMPLO_1911.largo, TEMPLO_1911.ancho, TEMPLO_1911.largo / 2, TEMPLO_1911.b)
const cruz = [
  rect(NAVE.largo, NAVE.ancho, NAVE.largo / 2, 0),
  rect(CRUCERO.ancho, CRUCERO.largo, CRUCERO.a, CRUCERO.b),
  rect(ABSIDE.radio, 2 * ABSIDE.radio, ABSIDE.a + ABSIDE.radio / 2, ABSIDE.b),
]
// La reserva sigue la cruz brazo por brazo: un rectángulo que la envolviera entera se comería el ala del colegio
// que el plano dibuja entre la calle y el brazo sur del crucero.
const H = 2 * HOLGURA_M
const reserva1911 = rect(TEMPLO_1911.largo + H, TEMPLO_1911.ancho + H, TEMPLO_1911.largo / 2, TEMPLO_1911.b)
const reservaCruz = [
  rect(CRUCERO.a - CRUCERO.ancho / 2 + H, NAVE.ancho + H, (CRUCERO.a - CRUCERO.ancho / 2) / 2, 0),
  rect(CRUCERO.ancho + H, CRUCERO.largo + H, CRUCERO.a, CRUCERO.b),
  rect(ABSIDE.radio + HOLGURA_M, 2 * ABSIDE.radio + H, ABSIDE.a + (ABSIDE.radio + HOLGURA_M) / 2, ABSIDE.b),
]
const porEpoca = (poligonos, nace, muere) => poligonos.map((poligono) => ({ nace, muere, poligono }))

export const mariaAuxiliadora = Object.freeze({
  id: 'maria-auxiliadora', nombre: 'María Auxiliadora', ...MARCO, nace: 4, muere: 0,
  planta: [], // cada plano trae la suya: van en plantaPorEpoca
  plantaPorEpoca: [
    { nace: 4, muere: 5, poligonos: [bloque1911], suprime: [reserva1911] },
    { nace: 5, muere: 0, poligonos: cruz, suprime: reservaCruz },
  ],
  suprimePorEpoca: [...porEpoca([reserva1911], 4, 5), ...porEpoca(reservaCruz, 5, 0)],
  sinArbolesPorEpoca: [...porEpoca([reserva1911], 4, 5), ...porEpoca(reservaCruz, 5, 0)],
  solarCompleto: true,
  partes: [
    // 1911: la envolvente del bloque rojo de Razetti, con una fachada lisa: no se conoce ninguna vista fechada
    { tipo: 'iglesia', b: TEMPLO_1911.b, largo: TEMPLO_1911.largo, ancho: TEMPLO_1911.ancho, alto: ALTO_M, altoTecho: ALTO_TECHO_M, fachada: 'lisa', nace: 4, muere: 5 },
    // desde 1936: la cruz del plano DCN, con la nave, el crucero y el ábside
    { tipo: 'iglesia', ...NAVE, alto: ALTO_M, altoTecho: ALTO_TECHO_M, fachada: 'lisa', nace: 5, muere: 0 },
    { tipo: 'cuerpo', a: CRUCERO.a, b: CRUCERO.b, giro: Math.PI / 2, largo: CRUCERO.largo, ancho: CRUCERO.ancho, alto: ALTO_M, altoTecho: ALTO_TECHO_M, nace: 5, muere: 0 },
    { tipo: 'tronco', a: ABSIDE.a, b: ABSIDE.b, radio: ABSIDE.radio, alto: ALTO_ABSIDE_M, lados: 16, nace: 5, muere: 0 },
  ],
  fuente: `${PLANOS}; ${SALESIANOS} (lo construyeron los primeros salesianos llegados a Venezuela, con el padre Enrique Riva); ${ESTIMULO} («Casa Madre» de la obra salesiana en Venezuela, fundada en 1897, basílica menor en 1926)`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada; salen de la proporción con el ancho leído en los planos.',
    'Plantas de 43 × 22 m (1911) y en cruz (1936 y 1946: nave de 36,8 × 12 m, crucero de 46,4 × 13 m y ábside de 6,6 m de radio): leídas a ojo sobre los planos, no mensura. El bloque de Razetti es macizo y no distingue la cruz: que el templo de 1911 sea el mismo de 1936 no está probado.',
    'El calce del plano de 1911 corre aquí todo más de 20 m hacia el este, con la calle Norte 17 incluida (unos 22 m con el calce anterior y unos 25 m con el de #508, RMS LOO 6,89 m): el bloque se pone pegado a la calle, como lo dibuja Razetti, y no donde cae el calce.',
    'Fachada lisa: no se encontró ninguna vista fechada ni descripción de la fachada, de las torres ni de la cúpula, si las tenía. No se copia la basílica de hoy.',
    'El anexo angosto que el plano de 1936 dibuja pegado al brazo norte del crucero, por el este, no se dibuja: no se sabe qué era.',
  ],
})
