import { rectanguloPx } from './marco.js'

/**
 * Hospital Civil (de Caridad) para hombres, en la esquina del Hoyo (#351).
 *
 * Huella: la mancha edificada n.º 29 «Hospital civil» del plano de Mestre de 1889, calzada al mosaico común
 * de 1936 con el TPS del repo (tools/geo/gcp/calce-1889-bnf-mestre.json; RMS LOO 7,64 m). Mestre la dibuja
 * justo al norte del n.º 30 «Cárcel», que es el solar de La Rotunda, y su esquina noroeste cae sobre la
 * esquina rotulada «El Hospital» en los dos planos. Eso cuadra con los linderos que da Escalona: al oeste la
 * calle Leyes Patrias (Norte 2 – Sur 2), al norte la calle Unión, al sur la Cárcel Pública y al este una casa
 * de particulares en la esquina del Hoyo (esa casa no se modela).
 *
 * El frente de 49 m es el que mide la mancha. Mestre dibuja la cuadra de 29 y 30 más larga que la del modelo, así
 * que la mancha no cabe entera: el frente se pone sobre la línea de fachada norte de la manzana del modelo
 * (U1843-0264-A0), para no pisar la calle Unión, y el fondo se recorta de los 61 m medidos a 40 m para no pisar la
 * huella de la cárcel, que el repo toma del plano de Razetti de 1911, es decir después de la ampliación. Queda
 * anotado en `verificar`.
 */
const marco = { x: 8603.6, y: 8387.1, eje: [0.9798, 0.2001] } // eje = el frente sobre la calle Unión
const FRENTE = 49
const FONDO = 40
const CRUJIA = 8 // ancho de cada ala; deja un patio de 33 × 24 m
const ALTO = 5.5
const solar = [rectanguloPx(marco, FRENTE, FONDO)]
const ala = (a, b, largo, giro = 0) => ({ tipo: 'cuerpo', a, b, giro, largo, ancho: CRUJIA, alto: ALTO, altoTecho: 2.4 })
const LARGO_LATERAL = FONDO - 2 * CRUJIA

export const hospitalCivilHoyo = Object.freeze({
  id: 'hospital-civil-hoyo', nombre: 'Hospital Civil para hombres', ...marco, nace: 2, muere: 4,
  planta: solar, suprime: solar, sinArboles: solar, solarCompleto: true, patio: true,
  partes: [
    ala(0, (CRUJIA - FONDO) / 2, FRENTE), // frente norte, sobre la calle Unión
    ala(0, (FONDO - CRUJIA) / 2, FRENTE), // fondo sur, contra la Cárcel
    ala((CRUJIA - FRENTE) / 2, 0, LARGO_LATERAL, Math.PI / 2),
    ala((FRENTE - CRUJIA) / 2, 0, LARGO_LATERAL, Math.PI / 2),
  ],
  fuente: 'Mestre (1889), n.º 29 «Hospital civil»; linderos y fechas en Escalona, SVHM (2006); '
    + 'ver docs/hospitales-integracion.md.',
  verificar: [
    'Huella del polígono de Mestre de 1889, no catastral. El frente va sobre la línea de fachada de la manzana del '
    + 'modelo, 14 m al sur de donde lo pone el calce, para dejar libre la calle Unión; el fondo se recortó de 61 a 40 m '
    + 'para no pisar la huella de la cárcel, que sale de Razetti (1911), posterior a la ampliación.',
    'Las cuatro crujías alrededor de un patio son el partido corriente de un cuartel colonial, no un '
    + 'levantamiento: la fuente solo describe el programa del hospital, no su planta ni su alzado.',
    'Altura, tejados, vanos y materiales son interpretativos; no hay vista ni foto de época identificada.',
    'El edificio es anterior a 1839: ese año se refaccionó el Cuartel de Milicias para hospital. No se '
    + 'representa en 1772 porque no hay fuente que lo sitúe en ese plano.',
    'Desaparece en 1911 porque el hospital se mudó al Vargas en 1891. Razetti rotula ahí «Cuartel del Hoyo», '
    + 'que podría ser la misma fábrica reusada; sin fuente que lo diga, no se prolonga el hito.',
  ],
})
