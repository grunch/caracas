/**
 * La Academia Militar de La Planicie, hoy Cuartel de la Montaña (#345): el edificio de Alejandro Chataing y Jesús
 * María Rosales, empezado el 4-1-1904, con la obra gruesa terminada el 4-4-1906, sobre la meseta de La Planicie, al
 * oeste de la ciudad. La planta es el contorno que el plano DCN de 1936 rotula «Academia Militar»
 * (docs/conjuntos-georreferencia.json): un anillo de crujías alrededor del gran patio, con el resalto del ala oeste,
 * y al este el bloque del frente, con su patio chico y dos torres redondas en las esquinas. Es el mismo edificio en
 * 1911 (el bloque rojo 27 de Razetti), en 1936 y en 1946: se usa en las tres la planta del plano de 1936, la única
 * medible. Envolvente de techo plano: las alturas no tienen fuente (`verificar`).
 *
 * El marco va con el edificio, que el plano dibuja girado unos 10° respecto del norte: a = metros hacia el este
 * del edificio (hacia el frente de las torres), b = metros hacia el sur. El origen es un punto del gran patio.
 */
import { METRO, rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 6312, y: 6565, eje: [0.9854, -0.1702] })

/** Las crujías, [a0, a1, b0, b1] en metros del marco, leídas sobre el plano de 1936 enderezado. */
export const CRUJIAS = Object.freeze({
  norte: Object.freeze([-40, 25, -51, -40]),
  oeste: Object.freeze([-40, -27, -40, 37]),
  resalteOeste: Object.freeze([-46, -40, -15, 11]),
  sur: Object.freeze([-40, 25, 37, 50]),
  esteDelPatio: Object.freeze([10, 16, -40, 37]),
  noreste: Object.freeze([16, 25, -40, -24]),
  sureste: Object.freeze([16, 25, 20, 37]),
  // el bloque del frente, alrededor de su patio chico (a de 22,5 a 35 y b de −9,5 a 8)
  frenteOeste: Object.freeze([16, 22.5, -24, 20]),
  frenteEste: Object.freeze([35, 47.5, -24, 20]),
  frenteNorte: Object.freeze([22.5, 35, -24, -9.5]),
  frenteSur: Object.freeze([22.5, 35, 8, 20]),
})
/** El gran patio y el patio chico del bloque del frente: quedan abiertos. */
export const PATIOS = Object.freeze({ grande: Object.freeze([-27, 10, -40, 37]), chico: Object.freeze([22.5, 35, -9.5, 8]) })
/** Las dos torres redondas de las esquinas del frente: centro (a, b) y radio en metros. */
export const TORRES = Object.freeze([Object.freeze({ a: 45, b: -18, radio: 6 }), Object.freeze({ a: 44.5, b: 16, radio: 6 })])

export const ALTO_M = 10 // estimado: ninguna fuente da pisos ni alturas
export const ALTO_TORRE_M = 14 // estimado: más altas que las crujías, como «torres laterales» del pórtico
const HOLGURA_M = 1

const rect = ([a0, a1, b0, b1]) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const LADOS_TORRE = 16
/** La torre como polígono en píxeles: las mismas 16 caras del tronco, para que también choque a pie. */
const torrePx = ({ a, b, radio }) => {
  const [ux, uy] = MARCO.eje
  return Array.from({ length: LADOS_TORRE }, (_, i) => {
    const t = (i * 2 * Math.PI) / LADOS_TORRE
    const [la, lb] = [(a + radio * Math.cos(t)) / METRO, (b + radio * Math.sin(t)) / METRO]
    return [MARCO.x + la * ux - lb * uy, MARCO.y + la * uy + lb * ux]
  })
}
const cuerpo = ([a0, a1, b0, b1]) => {
  const [da, db] = [a1 - a0, b1 - b0]
  return { tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro: da >= db ? 0 : Math.PI / 2, largo: Math.max(da, db), ancho: Math.min(da, db), alto: ALTO_M, techo: 'plano' }
}
const H = HOLGURA_M
// la reserva: el anillo y el bloque del frente, cada uno con su holgura; no las esquinas del jardín, que quedan fuera
const reserva = [rect([-46 - H, 25 + H, -51 - H, 50 + H]), rect([25, 47.5 + 6 + H, -24 - 6 - H, 20 + 6 + H])]

