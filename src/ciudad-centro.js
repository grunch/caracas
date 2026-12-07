/**
 * El centro de la ciudad: las cuatro baldosas de casas que rodean la Plaza Bolívar (src/baldosas.js). El pak
 * entero pesa megas y la primera casa no puede aparecer hasta que baja; `datos/ciudad-centro.pak` trae solo las
 * casas de esas cuatro baldosas y las vecinas que miran, pesa unos 260 kB y llega primero (#614, fase 3.2).
 * Lo arma tools/empacar-centro.mjs y lo levanta src/main.js. Lógica pura.
 *
 * Una casa mira a sus vecinas para decidir qué lados dan a la calle y dónde vuela el alero (src/ciudad.js): por
 * eso el recorte lleva un margen. Medido sobre el release del 05-12-2026: con 8 m de margen, 2 de las 8 mallas
 * del centro (4 baldosas × 2 pases) salían distintas; con 32 m, idénticas byte a byte a las del pak entero. Se
 * usa el doble, y tools/empacar-centro.mjs lo comprueba cada vez que arma el pak.
 */
import { LADO_BALDOSA_M } from './baldosas.js'

export const RUTA_PAK_DEL_CENTRO = 'datos/ciudad-centro.pak'
export const MARGEN_CENTRO_M = 64
export const BALDOSAS_DEL_CENTRO = Object.freeze(['-1,-1', '-1,0', '0,-1', '0,0'])

/** ¿Es una de las cuatro baldosas del centro? `id`: el de src/baldosas.js («i,j»). */
export const esDelCentro = (id) => BALDOSAS_DEL_CENTRO.includes(id)

/** [x0, y0, x1, y1] en píxeles del plano: las cuatro baldosas del centro más el margen, dentro de la hoja. */
export function cajaDelCentro({ ancho, alto, metro, plaza }) {
  const medio = (LADO_BALDOSA_M + MARGEN_CENTRO_M) / metro
  const [px, py] = plaza
  return [Math.max(0, px - medio), Math.max(0, py - medio), Math.min(ancho, px + medio), Math.min(alto, py + medio)]
}
