/**
 * Los patios de las tres estaciones de ferrocarril (#273). El lecho de las vías sigue el terreno con una losa
 * de piedra de 15 cm. En Palo Grande se añaden las huellas de 1911 y el signo de la placa desde 1936.
 * No se adjudica función a los galpones. Los edificios de Caño Amarillo y Santa Rosa están en estaciones.js. Los galpones que ya
 * hay junto a los patios son casas del generador (tools/geo/estilos.py, `ESTACIONES`), que nacen cuando su plano dibuja
 * la casa o el galpón. Fuera de los patios, las vías de 1936 están en src/hitos/datos/ferrocarriles-lineas.js.
 *
 * Las vías salen de src/hitos/datos/ferrocarriles-vias.js: la línea media del signo de cada vía, leída a ojo en el
 * plano calzado de cada época. Cada etapa vive en la época de su plano; la de 1936 sigue en 1946, porque el plano de
 * 1946 todavía dibuja vías en los tres patios (a 4 m por píxel, que no deja leerlas de nuevo) y las tres líneas
 * seguían tendidas: la de La Guaira cierra en 1951 o 1952, la del Central circula hasta 1953 según la FAC y Cilento (otra
 * entrada de la FAC dice que deja de funcionar en 1947) y levanta los rieles en 1953, y el Gran Ferrocarril corre hasta
 * 1966 (docs/rieles-evidencia.md).
 */
import { VIAS } from './ferrocarriles-vias.js'
import { ALTO_SUELO_M, LADO_MAXIMO_M, PIEDRA, triangularEnMarco } from './trazado-suelo.js'
import { METRO, rectanguloPx } from './marco.js'

/** El ancho del lecho: el del signo de la vía en el plano de 1936 (de 4 a 5 px), no una medida del balasto. */
export const ANCHO_LECHO_M = 2.5
const INGLETE_MAXIMO = 2 // en un quiebre cerrado, la junta no se alarga más del doble del medio ancho

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (https://archive.org/details/WCWdb_18051)'
const MORRISON_LG = 'Allen Morrison, «El ferrocarril La Guaira–Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html'
const MORRISON_TR = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025; también trata los ferrocarriles Central y Gran Ferrocarril): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'
const CILENTO = 'Alfredo Cilento Sarli, Infraestructura petrolera y comunicaciones, siglos XIX y XX (Academia Nacional de la Ingeniería y el Hábitat): https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf'
const FAC = 'Fundación Arquitectura y Ciudad (2020): https://fundaayc.com/2020/10/page/5/'
const FAC_SANTA_ROSA = 'Fundación Arquitectura y Ciudad, sobre la estación Santa Rosa (2018): https://fundaayc.com/2018/04/15/1959-se-demuele-la-estacion-santa-rosa/'
const CILENTO_21 = 'Alfredo Cilento, Tribuna del Investigador (2021): https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5'
const STILES = 'J. A. Stiles, informe fechado en Caracas el 26 de enero de 1949, p. 780: https://publications.gc.ca/collections/collection_2026/isde-ised/c12-54/C12-54-5-119-eng.pdf#page=28'

const LECTURA = 'Las vías son la línea media del signo de cada una, leída a ojo sobre el plano calzado con una rejilla de 12,5 m y comprobada encima del plano: en 1936, a 1 o 2 m del signo; en 1889 y 1911, además, con el error del calce de su plano (7,8 m y 6,9 m de residuo medio dejando uno fuera), que corre la vía junto con las manzanas de esa época.'
const ANCHO = 'El ancho del lecho (2,5 m) es el del signo de la vía en el plano de 1936, no una medida: ninguna fuente consultada da el ancho del balasto ni la entrevía. No se dibujan rieles, durmientes, cambios ni andenes.'

/**
 * El lecho de una vía: la tira de ANCHO_LECHO_M metros a lo largo de la polilínea (píxeles del mosaico), en triángulos
 * de metros del marco. En cada quiebre las dos mitades comparten la junta (inglete), así que la losa no levanta pared
 * por dentro.
 */
