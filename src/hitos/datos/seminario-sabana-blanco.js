/**
 * El Seminario de Sabana del Blanco, al norte de La Pastora (#344): el edificio al que se mudó el seminario de
 * Caracas en 1921, distinto del de Santa Rosa de la Plaza Bolívar (src/hitos/datos/palacio-municipal.js). La planta
 * es el contorno que el plano DCN de 1936 rotula «Seminario» (docs/conjuntos-georreferencia.json): un bloque de unos
 * 64 × 75 m, con el ala oeste entera, un bloque al noreste, el ala este, un travesaño y el ala sur, dos patios (el
 * de arriba, abierto al norte por una muesca). Sigue en 1946 con la misma planta: el plano de 1946 lo
 * dibuja del mismo tamaño, unos 5 m al este y 10 m al norte, con menos detalle. Envolvente de techo plano: las
 * alturas no tienen fuente (`verificar`).
 *
 * El marco va derecho con el plano: a = metros al este del origen, b = metros al sur. El origen es un punto del
 * patio de arriba.
 */
import { rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 8411, y: 3843, eje: [1, 0] })

/** Los cuerpos, [a0, a1, b0, b1] en metros del marco, leídos sobre el plano de 1936. */
export const CUERPOS = Object.freeze({
  oesteNorte: Object.freeze([-30, -18.6, -36.4, 12.9]), // el ala oeste, junto al patio de arriba
  oesteSur: Object.freeze([-30, -22.6, 12.9, 26]), // más angosta junto al patio de abajo
  oesteCierre: Object.freeze([-30, -18.6, 26, 38.6]),
  noreste: Object.freeze([-6, 33.6, -36, -20.7]),
  este: Object.freeze([20, 33.6, -20.7, 38.6]),
  travesano: Object.freeze([-18.6, 20, 2.9, 12.9]),
  sur: Object.freeze([-18.6, 20, 26, 38.6]),
})
/** Los dos patios: el de arriba, abierto al norte por la muesca entre el ala oeste y el bloque del noreste. */
export const PATIOS = Object.freeze({
  arriba: Object.freeze([-18.6, 20, -20.7, 2.9]),
  muesca: Object.freeze([-18.6, -6, -36.4, -20.7]),
  abajo: Object.freeze([-22.6, 20, 12.9, 26]),
})

export const ALTO_M = 9 // estimado: ninguna fuente da pisos ni alturas
const HOLGURA_M = 1

const rect = ([a0, a1, b0, b1]) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const cuerpo = ([a0, a1, b0, b1]) => {
  const [da, db] = [a1 - a0, b1 - b0]
  return { tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro: da >= db ? 0 : Math.PI / 2, largo: Math.max(da, db), ancho: Math.min(da, db), alto: ALTO_M, techo: 'plano' }
}
const H = HOLGURA_M
// la reserva: el bloque con su holgura; en 1946 llega 10 m más al norte, donde ese plano lo dibuja, para que no
// quede una casa genérica pegada al frente
const reserva1936 = rect([-30 - H, 33.6 + H, -36.4 - H, 38.6 + H])
const reserva1946 = rect([-30 - H, 33.6 + 5 + H, -36.4 - 10 - H, 38.6 + H])
const DE_1936 = { nace: 5, muere: 6 }
const DESDE_1946 = { nace: 6, muere: 0 }

export const UCSAR = 'Universidad Católica Santa Rosa, cronología: https://pontificiaucsar.edu.ve/4867-2/'

export const seminarioSabanaBlanco = Object.freeze({
  id: 'seminario-sabana-blanco', nombre: 'Seminario de Sabana del Blanco', ...MARCO, nace: 5, muere: 0,
  planta: [], // la misma en las dos épocas, pero cada una con su reserva: van en plantaPorEpoca
  plantaPorEpoca: [
    { ...DE_1936, poligonos: Object.values(CUERPOS).map(rect), suprime: [reserva1936] },
    { ...DESDE_1946, poligonos: Object.values(CUERPOS).map(rect), suprime: [reserva1946] },
  ],
  suprimePorEpoca: [{ ...DE_1936, poligono: reserva1936 }, { ...DESDE_1946, poligono: reserva1946 }],
  sinArbolesPorEpoca: [{ ...DE_1936, poligono: reserva1936 }, { ...DESDE_1946, poligono: reserva1946 }],
  solarCompleto: true,
  partes: Object.values(CUERPOS).map(cuerpo),
  fuente: `plano DCN de 1936 (contorno rotulado «Seminario», entre Sabana del Blanco y el Cementerio de los Hijos de Dios); plano DCN de 1946 (el mismo bloque, rotulado «Seminario», con el símbolo de cruz); ${UCSAR} (1921: «El Seminario se traslada al nuevo edificio de Sabana del Blanco gracias a la gestión del Arzobispo Felipe Rincón González»; 1955: se inaugura «el edificio contiguo del Seminario»)`,
  verificar: [
    'Alturas sin fuente: ninguna de las consultadas da pisos ni metros. Los 9 m son proporción.',
    'Planta del plano DCN de 1936 leída a ojo, no mensura: unos 64 × 75 m. El rectángulo chico que el plano dibuja en la muesca norte no se modela: no se sabe qué era.',
    'En 1946 va la planta de 1936: el plano de 1946 dibuja el bloque del mismo tamaño unos 5 m al este y 10 m al norte (calce de 1946: RMS 2,07 m) y por dentro otra cosa (un patio arriba y el símbolo de cruz), a una escala que no deja leer las crujías. No se sabe si el edificio cambió o si es el dibujo.',
    'Fecha de la obra: solo la mudanza de 1921 está cotejada. La obra de 1918 a 1920 y la inauguración del 3-7-1921 que cita el issue son de resúmenes de búsqueda, sin cotejar. Antes de 1936 no se dibuja: el plano de 1911 es anterior a la obra.',
    'Techo plano: es la envolvente; fachada, capilla, vanos y techos no tienen fuente.',
  ],
})
