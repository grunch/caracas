/**
 * Cuatro plazas de estatuas que los planos de 1889, 1911, 1936 y 1946 dibujan y el mapa no tenía como suelo propio:
 * la Plaza Aclamación, en la esquina de San Lázaro, con el grupo de Girardot y Ricaurte (#392); la plaza entre el
 * Capitolio y la Universidad, Guzmán Blanco y después «5 de Julio» (#393); la Plaza Macuro, después Plaza López, la
 * del monumento a Colón (#394), y la Plaza Santa Ana, después Plaza España, al otro lado de la esquina (#394). Son
 * la terraza que ya usan las plazas del mapa (parte `terraza`, piso `jardin` o `tierra`), como las de
 * src/hitos/datos/plazas-centro.js.
 *
 * Cada cuadro es el mayor rectángulo, con el eje que se indica, que cabe en un contorno leído a ojo sobre el escaneo
 * ampliado del plano DCN de 1936 (el escaneo base):
 * - Aclamación: el cuadrilátero verde, con árboles, en la esquina suroeste de San Lázaro.
 * - Guzmán Blanco / 5 de Julio: el plano de 1936 ya no la dibuja (es calle); el contorno es el espacio entre los
 *   hitos del Capitolio y de la Universidad, 4 m al sur del Capitolio (su escalinata sur baja a la acera) y 1 m al
 *   norte de la Universidad, de la calle del oeste a la del este, sin la iglesia de San Francisco (1 m de holgura).
 * - Macuro / López: el jardín al sur del Cuartel de Bomberos, que no se pisa (su reserva queda 1 px al norte).
 * - Santa Ana / España: la isla de canteros de la «Plaza España».
 * Las lecturas de cada plano, con sus píxeles, están en docs/plazas-estatuas-georreferencia.json; lo que no tiene
 * fuente queda en `verificar`.
 *
 * Las estatuas no se levantan: ninguna fuente consultada publica las medidas del grupo de Girardot y Ricaurte, de la
 * ecuestre de Guzmán Blanco ni del monumento a Colón en el Golfo Triste.
 */
import { rectanguloPx } from './marco.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), leyenda «Plazas Alamedas (pintadas con color verde)»'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti), leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS», con la columna «MONUMENTOS»'
const P36 = 'plano DCN de 1936 (el escaneo base)'
const P46 = 'plano DCN de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn)'
export const BALLET = 'Cámara de Caracas, «El ballet de las estatuas»: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-ballet-de-las-estatuas/'
export const LANDAETA_COMERCIO = 'Manuel Landaeta Rosales, La antigua calle del Comercio de Caracas (1907), dominio público: https://archive.org/details/laantiguacallede00land'
export const FAC_COLON = 'Fundación Arquitectura y Ciudad, sobre la Plaza-Bulevar Macuro y el monumento a Colón: https://fundaayc.com/2026/05/25/971/'

/** Un hito de plaza: solo suelo, que se camina, y que reserva su cuadro (los árboles del plano se quedan). */
function plaza({ id, nombre, marco, cuadro, nace, muere = 0, partes, fuente, verificar }) {
  const planta = [rectanguloPx(marco, cuadro.ancho, cuadro.fondo)]
  return Object.freeze({
    id, nombre, ...marco, nace, muere, planta, transitable: true, suprime: planta,
    partes: partes.map((p) => ({ tipo: 'terraza', ancho: cuadro.ancho, fondo: cuadro.fondo, ...p })),
    fuente, verificar,
  })
}

/** La Plaza Aclamación: el cuadrilátero verde de 1936 en la esquina suroeste de San Lázaro (eje [0,9829; 0,1842]). */
export const MARCO_ACLAMACION = Object.freeze({ x: 10207.7, y: 7809.7, eje: Object.freeze([0.9829, 0.1842]) })
export const CUADRO_ACLAMACION = Object.freeze({ ancho: 33, fondo: 29.5 })