export function lechoDeVia(marco, via, ancho = ANCHO_LECHO_M) {
  if (via.length < 2) throw new Error(`lechoDeVia: una vía necesita al menos dos puntos (vino ${via.length})`)
  const medio = ancho / 2 / METRO // en píxeles
  const normal = ([x0, y0], [x1, y1]) => {
    const n = Math.hypot(x1 - x0, y1 - y0)
    return [-(y1 - y0) / n, (x1 - x0) / n]
  }
  const normales = via.slice(1).map((p, i) => normal(via[i], p))
  // en cada vértice, el desplazamiento a cada lado: la normal del tramo en las puntas y la bisectriz en los quiebres
  const juntas = via.map((p, i) => {
    const [na, nb] = [normales[Math.max(0, i - 1)], normales[Math.min(normales.length - 1, i)]]
    const [bx, by] = [na[0] + nb[0], na[1] + nb[1]]
    const coseno = Math.hypot(bx, by) / 2 // el coseno de la mitad del giro
    const escala = medio / Math.max(coseno, 1 / INGLETE_MAXIMO)
    const [ux, uy] = [bx / (2 * coseno || 1), by / (2 * coseno || 1)]
    return [[p[0] + ux * escala, p[1] + uy * escala], [p[0] - ux * escala, p[1] - uy * escala]]
  })
  return juntas.slice(1).flatMap(([i1, d1], k) => {
    const [i0, d0] = juntas[k]
    // Cortar a lo largo antes de triangular evita subdividir una y otra vez la diagonal de una tira
    // angosta. En curvas, triangularEnMarco sigue acotando las diagonales que alargue el inglete.
    const p = via[k]
    const paso = Math.sqrt(LADO_MAXIMO_M ** 2 - ancho ** 2)
    const largo = Math.hypot(via[k + 1][0] - p[0], via[k + 1][1] - p[1]) * METRO
    const n = paso > 0 ? Math.ceil(largo / paso) : 1
    const interpolar = (a, b, j) => j === n ? b : a.map((x, i) => x + (b[i] - x) * j / n)
    const tramos = []
    let izq = i0, der = d0
    for (let j = 1; j <= n; j++) {
      const izqFin = interpolar(i0, i1, j)
      const derFin = interpolar(d0, d1, j)
      tramos.push(...triangularEnMarco(marco, [[...izq, ...izqFin, ...derFin, ...der]]))
      izq = izqFin
      der = derFin
    }
    return tramos
  })
}

/** La parte de suelo de una etapa: las vías que dibuja el plano de ese año, con su vida. */
const etapa = (marco, vias, nace, muere, huellas = []) => ({
  tipo: 'suelo', nace, muere, alto: ALTO_SUELO_M, color: PIEDRA,
  triangulos: vias.flatMap((via) => lechoDeVia(marco, via)).concat(huellas.flatMap(p => triangularEnMarco(marco, p))),
})

const comun = { planta: [], transitable: true } // no retira manzanas ni reserva nada: es suelo, y se camina

