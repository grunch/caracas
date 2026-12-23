/**
 * Las otras iglesias que hacen el perfil de la ciudad (panorámica de ~1903): iglesias paramétricas, más
 * sencillas que la Catedral. Cada una está donde el plano de 1936 la rotula; el origen es el pie de la
 * fachada y el eje entra en la nave. Lo que no sale del plano o de una imagen va en `verificar`.
 */
import { EJE_DAMERO, rectanguloPx } from './marco.js'
import { sanFrancisco } from './san-francisco.js'
import { santaCapilla } from './santa-capilla.js'
import { laPastora } from './la-pastora.js'

const [ESTE, SUR] = [EJE_DAMERO, [-EJE_DAMERO[1], EJE_DAMERO[0]]]
const PLANO = 'Plano de Caracas de 1936'
const A_OJO = 'Medidas de la planta tomadas del recuadro del plano; alturas a ojo, sin foto de frente.'

/** Arma la definición: la planta y la zona de supresión son el rectángulo de la nave. */
function iglesiaEn({ id, nombre, x, y, eje, nace, rotulo, verificar, ...medidas }) {
  const marco = { x, y, eje }
  const planta = [rectanguloPx(marco, medidas.largo, medidas.ancho, medidas.largo / 2, 0)]
  return Object.freeze({
    id, nombre, ...marco, nace, muere: 0, planta, suprime: planta,
    fuente: `${PLANO} (rótulo "${rotulo}")`, verificar: [A_OJO, ...verificar],
    partes: [{ tipo: 'iglesia', ...medidas }],
  })
}

const campanario = (lado, alto, remate) => ({ lado, cuerpos: [{ alto, vanos: 'ventana' }, { alto: lado * 0.9, vanos: 'arco' }], remate })

const altagraciaDe1936 = iglesiaEn({
  id: 'altagracia', nombre: 'Iglesia de Altagracia', rotulo: 'Iglesia Altagracia', x: 8742, y: 6218, eje: ESTE, nace: 1,
  largo: 56, ancho: 22, alto: 11, fachada: 'clasica', torres: { n: 1, ...campanario(5.5, 12, { tipo: 'cupula', alto: 3.2 }) },
  verificar: [
    'Orientación (fachada al oeste, sobre la calle de la esquina de Altagracia) leída del recuadro del plano; a verificar.',
    'Desde qué época, a verificar: va desde 1772, cuando la reconstruían después del terremoto de 1766 (Cámara de Caracas). El mismo cuerpo sirve para todas: la fachada cayó en 1812 y la nueva se terminó en 1857, sin que se hallara cómo eran.',
    'Lugar en 1772: el plano (calce de 18,7 m RMS) pone la iglesia en la línea de la calle del oeste, sin atrio, y ahí va, 8 m al oeste del recuadro de 1936. Desde 1843 va en ese recuadro: los planos de 1843, 1889 y 1911 dejan libre el frente. Que se retirara al rehacerla no lo dice ninguna fuente.',
    'La franja del sur, hasta la tapia de las Carmelitas, va libre en 1772. Tuvo la casa parroquial con su huerta y el cementerio, cerrado en 1825 (Valery): nadie da su forma ni su tamaño, y no se dibujan. En 1843, el rayado de Jesurún llega al recinto y se conserva el relleno genérico. Los planos de 1889, 1911, 1936 y 1946 separan el recinto del vecino al sur. El ancho libre es aproximado.',
  ],
})

/**
 * Altagracia (#968): en 1772, en la línea de la calle del oeste; desde 1843, donde la dibuja el plano de 1936. En 1772
 * la reserva va además de esa línea al testero y suma la franja del sur hasta la tapia de las Carmelitas.
 */
const RETIRO_ALTAGRACIA_M = 8 // de la línea de la calle al pie de la fachada en el recuadro de 1936 (tools/alineacion-hitos.mjs)
const FRANJA_SUR_M = 8 // del costado de la iglesia a la reserva de las Carmelitas, sin tocarla
const altagracia = (() => {
  const { partes: [cuerpo], planta, ...comun } = altagraciaDe1936
  const { largo, ancho } = cuerpo
  const en1772 = [rectanguloPx(comun, largo, ancho, largo / 2 - RETIRO_ALTAGRACIA_M, 0)]
  const recinto1772 = rectanguloPx(comun, largo + RETIRO_ALTAGRACIA_M, ancho + FRANJA_SUR_M, (largo - RETIRO_ALTAGRACIA_M) / 2, FRANJA_SUR_M / 2)
  // Desde Mestre se distingue la separación hasta las Carmelitas (#992).
  // Se conserva la fachada posterior a 1772, sin extender la franja sobre el atrio.
  const franjaSur = rectanguloPx(comun, largo, FRANJA_SUR_M, largo / 2, (ancho + FRANJA_SUR_M) / 2)
  return Object.freeze({
    ...comun, planta: [],
    plantaPorEpoca: [{ nace: 1, muere: 2, poligonos: en1772, suprime: [recinto1772] }, { nace: 2, muere: 0, poligonos: planta }],
    suprimePorEpoca: [{ nace: 1, muere: 2, poligono: recinto1772 }, { nace: 3, muere: 0, poligono: franjaSur }],
    partes: [{ ...cuerpo, a: -RETIRO_ALTAGRACIA_M, nace: 1, muere: 2 }, { ...cuerpo, nace: 2 }],
    fuente: `${comun.fuente}; plano de 1772, «Exato mapa de la ciudad de Caracas» (fuentes/mapas/1772-pares-agi-exato-mapa); planos de 1843 (Jesurún), 1889 (Mestre) y 1911 (Razetti), hoja DCN de fotografías de 1946 (https://archive.org/details/WCWdb_18051); Rafael Valery, La nomenclatura caraqueña, p. 120, en transcripción no cotejada: http://mariafsigillo.blogspot.com/2011/11/esquina-de-altagracia.html («Al sur entre la iglesia y el convento de las Carmelitas, estuvo antiguamente la casa parroquial, con su huerta, y, detrás, el pequeño cementerio, que fue clausurado en 1825»); Cámara de Caracas, «Historia de la iglesia de Altagracia»: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/historia-de-la-iglesia-de-altagracia/`,
  })
})()

export const iglesias = Object.freeze([
  sanFrancisco, // el estudio por épocas: specs/08-san-francisco-por-epocas.md
  altagracia,
  santaCapilla, // por etapas desde 1883, con la fachada al oeste: docs/santa-capilla-integracion.md (San Mauricio, su antecesora, va al final de HITOS)
  iglesiaEn({
    id: 'santa-teresa', nombre: 'Basílica de Santa Teresa', rotulo: 'Iglesia Santa Teresa', x: 8762, y: 7775, eje: ESTE, nace: 3,
    largo: 64, ancho: 30, alto: 14, fachada: 'clasica', dosFachadas: true, cupula: { a: 32, radio: 7 },
    verificar: [
      'Iglesia blanca de cúpula junto al teatro en la foto de 1880 desde El Calvario (identificación a verificar).',
      'Dos fachadas (al este y al oeste) y cúpula al centro: de lo que se recuerda del edificio, no de una imagen de frente.',
    ],
  }),
  laPastora, // tres edificios en el mismo lugar: docs/la-pastora-por-epocas.md
])
