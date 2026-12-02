import { rectanguloPx } from './marco.js'

/**
 * Hospital Linares, luego Hospital Militar y Naval y desde 1936 de la Cruz Roja (hoy Hospital Carlos J. Bello),
 * entre las esquinas de Cervecería y Paradero (#352). Un solo edificio, con dos plantas por época:
 *
 * - 1911: la mancha roja de la letra f «Hospital Militar» del plano de Razetti, calzado al mosaico de 1936
 *   (fuentes/derivados/1911/calzado.tif, RMS 6,7 m): un cuerpo de 33 × 47 m con un saliente hacia la calle.
 * - 1936 y 1946: el contorno que el plano DCN de 1936 rotula «Hospital Militar», con sus dos patios, la ranura entre
 *   los dos bloques del frente y el cuerpo diagonal del fondo, sobre la quebrada.
 *
 * Las medidas se leyeron en metros sobre el mosaico (0,5 m por píxel), en un marco cuyo eje va de la calle (Este 0,
 * al sur) hacia el fondo: a = metros hacia el fondo desde la línea de la calle, b = metros a la derecha (hacia el
 * este). El origen del hito queda en el medio del edificio de 1936, a 40 m de la calle.
 */
const MEDIO = { a: 40, b: 3 } // el origen del hito, en el marco de la lectura
const marco = { x: 12303.45, y: 7274.32, eje: [0.4512, -0.8924] }
const ALTO_M = 7 // un piso alto sobre zócalo: la foto sin fecha de la Gaceta Médica (2006, fig. 1); sin medida

/** [a0, a1, b0, b1] en metros del marco de la lectura → rectángulo en píxeles del mosaico. */
const rect = ([a0, a1, b0, b1]) => rectanguloPx(marco, a1 - a0, b1 - b0, (a0 + a1) / 2 - MEDIO.a, (b0 + b1) / 2 - MEDIO.b)

/** Los cuerpos que cada plano rellena como edificados, en metros del marco de la lectura. */
export const CUERPOS_LINARES = Object.freeze({
  razetti: Object.freeze([
    [35, 82, -10, 23], // el cuerpo principal
    [23, 35, 0, 10], // el saliente hacia la calle
  ]),
  dcn: Object.freeze([
    [4, 65, -25.5, -14.5], // crujía oeste del bloque de los patios
    [4, 13.8, -14.5, 6.8], // frente, sobre la calle
    [13.8, 27.2, -4, 6.8], // al este del primer patio
    [27.2, 41.3, -14.5, 6.8], // entre los dos patios
    [41.3, 56.3, -2.5, 6.8], // al este del segundo patio
    [56.3, 65, -14.5, 6.8], // cierre norte del segundo patio
    [57.2, 65, 6.8, 11.8], // puente sobre la ranura entre los dos bloques
    [0, 63, 11.8, 32.7], // bloque este
    [65, 106, -26, -19.8], // ala del fondo, al oeste
    [86.3, 93, -14, -1], // brazo del fondo hacia el cuerpo diagonal
  ]),
})

/** El cuerpo diagonal del fondo, sobre la quebrada: de (66, 17) a (110, −4,5) en el marco de la lectura, 10,8 m de ancho. */
const DIAGONAL = { a: 88 - MEDIO.a, b: 6.25 - MEDIO.b, largo: 49, ancho: 10.8, giro: Math.atan2(21.5, 44) }
const diagonalPx = (() => {
  const [ca, sa] = [Math.cos(DIAGONAL.giro), Math.sin(DIAGONAL.giro)]
  const n = Math.hypot(...marco.eje)
  const [ux, uy] = [marco.eje[0] / n, marco.eje[1] / n]
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => {
    // a lo largo: (cos, −sen) en (a, b); a lo ancho: (sen, cos)
    const a = DIAGONAL.a + s * (DIAGONAL.largo / 2) * ca + t * (DIAGONAL.ancho / 2) * sa
    const b = DIAGONAL.b - s * (DIAGONAL.largo / 2) * sa + t * (DIAGONAL.ancho / 2) * ca
    return [marco.x + (a * ux - b * uy) / 0.5, marco.y + (a * uy + b * ux) / 0.5]
  })
})()

/** Los recintos: la caja de la mancha de 1911 y el contorno convexo del edificio de 1936. */
const recinto1911 = rect([22, 83, -12, 25])
const recinto1936 = [[0, -27], [0, 33], [63, 33], [113, 3], [113, -27]].map(([a, b]) => rect([a, a, b, b])[0])
const DE_1911 = { nace: 4, muere: 5 }
const DESDE_1936 = { nace: 5, muere: 0 }

