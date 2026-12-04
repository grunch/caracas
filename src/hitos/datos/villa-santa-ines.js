/**
 * La Villa Santa Inés de Caño Amarillo (#371): la casa que Joaquín Crespo empezó en 1884, junto a la estación del
 * ferrocarril de La Guaira, y que habitó desde 1885; del Gran Ferrocarril de Venezuela desde 1907 y sede de
 * Cartografía Nacional desde 1943. La planta es el bloque que el plano DCN de 1936 dibuja al sur de la «Plaza
 * Sta. Inez», con el óvalo del patio dentro y el porche semicircular al norte (docs/casas-georreferencia.json): el
 * cuerpo principal y el del frente, partido en dos por el porche, que queda abierto. El plano de Razetti de 1911 la
 * pinta en rojo con la misma forma, unos 13 m al este; el de Mestre de 1889 rotula «Santa Inez» un cuadrado del
 * mismo tamaño corrido unos 55 m al oeste-noroeste, como la vía férrea vecina: se usa la planta de 1936 en las cuatro
 * épocas. Envolvente de dos niveles con techo plano: las alturas no tienen fuente (`verificar`).
 *
 * El marco va con el edificio, que el plano dibuja girado unos 7,5° respecto del este: a = metros hacia el este del
 * edificio, b = metros hacia el sur (hacia la calle). El origen es el óvalo del patio.
 */
import { rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 7003, y: 6700, eje: Object.freeze([0.9914, 0.1305]) })

/** Los cuerpos, [a0, a1, b0, b1] en metros del marco, leídos sobre el plano de 1936. */
export const CUERPOS = Object.freeze({
  principal: Object.freeze([-20.5, 17, -13.5, 16.5]),
  frenteOeste: Object.freeze([-13.5, -6.5, -24, -13.5]),
  frenteEste: Object.freeze([4.5, 9, -24, -13.5]),
})
/** El porche semicircular del frente, entre los dos cuerpos del frente: queda abierto. */
export const PORCHE = Object.freeze([-6.5, 4.5, -24, -13.5])
/** El óvalo que el plano dibuja dentro del cuerpo principal: el patio con techo elíptico; queda bajo la envolvente. */
export const OVALO = Object.freeze({ a: 0, b: 0, ancho: 7, largo: 10 })

export const ALTO_M = 10 // estimado: «dos niveles» (Guía de Arquitectura y Paisaje de Caracas), sin medida
const HOLGURA_M = 1

const rect = ([a0, a1, b0, b1]) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const cuerpo = ([a0, a1, b0, b1]) => {
  const [da, db] = [a1 - a0, b1 - b0]
  return { tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro: da >= db ? 0 : Math.PI / 2, largo: Math.max(da, db), ancho: Math.min(da, db), alto: ALTO_M, techo: 'plano' }
}
const H = HOLGURA_M
// la reserva: el cuerpo principal y el frente con el porche, cada uno con su holgura; no el jardín ni la plaza
const reserva = [rect([-20.5 - H, 17 + H, -13.5 - H, 16.5 + H]), rect([-13.5 - H, 9 + H, -24 - H, -13.5])]

export const GUIA_SANTA_INES = 'Guía de Arquitectura y Paisaje de Caracas (Iván González Viso, Federico Vegas y María Isabel Peña), «Villa Santa Inés»: https://guiaccs.com/obras/villa-santa-ines/'
export const FAC_1943 = 'Fundación Arquitectura y Ciudad, «1943• Villa Santa Inés sede de Cartografía Nacional» (9-6-2014): https://fundaayc.com/2014/06/09/1943-villa-santa-ines-sede-de-cartografia-nacional/'
export const FAC_1907 = 'Fundación Arquitectura y Ciudad, «1907• Venta de la Villa Santa Inés» (31-1-2018): https://fundaayc.com/2018/01/31/1907-venta-de-la-villa-santa-ines/'
export const FAC_1906 = 'Fundación Arquitectura y Ciudad, «1906• Villa Santa Inés» (28-4-2026): https://fundaayc.com/2026/04/28/1906-villa-santa-ines/'

export const villaSantaInes = Object.freeze({
  // Nace en 1889: «construida [...] en 1884 y habitada al año siguiente» (FAC). No muere: sigue en pie (hoy el IPC).
  id: 'villa-santa-ines', nombre: 'Villa Santa Inés', ...MARCO, nace: 3, muere: 0,
  planta: Object.values(CUERPOS).map(rect),
  suprime: reserva, sinArboles: reserva, solarCompleto: true,
  partes: Object.values(CUERPOS).map(cuerpo),
  fuente: `plano de Mestre de 1889 (cuadrado rotulado «Santa Inez», junto a la «Estacion»); plano de Razetti de 1911 (bloque rojo rotulado «STA. INES»); plano DCN de 1936 (bloque al sur de la «Plaza Sta. Inez», con el óvalo del patio y el porche semicircular); plano DCN de 1946 (el mismo bloque, con el óvalo); ${FAC_1943} («construida por el General Joaquín Crespo en 1884 y habitada al año siguiente»; sede de Cartografía Nacional en 1943, «emprendiéndose una remodelación»); ${FAC_1907} (vendida en 1907 a la Compañía del Gran Ferrocarril de Venezuela); ${FAC_1906} (la remodelación y ampliación de 1890); ${GUIA_SANTA_INES} («planta rectangular de dos niveles», «patio interno con techo de forma elíptica», «porche semicircular definido por columnas»)`,
  verificar: [
    'Alturas sin fuente: la Guía solo dice «dos niveles». Va una envolvente de 10 m con techo plano; no se modelan las columnas del porche, los frontones ni las ventanas de arcos rebajados.',
    'Planta del plano DCN de 1936 leída a ojo, girada unos 7,5° (no es mensura): el cuerpo principal de 37,5 × 30 m y el frente de 22,5 × 10,5 m, con el porche de 11 m abierto en medio. El óvalo del patio (unos 7 × 10 m) queda bajo la envolvente, porque la Guía lo da techado.',
    'En 1911 va la misma planta: el bloque rojo de Razetti tiene la misma forma, con la muesca del porche, y su centro cae unos 13 m al este del de 1936, dentro del calce de 1911 (RMS LOO 6,89 m, máximo 19,58 m).',
    'En 1889 va la misma planta, sin prueba de que la casa no cambió: el plano de Mestre rotula «Santa Inez» un cuadrado de unos 44 × 45 m, del tamaño del edificio de 1936, pero corrido unos 55 m al oeste-noroeste, más que el máximo del calce de 1889 (19,14 m); la vía férrea del mismo plano cae unos 35 m al oeste de la de 1936, así que se toma como error del calce en el borde del plano. La remodelación y ampliación de 1890 (FAC) es posterior a ese plano: la forma de 1889 pudo ser más chica.',
    'Fechas: 1884 (FAC 1943 y la Guía) o 1885 (FAC 1907, «construida en 1885»). Para el mapa da igual: en 1889 ya está en pie. La remodelación de 1943 para Cartografía Nacional no cambia la planta del plano de 1946.',
    'El arco de Santa Inés, del que «solo se levantaron los dos pilares» (FAC), no se dibuja: ningún plano lo muestra ni hay medidas.',
  ],
})
