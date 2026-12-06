/**
 * Los caminos de salida que el plano de Mestre de 1889 dibuja fuera de la ciudad (#270), como suelo: una franja de
 * tierra a ras que sigue el terreno, con el mismo mecanismo que las vías de tren y de tranvía
 * (src/hitos/datos/ferrocarriles-lineas.js, src/hitos/datos/tranvias-1889.js). Viven solo en la época de 1889: es lo
 * que dibuja ese plano, no la vida de los caminos.
 *
 * - «Camino viejo de la Guaira»: el doble trazo recto que baja del borde norte de la hoja, entre la quebrada de Los
 *   Padrones y el Catuche, hasta La Pastora. Es el camino de recuas colonial, no la carretera de 1845, que el mismo
 *   plano rotula aparte («Camino de la Guayra», hacia Catia, dentro del caserío de Las Tinajitas).
 * - «Camino de Petare»: el doble trazo que sigue al este-sureste después de la última manzana del plano, hasta donde el
 *   dibujo lo corta, antes del rótulo.
 *
 * Cada eje es la línea media del doble trazo, leída sobre el plano calzado (fuentes/derivados/1889/calzado.tif) con
 * perfiles cada 40 o 50 píxeles; los píxeles y las secciones están en docs/caminos-1889.md. El error es el del calce
 * del plano (p90 13,11 m dejando uno fuera). Ninguna franja entra en una manzana ni en una casa del sitio en 1889: la
 * de La Guaira se corta antes de la manzana heredada de 1843 que el sitio pone en La Pastora (U1843-0011-A0), y la de
 * Petare empieza al este de la última manzana del plano (M1889-0174-A0) y se corta donde cruza el cauce que el sitio
 * dibuja ahí (R10).
 */
import { MARCO_TRANVIAS, franjaDeEje } from './tranvias.js'
import { ALTO_SUELO_M, TIERRA } from './trazado-suelo.js'
import { METRO } from './marco.js'

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const ALTEZ = 'Rogelio Altez, Boletín de la Academia Nacional de la Historia 363 (2008), p. 47: https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/2008/vol91/no363/3.pdf'

/**
 * El ancho de la franja (m). El plano dibuja el camino con dos líneas a unos 8 m una de otra, pero ese es el signo del
 * plano, no una medida, y ninguna fuente leída da el ancho de estos caminos. Se usa el núcleo de calzada con que el
 * sitio dibuja las calles de 1772 (src/shader/calles.js, NUCLEO_M), que tampoco es una medida.
 */
export const ANCHO_CAMINO_M = 4

const congelar = (ejes) => Object.freeze(ejes.map((eje) => Object.freeze(eje.map(Object.freeze))))

/**
 * Los ejes de 1889 de cada camino, en píxeles del mosaico de 1936 (docs/caminos-1889.md): uno o más tramos, porque
 * la franja se corta donde cruza un cauce del sitio (R10: el agua sigue continua; el plano no dibuja ahí un puente).
 */
export const EJES_CAMINOS_1889 = Object.freeze({
  // del borde norte de la hoja (y 3105) a 13 m de la manzana U1843-0011-A0 del sitio (y 4126)
  'camino-viejo-la-guaira': congelar([[[7585, 3105], [7650, 3400], [7720, 3700], [7791, 4000], [7817, 4100]]]),
  // del este de la manzana M1889-0174-A0 (x 14202) a donde el plano deja de dibujar el doble trazo (x 14473), cortado
  // 2 m antes de cada orilla del cauce que el sitio pone entre x 14314 y x 14345 (public/plano/suelo.webp, canal rojo)
  'camino-de-petare': congelar([
    [[14202, 8011.5], [14306, 8027.3]],
    [[14354, 8034.6], [14410, 8043.3], [14473, 8053]],
  ]),
})

/** Todos los tramos de todos los caminos. */
export const TRAMOS_CAMINOS_1889 = Object.freeze(Object.values(EJES_CAMINOS_1889).flat())

/** Hasta dónde (m) a cada lado de la orilla no queda ningún árbol: el tronco de un árbol no cae sobre el camino. */
export const SIN_ARBOLES_M = 2

