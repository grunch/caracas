import { FILAS_FIRME } from './shader/firmes.js'

/**
 * De qué es el piso de la calle en cada época (#1003). En 1772, empedrado en la ciudad y tierra en los barrios de la
 * otra orilla: Oviedo y Baños (1723), Depons (1806) y Semple (1812) describen las calles empedradas, y a fines del
 * siglo XVIII las quebradas eran el límite entre la ciudad y sus arrabales (docs/suelo-1772.md). Que la piedra
 * acabe justo en ellas es una inferencia. Las filas siguen los cauces de tools/geo/referencias/1772-cauces.json
 * simplificados, en píxeles del plano de 1936: al oeste Padrones y Caroata, al este Catuche; al sur cierra el Guaire.
 * Viaja con las calles de la época (src/calles-epoca.js), fuera del JS de entrada; lo lee src/shader/firmes.js.
 */
export const CIUDAD_1772 = Object.freeze({
  oeste: [[7804, 5139], [8085, 5238], [8118, 5479], [8326, 5683], [8365, 5886], [8258, 6614], [8159, 6795], [8133, 7009],
    [7919, 7273], [7873, 7603], [8016, 7720], [8035, 7780], [7793, 8022], [7735, 8125], [7736, 8292], [7662, 8512],
    [7642, 8681], [7670, 9341], [7581, 9575]],
  este: [[8642, 5118], [8810, 5218], [8957, 5388], [9238, 5400], [9354, 5621], [9376, 5770], [9458, 5945], [9721, 6311],
    [9799, 6386], [10116, 6552], [10232, 6714], [10266, 7028], [10499, 7287], [10528, 7620], [10599, 7694], [10724, 7738],
    [10761, 7780], [10730, 8025], [10858, 8376], [10965, 8548], [10997, 8722], [10942, 9004], [10891, 9111], [10820, 9145]],
})

// Testimonios próximos a cada corte. Ni el perímetro ni el reparto por calle están documentados.
export const FIRMES_CENTRO = [
  [1772, 'https://archive.org/download/historiadelacon00bagoog/historiadelacon00bagoog_djvu.txt'],
  [1843, 'https://archive.org/download/notesoncolombiat00bach/notesoncolombiat00bach_djvu.txt'],
  [1889, 'https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/caracas-en-1891/'],
].map(([anio, fuente]) => ({ anio, fuente, material: 'empedrado', limite: 'inferido' }))

const FIRMES = Object.freeze({ 1772: CIUDAD_1772, 1843: CIUDAD_1772, 1889: CIUDAD_1772 })
const fila = (borde, i) => borde[Math.min(i, borde.length - 1)]

/** uFirme para un año: (x, y del borde oeste, x, y del este) por fila; el borde más corto repite su última. */
export function filasDeFirme(año) {
  const zona = FIRMES[año]
  if (!zona) return new Float32Array(4 * FILAS_FIRME)
  if (Math.max(zona.oeste.length, zona.este.length) > FILAS_FIRME) throw new Error(`firmes de ${año}: más de ${FILAS_FIRME} filas`)
  return new Float32Array(Array.from({ length: FILAS_FIRME }, (_, i) => [...fila(zona.oeste, i), ...fila(zona.este, i)]).flat())
}
