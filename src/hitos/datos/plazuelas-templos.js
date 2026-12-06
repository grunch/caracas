/**
 * Las plazuelas de dos templos parroquiales que el plano de Razetti de 1911 lista entre sus plazas y el mapa no
 * tenía como suelo propio (#569): «V Altagracia — N 4», al norte de la iglesia de Altagracia, y «W Santa Rosalía —
 * S 1», el atrio delante de la fachada de Santa Rosalía. Son la terraza que ya usan las plazas del mapa (parte
 * `terraza`, piso `jardin` o `tierra`), como las de src/hitos/datos/plazas-historicas.js.
 *
 * Cada cuadro se mide en el marco del hito de su iglesia (el pie de la fachada y su eje), sobre el plano DCN de
 * 1936 (el escaneo base):
 * - Altagracia: el verde de 1936 al norte de la iglesia, de la calle de la esquina al costado norte del templo; por
 *   el sur llega a 1 m de la planta del hito de la iglesia, porque el plano dibuja el verde pegado al templo.
 * - Santa Rosalía: el atrio que el plano de 1936 deja en blanco entre la calle Sur 1 y la fachada, con sus tres
 *   canteros, que sigue al sur del templo; termina a 1 m de la fachada.
 * Las lecturas de cada plano, con sus píxeles, están en docs/plazuelas-templos-georreferencia.json. Las dos nacen
 * en 1911, el primer plano que las nombra plaza; el de Mestre de 1889 no las cuenta entre las suyas.
 */
import { rectanguloPx, METRO, EJE_DAMERO } from './marco.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), leyenda «Plazas Alamedas (pintadas con color verde)»'
const LEYENDA_11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti), leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS»'
const P36 = 'plano DCN de 1936 (el escaneo base)'
const P46 = 'plano DCN de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn)'
export const SIGILLO = 'Caracas en Retrospectiva, «Esquina de Altagracia» (2011): http://mariafsigillo.blogspot.com/2011/11/esquina-de-altagracia.html'

/** La separación entre una plazuela y la planta del hito de su iglesia, en metros. */
export const JUNTA_M = 1

/** El marco de un cuadro de (a, b) metros en el marco de la iglesia: su centro en píxeles y el mismo eje. */
export function marcoEn({ x, y, eje }, a, b) {
  const n = Math.hypot(eje[0], eje[1])
  const [ux, uy] = [eje[0] / n, eje[1] / n]
  return Object.freeze({ x: x + (a * ux - b * uy) / METRO, y: y + (a * uy + b * ux) / METRO, eje })
}

/** Un hito de plaza: solo suelo, que se camina, y que reserva su cuadro (los árboles del plano se quedan). */
function plaza({ id, nombre, marco, cuadro, nace, partes, fuente, verificar }) {
  const planta = [rectanguloPx(marco, cuadro.ancho, cuadro.fondo)]
  return Object.freeze({
    id, nombre, ...marco, nace, muere: 0, planta, transitable: true, suprime: planta,
    partes: partes.map((p) => ({ tipo: 'terraza', ancho: cuadro.ancho, fondo: cuadro.fondo, ...p })),
    fuente, verificar,
  })
}

/**
 * Altagracia: el marco de la iglesia (src/hitos/datos/iglesias.js) y el cuadro en él. El verde de 1936 ocupa
 * a = −3,3…53,2 m y b = −35,1…−16,7 m; la planta de la iglesia, a = 0…56 m y b = −11…11 m.
 */
export const IGLESIA_ALTAGRACIA = Object.freeze({ x: 8742, y: 6218, eje: EJE_DAMERO })
export const LADOS_ALTAGRACIA = Object.freeze({ oeste: -3, este: 53, norte: -35, sur: -11 - JUNTA_M })
export const CUADRO_ALTAGRACIA = Object.freeze({
  ancho: LADOS_ALTAGRACIA.este - LADOS_ALTAGRACIA.oeste, fondo: LADOS_ALTAGRACIA.sur - LADOS_ALTAGRACIA.norte,
})
export const MARCO_ALTAGRACIA = marcoEn(IGLESIA_ALTAGRACIA,
  (LADOS_ALTAGRACIA.oeste + LADOS_ALTAGRACIA.este) / 2, (LADOS_ALTAGRACIA.norte + LADOS_ALTAGRACIA.sur) / 2)