const COJO = 'planta y fachada este del proyecto, publicadas en El Cojo Ilustrado del 15-1-1904 y reproducidas por la Fundación Arquitectura y Ciudad (no se usan: sin licencia establecida)'
export const FAC_PLANICIE = 'Fundación Arquitectura y Ciudad, etiqueta «La Planicie»: https://fundaayc.com/tag/la-planicie/'
export const GUIA_MUSEO = 'Guía de Arquitectura y Paisaje de Caracas, «Museo Histórico Militar»: https://guiaccs.com/obras/museo-historico-militar/'

export const academiaMilitar = Object.freeze({
  id: 'academia-militar', nombre: 'Academia Militar de La Planicie', ...MARCO, nace: 4, muere: 0,
  planta: [...Object.values(CRUJIAS).map(rect), ...TORRES.map(torrePx)],
  suprime: reserva, sinArboles: reserva, solarCompleto: true,
  partes: [
    ...Object.values(CRUJIAS).map(cuerpo),
    ...TORRES.map(({ a, b, radio }) => ({ tipo: 'tronco', a, b, radio, alto: ALTO_TORRE_M, lados: LADOS_TORRE })),
  ],
  fuente: `plano de Razetti de 1911 (bloque rojo 27, «Academia Militar.—Colina Cajigal, al Oeste de Caracas», sobre la «Planicie Cajigal»); plano DCN de 1936 (contorno rotulado «Academia Militar», con los dos patios y las dos torres redondas del frente); plano DCN de 1946 (el mismo contorno, rotulado «Academia Militar»); ${FAC_PLANICIE} (obra empezada el 4-1-1904 y obra gruesa terminada el 4-4-1906; Chataing y Rosales, ganadores del concurso; «doble patio»; pórtico con torres laterales; ${COJO}); ${GUIA_MUSEO} («planta rectangular con un gran patio central»)`,
  verificar: [
    'Alturas sin fuente: ninguna de las consultadas da pisos ni metros. Las crujías de 10 m y las torres de 14 m son proporción.',
    'Planta del plano DCN de 1936 leída a ojo, enderezada unos 10° (no es mensura): unos 97 × 101 m con el resalto del ala oeste y las torres, gran patio de 37 × 77 m y patio chico de 12,5 × 17,5 m. El plano de 1946 dibuja el mismo contorno con menos detalle. Las dos ranuras blancas que el plano dibuja dentro de las alas norte y sur no se modelan.',
    'En 1911 va la misma planta: el bloque rojo de Razetti (unos 6.000 m², sin patios) cae unos 37 m al oeste-suroeste del edificio de 1936, más que el máximo del calce de 1911 (RMS LOO 6,89 m, máximo 19,58 m en los puntos de control), y se toma como error del calce lejos del centro.',
    'Techo plano: es la envolvente; no se modelan el almohadillado, las almenas, el pórtico ni los vanos. Las torres son cilindros de 16 caras con el radio de los círculos del plano.',
    'Fechas: la Fundación Arquitectura y Ciudad da la inauguración el 23-5-1908 y la apertura del primer curso el 5-7-1910; otras fuentes dan 1906, 1907 o 1910. Para el mapa da igual: en 1911 ya está en pie.',
    'Uso entre 1928 y 1946: la escuela se cerró el 19-4-1928 y volvió a La Planicie en 1945 (Fundación Arquitectura y Ciudad); la marca lleva el nombre del plano de cada época.',
  ],
})
