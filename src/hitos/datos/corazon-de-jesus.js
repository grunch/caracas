/**
 * La iglesia del Sagrado Corazón de Jesús (#337), en el ángulo noreste de la esquina Corazón de Jesús: la
 * capilla que el padre Gregorio Rodríguez Obregón inauguró en 1892 y el templo de tres naves que los
 * dominicos levantaron entre 1918 y 1923 a su alrededor. Dos etapas, cada una con la planta del plano que la
 * dibuja: el recuadro rojo (13) de Razetti en 1911 y el contorno del plano DCN en 1936
 * (docs/corazon-de-jesus-georreferencia.json, docs/corazon-de-jesus-integracion.md).
 * El origen es el pie de la fachada, al oeste, y el eje entra en la nave hacia el este.
 */
import { EJE_DAMERO, rectanguloPx } from './marco.js'

const GUIA = 'Guía de arquitectura y paisaje de Caracas, ficha 56 «Iglesia del Sagrado Corazón de Jesús», 1892, ingeniero Guillermo Muñoz Tébar: https://guiaccs.com/obras/iglesia-del-sagrado-corazon-de-jesus/'
const PLANOS = 'contorno del plano DCN de 1936; recuadro rojo numerado (13) del plano de Razetti de 1911; templo XIV del plano de Mestre de 1889'

/** El pie de la fachada oeste, en el medio del muro: píxeles del mosaico de 1936 (0,5 m por píxel). */
export const MARCO = Object.freeze({ x: 10061, y: 7435.5, eje: EJE_DAMERO })

/** La capilla de 1892, con el tamaño del recuadro rojo (13) del plano de Razetti de 1911. */
export const CAPILLA = Object.freeze({ largo: 43, ancho: 19.5 })
/** El templo con sus tres naves, con el tamaño del contorno del plano DCN de 1936. */
export const TEMPLO = Object.freeze({ largo: 53, ancho: 21.5 })
/** El solar que se reserva: el contorno de 1936 con un metro de holgura a cada lado. */
export const RESERVA = Object.freeze({ largo: 55, ancho: 23.5 })

export const ALTO_CAPILLA_M = 9
export const ALTO_TEMPLO_M = 12
const ALTO_TECHO_M = 4.5 // un tejado bajo: con la pendiente por omisión, una nave de 21 m subiría 6 m más

const planta = ({ largo, ancho }) => [rectanguloPx(MARCO, largo, ancho, largo / 2, 0)]
const recinto = planta(RESERVA)
// Lo que la ampliación de 1918-1923 añade al contorno de la capilla: la cabecera y una franja a cada costado.
// Va aparte y no repetido, para que la huella de 1936 sume el contorno del plano y no dos veces la capilla.
const CRECE = (TEMPLO.ancho - CAPILLA.ancho) / 2
const ampliacion = [
  rectanguloPx(MARCO, TEMPLO.largo - CAPILLA.largo, TEMPLO.ancho, (TEMPLO.largo + CAPILLA.largo) / 2, 0),
  ...[-1, 1].map((s) => rectanguloPx(MARCO, CAPILLA.largo, CRECE, CAPILLA.largo / 2, (s * (CAPILLA.ancho + CRECE)) / 2)),
]

export const corazonDeJesus = Object.freeze({
  id: 'corazon-de-jesus', nombre: 'Iglesia del Sagrado Corazón de Jesús', ...MARCO, nace: 3, muere: 0,
  planta: planta(CAPILLA),
  plantaPorEpoca: [{ nace: 5, muere: 0, poligonos: ampliacion }],
  suprime: recinto, sinArboles: recinto, solarCompleto: true,
  partes: [
    // 1889: el plano de Mestre dibuja el templo XIV tres años antes de la inauguración; va sin fachada
    { tipo: 'iglesia', ...CAPILLA, alto: ALTO_CAPILLA_M, altoTecho: ALTO_TECHO_M, fachada: 'ninguna', nace: 3, muere: 4 },
    // 1911: la capilla del Catire, ya en manos de los dominicos, que la reedifican en neogótico desde 1903
    { tipo: 'iglesia', ...CAPILLA, alto: ALTO_CAPILLA_M, altoTecho: ALTO_TECHO_M, fachada: 'neogotica', nace: 4, muere: 5 },
    // desde 1936: el templo con las tres naves de 1918, 1922 y 1923, detrás de la misma fachada vieja
    { tipo: 'iglesia', ...TEMPLO, alto: ALTO_TEMPLO_M, altoTecho: 5.5, fachada: 'neogotica', puertas: 1, nace: 5, muere: 0 },
  ],
  fuente: `${GUIA}; ${PLANOS}; esquina «Corazón de Jesús» de tools/geo/esquinas/1936-esquinas.json`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada; salen de la proporción con el ancho leído del plano.',
    'Plantas de 43 × 19,5 m (1889 y 1911) y 53 × 21,5 m (1936 y 1946): lados leídos a ojo sobre los planos, no mensura. El recuadro de Razetti es un bloque macizo y puede incluir los anexos: la nave única de la capilla de 1892 no se distingue en él.',
    'En 1889 va la envolvente de la capilla sin fachada («fachada por hacer»): el plano de Mestre la dibuja en 1889 y la guía CCS fecha su inauguración en 1892, pero nada documenta hasta dónde habían llegado las obras ese año; el tejado de la nave es una simplificación.',
    'Las tres naves de 1918, 1922 y 1923 van dentro de una sola envolvente: el plano de 1936 dibuja un solo contorno y no hay planta publicada que las separe.',
    'La fachada neogótica es la del constructor paramétrico (rosetón, pilastras con pináculos, sin contrafuertes ni arbotantes), por la descripción de la guía CCS. No se copia la fachada de hoy, reconstruida en 1963 después de que en 1956 se demolieran ocho metros para la avenida Fuerzas Armadas.',
    'Las fuentes discrepan en el nombre del ingeniero: la guía CCS dice «Guillermo Muñoz Tébar» y el issue #337 recoge «Luís Muñoz Tébar» de IAM Venezuela, que no se pudo abrir desde esta máquina.',
  ],
})