export const MARCO_LA_GUAIRA = Object.freeze({ x: 7000, y: 6300, eje: Object.freeze([1, 0]) })
export const patioLaGuaira = Object.freeze({
  // Nace en 1889: la línea abre en 1883 y el plano de Mestre la dibuja. No muere: cierra en 1951 o 1952.
  id: 'patio-la-guaira', nombre: 'Patio del Ferrocarril La Guaira–Caracas', ...MARCO_LA_GUAIRA, nace: 3, muere: 0, ...comun,
  partes: [
    etapa(MARCO_LA_GUAIRA, VIAS['la-guaira']['1889'], 3, 4),
    etapa(MARCO_LA_GUAIRA, VIAS['la-guaira']['1911'], 4, 5),
    etapa(MARCO_LA_GUAIRA, VIAS['la-guaira']['1936'], 5, 0),
  ],
  fuente: `${P89} («Ferrocarril La Guaira a Caracas» y «Estación»: la vía en trazo ajedrezado que baja del norte y la que entra entre los dos galpones); ${P11} («Estación Caracas»: la vía entre los dos galpones rojos y la que pasa al oeste del galpón de poniente); ${P36} («Estación del F.C. de La Guaira»: el haz de vías entre los galpones, las dos que siguen al sur por la plaza Santa Inés y las dos del este); ${P46} (vías dibujadas en el mismo patio); ${MORRISON_LG} (vía de 914 mm, cierre tras las tormentas de 1951); ${CILENTO} (la estación Caracas en Santa Inés, Caño Amarillo, p. 12); ${FAC} (cierre en 1952)`,
  verificar: [
    LECTURA,
    ANCHO,
    'Las dos vías que en 1936 siguen al sur por la plaza Santa Inés serían las del Gran Ferrocarril hacia el túnel de El Calvario: es inferencia de Cilento, que lo hace salir de la estación Caracas en Caño Amarillo; el plano no las rotula. Se dibujan solo hasta el borde del patio: al sur el plano no dibuja más vía (el túnel). La vía de Catia, hacia La Guaira, sigue fuera del patio en src/hitos/datos/ferrocarriles-lineas.js.',
    'La estación misma (el edificio de cabecera hacia la plaza que dibujan los planos de 1889, 1911 y 1936) es otro hito, `estacion-la-guaira` (src/hitos/datos/estaciones.js, #563). Los galpones son casas genéricas del generador.',
    'En 1936 y 1946 parte del haz va sobre suelo de manzana: la lectura del plano tomó el haz de vías por manzana junto al galpón del este (docs/ferrocarriles-georreferencia.json, «medicion»). Arreglarlo es del generador de manzanas.',
  ],
})

export const MARCO_CENTRAL = Object.freeze({ x: 13500, y: 7690, eje: Object.freeze([1, 0]) })
export const patioCentral = Object.freeze({
  // Nace en 1889: la línea abre en 1886 desde la estación Santa Rosa. No muere en el mapa: circula hasta 1953 según la
  // FAC y Cilento (en 1947 según otra entrada de la FAC) y levanta los rieles en 1953, así que en 1946 seguía tendida.
  id: 'patio-central', nombre: 'Patio del Ferrocarril Central', ...MARCO_CENTRAL, nace: 3, muere: 0, ...comun,
  partes: [
    etapa(MARCO_CENTRAL, VIAS.central['1889'], 3, 4),
    etapa(MARCO_CENTRAL, VIAS.central['1936'], 5, 0),
  ],
  fuente: `${P89} («Estación» y «Ferrocarril Central»: la vía en trazo ajedrezado que sale al este del edificio de la estación); ${P11} («Estación del F.C.»: los dos edificios rojos, sin vía dibujada); ${P36} («Estación del F.C. Central»: el abanico de cuatro vías que se junta en una hacia el este); ${P46} (trazos de vía en la estación); ${MORRISON_TR} (abre en septiembre de 1886 entre la estación Santa Rosa y Petare; levanta los rieles en 1953); ${CILENTO} (primer tramo, 4-9-1886, p. 14); ${FAC} (deja de funcionar en 1947); ${FAC_SANTA_ROSA} (circula hasta 1953 entre la estación Santa Rosa y Ocumare del Tuy); ${CILENTO_21} (deja de operar en 1953, p. 50 de la revista); ${STILES} (todavía cuenta la línea estatal Caracas–Ocumare del Tuy, con vía de 1,067 m)`,
  verificar: [
    LECTURA,
    ANCHO,
    'El plano de 1911 dibuja los edificios de la estación y no la vía: en 1911 no se dibuja ninguna, aunque la línea funcionaba (servía tranvías eléctricos hasta Petare desde 1907). El mapa no la inventa.',
    'En el calce de 1889 la vía cae unos 68 m al norte de la de 1936 (mediana, docs/ferrocarriles-georreferencia.json): no se sabe si es el sitio o el calce, que tiene pocas anclas en ese borde de la hoja. Se dibuja donde la pone el calce, con las manzanas de 1889.',
    'Que en 1946 siguiera la vía de 1936 sale de las fuentes escritas y de los trazos del plano de 1946, que no deja leerlas a 4 m por píxel. Cuándo deja de funcionar está sin resolver: la FAC (2018) y Cilento (2021) lo hacen circular hasta 1953, otra entrada de la FAC (2020) dice que deja de funcionar en 1947, Stiles todavía cuenta la línea en enero de 1949 y Morrison levanta los rieles en 1953. En 1946 el tren del Central corre como reconstrucción probable (src/trenes/servicio.js): ninguna fuente de ese año atestigua el servicio. El edificio de la estación es otro hito: `estacion-central-1889` en 1889 y `estacion-central` desde 1911 (src/hitos/datos/estaciones.js, #564).',
  ],
})