/**
 * El contorno (px del mosaico) de la franja de `medio` metros a cada lado del eje: las dos orillas corridas por la
 * normal de cada tramo (en los quiebres, la de la junta) y cerradas en los extremos. Los ejes son casi rectos, así
 * que la junta no necesita inglete.
 */
export function contornoDeEje(eje, medio) {
  const m = medio / METRO
  const normal = ([x0, y0], [x1, y1]) => {
    const n = Math.hypot(x1 - x0, y1 - y0)
    return [-(y1 - y0) / n, (x1 - x0) / n]
  }
  const normales = eje.slice(1).map((p, i) => normal(eje[i], p))
  const juntas = eje.map((_, i) => {
    const [a, b] = [normales[Math.max(0, i - 1)], normales[Math.min(normales.length - 1, i)]]
    const n = Math.hypot(a[0] + b[0], a[1] + b[1])
    return [(a[0] + b[0]) / n, (a[1] + b[1]) / n]
  })
  const lado = (s) => eje.map(([x, y], i) => [x + s * m * juntas[i][0], y + s * m * juntas[i][1]])
  return [...lado(1), ...lado(-1).reverse()]
}

export const caminos1889 = Object.freeze({
  // Nace y muere con la época de 1889 (índice 3; 4 es 1911, cuyo plano dibuja calles edificadas donde este camino).
  id: 'caminos-1889', nombre: 'Caminos de salida del plano de 1889', ...MARCO_TRANVIAS, nace: 3, muere: 4,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  // ningún árbol del campo sobre el camino ni con el tronco en su orilla (solo en 1889, la vida del hito)
  sinArboles: TRAMOS_CAMINOS_1889.map((eje) => contornoDeEje(eje, ANCHO_CAMINO_M / 2 + SIN_ARBOLES_M)),
  partes: [{
    tipo: 'suelo', alto: ALTO_SUELO_M, color: TIERRA,
    triangulos: TRAMOS_CAMINOS_1889.flatMap((eje) => franjaDeEje(MARCO_TRANVIAS, eje, ANCHO_CAMINO_M)),
  }],
  fuente: `${P89} (el rótulo «Camino viejo de la Guaira» a lo largo de un doble trazo recto que baja del borde norte de la hoja a La Pastora, junto a «la Represa»; el rótulo «Camino de Petare» donde termina el doble trazo que sale al este de la última manzana); ${ALTEZ} (el camino a La Guaira era de recuas y gente a pie, y su nombre formal era Camino Real); ${P36} (la calle que sube de La Pastora a la «Puerta de Caracas» pasa a unos 10 m o menos del eje de 1889 a la altura de y 3700 y de y 4000, lectura a ojo de docs/caminos-avenidas-evidencia.md)`,
  verificar: [
    'Los ejes son la línea media del doble trazo del plano de 1889 calzado sobre el mosaico de 1936 (docs/caminos-1889.md). El error es el del calce (p90 13,11 m); al norte de La Pastora el plano no tiene casas que lo amarren, así que ahí puede ser mayor.',
    'El ancho (4 m) no es una medida: el plano dibuja las dos líneas a unos 8 m, que es su signo, y ninguna fuente da el ancho del camino. Es el mismo núcleo con que el sitio dibuja las calles de 1772.',
    'La franja de La Guaira se corta 13 m antes de la manzana U1843-0011-A0, que el sitio hereda del plano de 1843 y que el plano de 1889 no dibuja: ahí el plano de 1889 solo tiene el camino. El sitio no se corrige en este cambio.',
    `El ${P11} pone la calle edificada que sube a la «Puerta de Caracas» unos 25 a 50 m al oeste de este eje entre Medina y San Rafael (lectura a ojo, docs/caminos-1889.md), y el plano de 1772 dibuja su camino de La Guaira (L1772-0077) unos 125 m al este: contradicciones sin resolver (docs/caminos-avenidas-evidencia.md). En 1911 el camino ya es una calle edificada y no se dibuja como camino.`,
    'El camino de Petare se dibuja solo donde el plano lo trae: unos 140 m entre la última manzana y el rótulo, cortados donde cruza el cauce que el sitio toma del plano de 1936 (el de 1889 no dibuja ahí agua ni puente). Más allá del rótulo, hasta el borde de la hoja, el plano solo pone el nombre.',
  ],
})

export const caminos = Object.freeze([caminos1889])