export const plazaAltagracia = plaza({
  id: 'plaza-altagracia', nombre: 'Plaza de Altagracia', marco: MARCO_ALTAGRACIA, cuadro: CUADRO_ALTAGRACIA, nace: 4,
  partes: [{ nace: 4, muere: 5, piso: 'tierra' }, { nace: 5, piso: 'jardin' }],
  fuente: `${LEYENDA_11} («V ” Altagracia — N 4.»: la V sobre una franja lisa, sin canteros, entre la calle y el costado norte de la iglesia (3)); ${P36} (una franja verde al norte de la «Iglesia de Altagracia»); ${P46} (la misma franja verde); ${P89} (el templo II, sin plaza: la calle llega a su costado norte); ${SIGILLO} («Al norte del templo se haya la Plazuela, con el monumeto ergido en 1921 a José Martí»)`,
  verificar: [
    'El cuadro es el verde de 1936 en el marco de la iglesia, por segmentación del escaneo, no mensura, y llega a 1 m de la planta del hito de la iglesia; se usa en las tres épocas. La franja de 1911 cae en el mismo lugar, dentro del error de su calce.',
    'En 1911 la franja es lisa (piso de tierra); el jardín es desde 1936, cuando el plano la pinta de verde. No se sabe cuándo se ajardinó.',
    'El monumento a José Martí (1921) no se dibuja: ninguna fuente consultada da su forma ni sus medidas, y el plano de 1936 no lo dibuja.',
  ],
})

/**
 * Santa Rosalía: el marco de la iglesia (src/hitos/datos/templos-parroquiales.js) y el cuadro en él. El atrio de
 * 1936 va de a = −21,2…−18,6 m (la calle, oblicua al eje) a la fachada (a = 0) y de b = −17 a b = 25,4…27,2 m;
 * la planta de la iglesia empieza en a = 0.
 */
export const IGLESIA_ROSALIA = Object.freeze({ x: 9075.8, y: 8535.8, eje: Object.freeze([0.9701, 0.2425]) })
export const LADOS_ROSALIA = Object.freeze({ oeste: -19, este: -JUNTA_M, norte: -16, sur: 25 })
export const CUADRO_ROSALIA = Object.freeze({
  ancho: LADOS_ROSALIA.este - LADOS_ROSALIA.oeste, fondo: LADOS_ROSALIA.sur - LADOS_ROSALIA.norte,
})
export const MARCO_ROSALIA = marcoEn(IGLESIA_ROSALIA,
  (LADOS_ROSALIA.oeste + LADOS_ROSALIA.este) / 2, (LADOS_ROSALIA.norte + LADOS_ROSALIA.sur) / 2)

export const plazaSantaRosalia = plaza({
  id: 'plaza-santa-rosalia', nombre: 'Plaza de Santa Rosalía', marco: MARCO_ROSALIA, cuadro: CUADRO_ROSALIA, nace: 4,
  partes: [{ nace: 4, muere: 6, piso: 'tierra' }, { nace: 6, piso: 'jardin' }],
  fuente: `${LEYENDA_11} («W ” Santa Rosalía — S 1.»: la W sobre un blanco entre la calle Sur 1 y la fachada del templo (5)); ${P36} (el atrio en blanco con tres canteros sin color, entre la calle y la «Iglesia Santa Rosalía»); ${P46} (los canteros pintados de verde); ${P89} (el templo IV con un blanco delante, sin letra de plaza)`,
  verificar: [
    'El cuadro es el atrio de 1936 en el marco de la iglesia, leído a ojo sobre el escaneo ampliado, no mensura; deja fuera la cuña entre el borde oeste y la calle, oblicua al eje. Se usa en las tres épocas: el blanco de 1911 cae en el mismo lugar, dentro del error de su calce.',
    'Piso de tierra en 1911 y 1936 (ninguno de los dos planos le pinta verde) y jardín en 1946, cuando el plano pinta los canteros. Los tres canteros no se dibujan.',
    'El blanco que el plano de 1889 deja delante del templo no se dibuja como plaza: Mestre no le da letra.',
  ],
})

export const plazuelasTemplos = Object.freeze([plazaAltagracia, plazaSantaRosalia])