export const MARCO_PALO_GRANDE = Object.freeze({ x: 4800, y: 8700, eje: Object.freeze([1, 0]) })
// Contornos de las tres manchas rectangulares de Razetti, sin adjudicarles función ni altura.
// docs/ferrocarriles-georreferencia.json → paloGrande1891.planos.1911. El trazo usa el ancho del lecho.
function huella(x, y, largo, ancho, grados) {
  const r = grados * Math.PI / 180
  const marco = { x, y, eje: [Math.cos(r), Math.sin(r)] }
  const borde = 2 * ANCHO_LECHO_M
  return [rectanguloPx(marco, largo, ancho).flat(), rectanguloPx(marco, largo - borde, ancho - borde).flat()]
}
export const huellas1911 = [
  huella(4652, 8542, 27.5, 17.6, -6.7),
  huella(4553, 8676, 64.5, 14.1, -29.7),
  huella(4734, 8680, 84, 20, -11),
]

// DCN, 1936. Radio gráfico del círculo entre las vías, no el diámetro mecánico de la placa.
const aro = radio => Array.from({ length: 24 }, (_, i) => {
  const r = i * Math.PI / 12
  return [4846 + radio * Math.cos(r), 8666 + radio * Math.sin(r)]
}).flat()
export const placa1936 = [aro(11), aro(11 - ANCHO_LECHO_M / METRO)]

export const patioPaloGrande = Object.freeze({
  // Nace en 1911: el primer tramo del Gran Ferrocarril abre en 1890, y el plano de 1889 no llega a Palo Grande. No
  // muere: corre a Valencia hasta 1966.
  id: 'patio-palo-grande', nombre: 'Patio de la estación Palo Grande', ...MARCO_PALO_GRANDE, nace: 4, muere: 0, ...comun,
  partes: [
    etapa(MARCO_PALO_GRANDE, VIAS['palo-grande']['1911'], 4, 5, huellas1911),
    etapa(MARCO_PALO_GRANDE, VIAS['palo-grande']['1936'], 5, 0, [placa1936]),
  ],
  fuente: `${P11} («G.F.V.» y «Estación Palo Grande»: una vía en trazo ajedrezado de oeste a este junto a los edificios rojos); ${P36} («Estación Palo Grande»: el patio con su haz de vías, la placa giratoria y la vía que sube al norte); ${P46} («Est. Palo Grande»: el mismo patio); ${MORRISON_TR} (primer tramo en 1890; trenes a Valencia hasta 1966); ${CILENTO} (de Caño Amarillo por el túnel de El Calvario a Palo Grande y Antímano, p. 15)`,
  verificar: [
    LECTURA,
    ANCHO,
    'El plano de 1911 dibuja una sola vía y el de 1936 un patio con su haz de vías: entre los dos no hay plano calzado que diga cuándo se amplió. La vía de 1911 cae, en su calce, entre la que sube al norte y el haz de 1936.',
    'En 1911 la vía pasaba por casas genéricas al norte del patio: no salían de las letras de «G.F.V.» y «PALO GRANDE» sino de los galpones de 1936 que la regla ESTACIONES de tools/geo/estilos.py hacía nacer en 1911, donde el plano de Razetti no los dibuja. Desde #273 nacen en 1936; se van del sitio cuando se regeneren los datos (docs/ferrocarriles-georreferencia.json, «galpones»).',
    'En 1911 se trazan tres huellas sin función comprobada. Desde 1936 se marca el círculo de la placa giratoria. No se infieren alzados de la estación ni mecanismos de la placa. Desde cuándo Palo Grande es la estación de Caracas del Gran Ferrocarril, no se pudo documentar.',
  ],
})

export const ferrocarriles = Object.freeze([patioLaGuaira, patioCentral, patioPaloGrande])
