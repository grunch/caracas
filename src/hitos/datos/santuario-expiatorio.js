/**
 * El Santuario Nacional Expiatorio (#339), en el costado sur de la calle Oeste 12, de Hospital a Glorieta: solo en
 * 1946. Se ordenó en 1909 y la obra se paró y se retomó varias veces; en marzo de 1936 estaba parada desde la
 * muerte de Chataing (1928) y el plano DCN de 1936 lo dibuja con un rayado rojo que no usa para los templos
 * terminados (esos van en blanco con la cruz): como con la Maternidad o el Cuartel de Bomberos, lo que estaba en
 * obra no se levanta (docs/religiosos-integracion.md). En 1946 ya está en pie, con la torre en obra desde 1940-1941.
 *
 * La planta es el contorno negro en cruz del plano de 1936 (docs/religiosos-georreferencia.json), que coincide con
 * el edificio de hoy en OpenStreetMap: un cuerpo angosto al frente (el pie de la torre), el cuerpo de las tres
 * naves con el crucero y la cabecera escalonada del deambulatorio. El plano de 1946 lo dibuja más chico y unos 18 m
 * al oeste, a una escala que no deja leer los muros. Envolvente: alturas sin fuente, sin la torre ni el cimborrio.
 *
 * El origen es el medio de la fachada, sobre la calle; el eje entra en la nave, hacia el sur, y b crece hacia el oeste.
 */
import { rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 8470.5, y: 8329.1, eje: Object.freeze([-0.227, 0.974]) })

/** El cuerpo del frente: el pie de la torre única, más angosto que las naves. */
export const FRENTE = Object.freeze({ largo: 6.5, ancho: 15 })
/** Las tres naves con el crucero: el ancho mayor del contorno de 1936. */
export const NAVES = Object.freeze({ a: 6.5, largo: 25, ancho: 25.5 })
/** La cabecera escalonada (el deambulatorio), como un polígono de ocho lados. */
export const CABECERA = Object.freeze({ a: 31.5, radio: 10 })

export const ALTO_M = 12
const ALTO_TECHO_M = 5
const ALTO_FRENTE_M = 15
const ALTO_CABECERA_M = 10
const HOLGURA_M = 0.5
const LARGO_TOTAL_M = CABECERA.a + CABECERA.radio

const rect = (largo, ancho, a) => rectanguloPx(MARCO, largo, ancho, a + largo / 2, 0)
const planta = [
  rect(FRENTE.largo, FRENTE.ancho, 0),
  rect(NAVES.largo, NAVES.ancho, NAVES.a),
  rect(CABECERA.radio, 2 * CABECERA.radio, CABECERA.a),
]
const reserva = [rectanguloPx(MARCO, LARGO_TOTAL_M + 2 * HOLGURA_M, NAVES.ancho + 2 * HOLGURA_M, LARGO_TOTAL_M / 2, 0)]

export const IAM = 'IAM Venezuela, «Seis arquitectos y cuatro décadas para un Santuario» (22-7-2025): https://iamvenezuela.org/2025/07/seis-arquitectos-y-cuatro-decadas-para-un-santuario/'
export const SABER_UCV = 'Saber UCV, resumen de tesis sobre el Santuario: https://saber.ucv.ve/handle/10872/19264'

export const santuarioExpiatorio = Object.freeze({
  id: 'santuario-expiatorio', nombre: 'Santuario Nacional Expiatorio', ...MARCO, nace: 6, muere: 0,
  planta, suprime: reserva, sinArboles: reserva, solarCompleto: true,
  partes: [
    { tipo: 'cuerpo', a: FRENTE.largo / 2, b: 0, largo: FRENTE.largo, ancho: FRENTE.ancho, alto: ALTO_FRENTE_M, techo: 'plano' },
    { tipo: 'iglesia', a: NAVES.a, largo: NAVES.largo, ancho: NAVES.ancho, alto: ALTO_M, altoTecho: ALTO_TECHO_M, fachada: 'ninguna' },
    { tipo: 'tronco', a: CABECERA.a, b: 0, radio: CABECERA.radio, alto: ALTO_CABECERA_M, lados: 8 },
  ],
  fuente: `plano DCN de 1936 (contorno negro en cruz con el símbolo de iglesia y el rótulo «Capilla del Santísimo», en el costado sur de la calle, entre las esquinas de La Glorieta y El Hospital; partes rayadas en rojo); plano DCN de 1946 (cruz con el símbolo de iglesia en el mismo solar); OpenStreetMap, way 399819055 «Santuario Nacional Expiatorio» (© colaboradores de OpenStreetMap, ODbL 1.0), solo para ubicar; ${IAM} («en 1909, ordenó la construcción de este Santuario»; «En 1923, el arquitecto Alejandro Chataing retomó los trabajos»; «volvió a suspenderse tras su deceso producido en 1928»; Serrato «había sido contratado en 1940 para la construcción del campanario»; «En mayo de 1941 ya la torre se encontraba en plena ejecución»; «según algunas fuentes se culminó entre 1946 y 1948»; «En el costado Sur de la calle oeste 12, esquinas de Hospital a Glorieta»); ${SABER_UCV} (la da por concluida en 1942, según el resumen)`,
  verificar: [
    'Alturas sin fuente: 12 m de muro y 5 de tejado en las naves, 15 m en el cuerpo del frente y 10 en la cabecera son proporción. No se dibujan la torre ni el cimborrio: en 1941 la torre estaba en obra, su remate nunca se hizo, y ninguna fuente da su altura en 1946.',
    'La planta es la del contorno negro del plano de 1936, leída a ojo: unos 25,5 × 41,5 m, que coincide con el edificio de hoy en OpenStreetMap (unos 23 × 40 m). Si en 1936 era el edificio o el proyecto no se sabe: el plano raya en rojo partes de él.',
    'El plano de 1946 dibuja la cruz unos 18 m más al oeste, más chica (unos 26 × 36 m), a 2,3 m por píxel: se sigue el contorno de 1936, que coincide con el edificio de hoy.',
    'Si en 1946 estaba terminado es dudoso: una tesis lo da por concluido en 1942 y IAM Venezuela, «según algunas fuentes», entre 1946 y 1948; el portal lo culminó Calvani después. Fachada lisa, sin el portal ojival ni el rosetón.',
    'En 1936 no se levanta: la obra estaba parada desde 1928 y el plano la raya en rojo. Lo que Chataing dejó en pie (según IAM, muros, pilares y ábside) no tiene medidas.',
  ],
})