export const plazaAclamacion = plaza({
  // Nace en 1889: el plano de Mestre la dibuja (plaza F). Sigue en los de 1911 (N, con el monumento), 1936 y 1946.
  id: 'plaza-aclamacion', nombre: 'Plaza Aclamación', marco: MARCO_ACLAMACION, cuadro: CUADRO_ACLAMACION, nace: 3,
  partes: [{ nace: 3, piso: 'jardin' }],
  fuente: `${P89} («F ” Aclamación»: un rectángulo verde con la F al suroeste de la esquina de San Lázaro); ${P11} («N ” Aclamación — E 6.», y en monumentos «” de Girardot y Ricaurte»; la N con el monumento en rojo en un cuadro en blanco en esa esquina); ${P36} (un cuadrilátero con árboles y un rectángulo blanco en el medio, sin rótulo); ${P46} (el mismo cuadro verde); ${BALLET} («En la minúscula y desaparecida Plaza de San Lázaro», Girardot y Ricaurte «coronaban un pedestal de mármol blanco»)`,
  verificar: [
    'El cuadro es el mayor rectángulo que cabe en el cuadrilátero de 1936 (33 × 29,5 m, unos 975 de 1.103 m²), leído a ojo sobre el escaneo ampliado, no mensura; se usa en todas las épocas. El rectángulo verde de 1889 es más ancho y más bajo (unos 58 × 38 m); lecturas en docs/plazas-estatuas-georreferencia.json.',
    'El grupo de Girardot y Ricaurte no se dibuja: ninguna fuente da sus medidas ni las del pedestal. No se hallaron las fechas de su instalación ni de su traslado a la avenida Nueva Granada.',
    'Que Aclamación y San Lázaro sean la misma plaza sale de que el grupo de Girardot y Ricaurte está en la Aclamación del plano de 1911 y en la Plaza de San Lázaro de la crónica; ningún plano la rotula San Lázaro.',
  ],
})

/**
 * La plaza entre el Capitolio y la Universidad (eje [0,9843; 0,1765]): 4 m al sur del Capitolio, 1 m al norte de la
 * Universidad, de la calle del oeste hasta 1 m antes de la iglesia de San Francisco.
 */
export const MARCO_GUZMAN = Object.freeze({ x: 8637.8, y: 7168.4, eje: Object.freeze([0.9843, 0.1765]) })
export const CUADRO_GUZMAN = Object.freeze({ ancho: 102, fondo: 18.5 })

export const plazaGuzmanBlanco = plaza({
  // Nace en 1889: el plano de Mestre pinta de verde el espacio entre el Capitolio y la Universidad, con la estatua.
  // Muere en 1936: la reemplazó la calle de concreto inaugurada el 7-12-1924 (docs/firmes-1936.md), que el plano DCN ya dibuja.
  id: 'plaza-guzman-blanco', nombre: 'Plaza Guzmán Blanco', marco: MARCO_GUZMAN, cuadro: CUADRO_GUZMAN, nace: 3, muere: 5,
  partes: [{ nace: 3, piso: 'jardin' }],
  fuente: `${P89} (un óvalo verde sin letra entre el Capitolio (1) y la Universidad (3), con un rectángulo en el medio); ${P11} («J Plaza 5 de Julio — O 4.», la J en el espacio entre el Capitolio (1) y la Universidad); ${P36} (una calle entre el «Palacio Federal» y la «Universidad Central», sin plaza ni rótulo); ${LANDAETA_COMERCIO} («La plaza que queda entre el Capitolio y Universidad y Palacio de la Exposición y que se llamó Plaza Gruzmán [sic, OCR] Blanco y después de la Ley […] Actualmente se construye en esta plaza una fuente eléctrica donde estuvo la estatua ecuestre del General Guzmán Blanco»); ${BALLET} (la ecuestre de Guzmán Blanco «fue instalada entre el Capitolio y la Universidad»)`,
  verificar: [
    'El cuadro (102 × 18,5 m) es el espacio entre los hitos del Capitolio y de la Universidad, no un borde leído en un plano; por el este acaba antes de la iglesia de San Francisco, cuyo frente sale unos 8 m al norte del de la Universidad. El óvalo verde de 1889 mide unos 105 × 30 m de bordes y cae unos 15 m más al sur (error del calce de 1889: 7,81 m RMS).',
    'En 1936 y 1946 no se dibuja: la reemplazó una calle de concreto el 7 de diciembre de 1924 (docs/firmes-1936.md).',
    'La estatua ecuestre de Guzmán Blanco y la fuente eléctrica que se construía en 1907 no se dibujan: ninguna fuente da sus medidas. Las fechas de su erección y de sus derribos no concuerdan entre las fuentes reunidas en el issue #393, y el plano de 1889 no dice de qué mes es.',
    'Que la «5 de Julio» de 1911 sea la antigua Guzmán Blanco sale de que la J del plano está en ese espacio; el nombre ya está en el plano de 1897, y no se halló el día del cambio.',
  ],
})

