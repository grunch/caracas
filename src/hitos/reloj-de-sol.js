/**
 * El reloj de sol de San Jacinto, «el reloj de piedra» (#639), con la forma de la foto del original junto al alero del
 * mercado de hierro (Haiman El Troudi, 2024; las medidas y su fuente, en src/hitos/datos/plaza-venezolano-reloj.js):
 * de abajo arriba, una basa prismática alta, un fuste cilíndrico liso con un anillo arriba, un capitel con cornisa
 * saliente, una media esfera y, encima, el disco del cuadrante con su gnomon.
 *
 * El disco es el de un reloj ecuatorial («Reloj Equinoccial», Esteva-Grillet): su plano es el del ecuador, así que se
 * inclina hacia el norte lo que da la latitud de Caracas, y el gnomon lo atraviesa por el centro, paralelo al eje de la
 * Tierra. El pintor está al pie de la basa, con +z hacia la cara del cuadrante (el sur).
 */
import { TONO, tronco, cupula, barra } from './piezas.js'

const MARMOL = 0xe6e1d6 // pintado de blanco en las fotos (y bajo «gruesas capas de pintura blanca» hoy)
const LATITUD = (10.5 * Math.PI) / 180 // la de Caracas: la inclinación del plano del ecuador sobre la vertical

/**
 * Reloj de sol sobre pilar: `basa` { lado, alto, hundido } (ochavada; `lado` entre caras; `hundido`, bajo el piso), `fuste` { radio, alto }, `anillo`
 * { radio, alto }, `collarino` { radio, alto }, `cornisa` { radio, alto } (de collarino a vuelo), `esfera` { radio },
 * `disco` { radio, grueso }.
 */
export function relojDeSol(p, { basa, fuste, anillo, collarino, cornisa, esfera, disco }) {
  let h = 0
  // la basa arranca `hundido` m bajo el piso: sobre la losa de la plaza queda tapada; en la acera, donde no hay losa,
  // llega al terreno aunque el pintor vaya a la altura de la losa y el suelo tenga cuesta
  const hundido = basa.hundido ?? 0
  tronco(p.en(0, -hundido, 0), { radio: basa.lado / 2 / Math.cos(Math.PI / 8), alto: basa.alto + hundido, lados: 8, color: TONO.PIEDRA_CLARA })
  h += basa.alto
  tronco(p.en(0, h, 0), { radio: fuste.radio, alto: fuste.alto, lados: 12, color: MARMOL, flota: true })
  h += fuste.alto
  tronco(p.en(0, h, 0), { radio: anillo.radio, alto: anillo.alto, lados: 12, color: MARMOL, flota: true })
  h += anillo.alto
  tronco(p.en(0, h, 0), { radio: collarino.radio, alto: collarino.alto, lados: 12, color: MARMOL, flota: true })
  h += collarino.alto
  // la cornisa: se abre del collarino al vuelo y remata en un canto recto
  tronco(p.en(0, h, 0), { radio: collarino.radio, radioArriba: cornisa.radio, alto: cornisa.alto * 0.7, lados: 12, color: MARMOL, flota: true })
  tronco(p.en(0, h + cornisa.alto * 0.7, 0), { radio: cornisa.radio, alto: cornisa.alto * 0.3, lados: 12, color: MARMOL, flota: true })
  h += cornisa.alto
  cupula(p.en(0, h, 0), { radio: esfera.radio, lados: 10, color: MARMOL })
  // el disco, apoyado de canto sobre la media esfera: su eje apunta al polo norte celeste (−z, alzado la latitud)
  const centro = [0, h + esfera.radio * 0.85 + disco.radio, 0]
  const eje = [0, Math.sin(LATITUD), -Math.cos(LATITUD)]
  const punta = (d) => centro.map((c, i) => c + eje[i] * d)
  barra(p, punta(-disco.grueso / 2), punta(disco.grueso / 2), { radio: disco.radio, lados: 16, color: MARMOL })
  barra(p, punta(-disco.radio * 0.6), punta(disco.radio * 0.6), { radio: 0.015, lados: 4, color: TONO.HIERRO }) // el gnomon
}