/** Un cuerpo del plano como parte 'cuerpo': un piso de muro con azotea. */
function parteDe([a0, a1, b0, b1], vida) {
  const [da, db] = [a1 - a0, b1 - b0]
  return {
    tipo: 'cuerpo', a: (a0 + a1) / 2 - MEDIO.a, b: (b0 + b1) / 2 - MEDIO.b, giro: da >= db ? 0 : Math.PI / 2,
    largo: Math.max(da, db), ancho: Math.min(da, db), alto: ALTO_M, techo: 'plano', ...vida,
  }
}

const GACETA = 'Pedro Manrique Lander y otros, «Breve recuento histórico de la Cruz Roja Venezolana, del Hospital "Carlos J Bello" y del posgrado de cirugía general», Gac Méd Caracas 114(4), 2006, pp. 324–325: https://saber.ucv.ve/ojs/index.php/rev_gmc/article/view/18600/144814484989'
const ESCALONA = 'Roger Escalona, «Los hospitales de Caracas hasta 1891», SVHM (2006): https://revista.svhm.org.ve/ediciones/2006/1-2/art-3'
const SVHM53 = '«Hospitales del Distrito Federal», SVHM 1(1), 1953: https://revista.svhm.org.ve/ediciones/1953/1/art-3/'

export const hospitalLinares = Object.freeze({
  id: 'hospital-linares', nombre: 'Hospital Linares (Militar, luego de la Cruz Roja)', ...marco, ...DE_1911, muere: 0,
  planta: [], // cada plano trae la suya: van en plantaPorEpoca
  plantaPorEpoca: [
    { ...DE_1911, poligonos: CUERPOS_LINARES.razetti.map(rect), suprime: [recinto1911] },
    { ...DESDE_1936, poligonos: [...CUERPOS_LINARES.dcn.map(rect), diagonalPx], suprime: [recinto1936] },
  ],
  suprimePorEpoca: [{ ...DE_1911, poligono: recinto1911 }, { ...DESDE_1936, poligono: recinto1936 }],
  sinArbolesPorEpoca: [{ ...DE_1911, poligono: recinto1911 }, { ...DESDE_1936, poligono: recinto1936 }],
  solarCompleto: true,
  partes: [
    ...CUERPOS_LINARES.razetti.map((c) => parteDe(c, DE_1911)),
    ...CUERPOS_LINARES.dcn.map((c) => parteDe(c, DESDE_1936)),
    { tipo: 'cuerpo', ...DIAGONAL, alto: ALTO_M, techo: 'plano', ...DESDE_1936 },
  ],
  fuente: `plano de Razetti de 1911 (f «Hospital Militar»); plano DCN de 1936 («Hospital Militar»); ${ESCALONA} (entre las esquinas de Paradero y Puente Anauco; inaugurado el 23-7-1893; comprado en 1910 para el Hospital Militar y Naval, que funcionó ahí hasta 1931; cedido a la Cruz Roja); ${SVHM53} (entre Cervecería y Paradero; en 1934 el Hospital Militar seguía en el edificio; reforma del MOP con demoliciones al fondo, terminada el 14-2-1936); ${GACETA} (edificado en 1893; reinaugurado en 1936; foto sin fecha de la fachada)`,
  verificar: [
    'Plantas de los planos, no mensura: la de 1911 es la mancha roja de Razetti (calce RMS 6,7 m) y la de 1936, el contorno del plano DCN. Razetti dibuja el frente unos 20 m más atrás de la calle que el plano de 1936, más que el error del calce: puede ser lo esquemático de sus manchas o la reforma de 1935–1936. No se sabe cuál.',
    'Qué parte del edificio de 1936 es la de 1893 no se sabe: la fuente de 1953 dice que el Linares «ocupaba solo la parte antigua del actual edificio», sin decir cuál, y que la reforma del MOP hizo «demoliciones al fondo».',
    'Un piso con azotea de 7 m: se estima sobre la foto sin fecha de la fachada que publica la Gaceta Médica (2006, fig. 1), que no tiene licencia para reproducirse. Los vanos, el zócalo y el remate del cuerpo central de esa foto no se modelan.',
    'El saliente oriental del bloque este (unos 10 × 20 m al lado de la calle) queda fuera: el rótulo del plano de 1936 lo tapa y no se distingue si es parte del hospital o de la casa vecina.',
    'Contradicción sin resolver: Escalona dice que el Hospital Militar salió en 1931 hacia Poleo; la fuente de 1953 dice que en 1934 todavía estaba ahí. El plano DCN de 1936 lo sigue rotulando «Hospital Militar».',
  ],
})