/** La Plaza Macuro: el jardín de 1936 al sur del Cuartel de Bomberos, sin pisar su reserva (eje [0,9901; 0,14]). */
export const MARCO_MACURO = Object.freeze({ x: 10207.4, y: 6814.2, eje: Object.freeze([0.9901, 0.14]) })
export const CUADRO_MACURO = Object.freeze({ ancho: 20, fondo: 31.5 })

export const plazaMacuro = plaza({
  // Nace en 1911: la plaza-bulevar se inauguró el 28-10-1904 (FAC) y el plano de Razetti la dibuja (F1, con Colón).
  // Sigue en 1936 y 1946 como el jardín al sur del Cuartel de Bomberos (1937), que se levantó donde estaba Colón.
  id: 'plaza-macuro', nombre: 'Plaza Macuro', marco: MARCO_MACURO, cuadro: CUADRO_MACURO, nace: 4,
  partes: [{ nace: 4, piso: 'jardin' }],
  fuente: `${P11} («F1 ” Macuro — N 7.», y en monumentos «” de Colón»; el F1 en el espacio en blanco al este de la calle Norte 7, con un monumento al norte); ${P36} (un jardín con árboles al sur del «Cuartel de Bomberos» y el rótulo «Plaza López»); ${P46} (el mismo jardín); ${FAC_COLON} («ubicada entre las esquinas de López y de Romualda»; se inaugura «el día 28 de octubre la Plaza-Bulevar Macuro», en 1904; «En el año 1934 se reubicó»); ${BALLET} («Al norte de la Plaza López […] Cristóbal Colón»; «Colón, desplazado por un cuartel de bomberos, fue instalado en Los Caobos»)`,
  verificar: [
    'El cuadro es el mayor rectángulo que cabe en el jardín de 1936 sin entrar en la reserva del Cuartel de Bomberos (20 × 31,5 m), leído a ojo sobre el escaneo ampliado, no mensura; se usa en todas las épocas. En 1911 el espacio en blanco empieza unos 3 m más al norte, donde el plano dibuja el monumento; esa franja es la del cuartel de 1946.',
    'El monumento a Colón en el Golfo Triste (1904–1934) no se dibuja: ninguna fuente da sus medidas.',
    'El nombre «Plaza López» de 1936 sale del rótulo del plano; no se halló cuándo se dio. La plaza Juan Pedro López de hoy, detrás del Banco Central, es otro lugar.',
  ],
})

/** La Plaza España: la isla de canteros de 1936 al oeste de la esquina (eje [0,9818; 0,19]). */
export const MARCO_ESPANA = Object.freeze({ x: 10109.1, y: 6697, eje: Object.freeze([0.9818, 0.19]) })
export const CUADRO_ESPANA = Object.freeze({ ancho: 53.5, fondo: 10 })

export const plazaEspana = plaza({
  // Nace en 1911: el plano de Razetti dibuja la cuña cerrada con D1 («Santa Ana»). Tierra en 1911, que la deja en
  // blanco; jardín desde 1936, que le dibuja canteros.
  id: 'plaza-espana', nombre: 'Plaza España', marco: MARCO_ESPANA, cuadro: CUADRO_ESPANA, nace: 4,
  partes: [{ nace: 4, muere: 5, piso: 'tierra' }, { nace: 5, piso: 'jardin' }],
  fuente: `${P11} («D1 ” Santa Ana — E 1.»: el D.1 en una cuña cerrada al oeste de la esquina); ${P36} («Plaza España»: una isla alargada con canteros y un círculo en su punta oeste); ${P46} (la misma isla verde, con el contorno a trazos); ${BALLET} («en la triangular Plaza España, estuvo el busto de Cervantes»)`,
  verificar: [
    'El cuadro es el mayor rectángulo que cabe en la isla de 1936 (53,5 × 10 m), leído a ojo sobre el escaneo ampliado, no mensura; se usa en 1911 también, cuando la cuña del plano era más ancha al este.',
    'Que la Santa Ana de 1911 y la España de 1936 sean el mismo lugar sale de la posición del D1 y de la isla; no se halló la fecha del cambio de nombre.',
    'El busto de Cervantes no se dibuja: no se halló su fecha ni sus medidas; no se sabe si es el círculo del plano de 1936.',
  ],
})

export const plazasEstatuas = Object.freeze([plazaAclamacion, plazaGuzmanBlanco, plazaMacuro, plazaEspana])
