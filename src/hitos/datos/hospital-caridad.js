import { rectanguloPx } from './marco.js'

/**
 * Hospital de Nuestra Señora de la Caridad para mujeres, vecino de San Pablo (#350), de 1691 a 1891.
 *
 * Huella: la mancha n.º 26 bis «Hospital de mujeres» del plano de Mestre de 1889, calzado al mosaico de 1936
 * (fuentes/derivados/1889/calzado.tif, RMS 7,6 m). Mestre la dibuja como una faja de 18 × 50 m que atraviesa su
 * cuadra de norte a sur, unos 50 m al oeste de donde estuvo la iglesia de San Pablo (hoy el Teatro Municipal). Eso
 * cuadra con Escalona: el Hospital de San Pablo lindaba al este con la iglesia y al oeste con «el hospicio y Hospital
 * de Mujeres». La faja va corrida 8 m al norte de donde la pone el calce, para que su frente quede sobre la línea de
 * fachada norte de la manzana del mapa (U1772-0051), sobre la calle, como en Mestre. El origen es el medio de la faja;
 * el eje, el frente norte.
 */
const marco = { x: 8245.2, y: 7666.2, eje: [0.978, 0.209] }
const FRENTE = 18
const FONDO = 50
const CRUJIA = 6 // deja un patio de 6 × 38 m
const ALTO = 5.5
const solar = [rectanguloPx(marco, FRENTE, FONDO)]
const ala = (a, b, largo, ancho, giro = 0) => ({ tipo: 'cuerpo', a, b, giro, largo, ancho, alto: ALTO, altoTecho: 2 })
const LARGO_LATERAL = FONDO - 2 * CRUJIA

export const hospitalCaridad = Object.freeze({
  id: 'hospital-caridad', nombre: 'Hospital de la Caridad para mujeres', ...marco, nace: 1, muere: 4,
  planta: solar, suprime: solar, sinArboles: solar, solarCompleto: true,
  partes: [
    ala(0, (CRUJIA - FONDO) / 2, FRENTE, CRUJIA), // frente norte
    ala(0, (FONDO - CRUJIA) / 2, FRENTE, CRUJIA), // fondo sur
    ala((CRUJIA - FRENTE) / 2, 0, LARGO_LATERAL, CRUJIA, Math.PI / 2),
    ala((FRENTE - CRUJIA) / 2, 0, LARGO_LATERAL, CRUJIA, Math.PI / 2),
  ],
  fuente: 'Mestre (1889), n.º 26 bis «Hospital de mujeres»; obra de 1685 a 1691, vecindad con San Pablo y traslado '
    + 'de 1891: Roger Escalona, «Los hospitales de Caracas hasta 1891», SVHM (2006), '
    + 'https://revista.svhm.org.ve/ediciones/2006/1-2/art-3',
  verificar: [
    'Huella de la mancha del plano de 1889, no mensura, corrida 8 m al norte para dar a la calle. En 1772 y 1843 se pone la misma por continuidad: la leyenda '
    + 'del plano de 1843 no lo nombra, la del de 1772 no está transcrita en el repo, y el edificio de 1889 pudo no ser el de 1691.',
    'Las cuatro crujías alrededor de un patio angosto son interpretativas: Mestre rellena la faja entera y la fuente '
    + 'solo da el programa («una sala para enfermas», cuartos, ropería, despensa y cocina), no la planta.',
    'Altura, tejados y vanos sin fuente; no se identificó ninguna vista de época.',
    'Según Escalona, el informe de José Domingo Díaz de 1814 «encontró todos los hospitales derrumbados» tras el '
    + 'terremoto de 1812; no se sabe cuándo ni cómo se rehízo este, y en 1843 va por continuidad. El Hospital de San Pablo, entre '
    + 'este y la iglesia, no se modela.',
  ],
})
