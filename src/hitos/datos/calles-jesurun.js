import { ejesJesurun } from './ejes-jesurun.js'
import { ANCHO_CAMINO_M, contornoDeEje } from './caminos-1889.js'

/**
 * Cinco tramos del damero del plano de Jesurún (1843) despejados también en la rejilla de las casas del visor. Caen
 * dentro del casco y el suelo ya los pinta empedrados, de pared a pared (src/shader/suelo.js, #1003): aquí solo se
 * les quitan los árboles, en la época de caminos-1843.js. Los demás tramos medidos se reservan en el registro vial.
 */
const despejados = new Set(['B4-B5', 'C4-D4', 'C5-D5', 'D1-D2', 'D2-D3'])
export const damero1843SinArboles = ejesJesurun.filter(e => despejados.has(e.id))
  .map(e => contornoDeEje(e.puntos, ANCHO_CAMINO_M / 2))
