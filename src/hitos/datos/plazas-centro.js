/**
 * Tres plazas que los planos de 1889 y 1911 nombran y el mapa no tenía como suelo propio: la de Capuchinos, frente a
 * San Juan (#389), la Plaza Washington, entre Santa Teresa y el Teatro Nacional (#390), y la Plaza Falcón, junto a
 * Las Mercedes (#391). Son la terraza que ya usan las plazas del mapa (parte `terraza`, piso `jardin` o `tierra`),
 * como las del Panteón, La Pastora y La Candelaria (src/hitos/datos/plazas-historicas.js).
 *
 * Cada cuadro es un rectángulo leído a ojo sobre el escaneo ampliado del plano DCN de 1936 (el escaneo base),
 * contra el borde que ese plano le dibuja a la plaza, no contra el verde (Las Mercedes no tiene verde):
 * - Capuchinos es un trapecio de punta al norte; la terraza no puede ser más que un rectángulo, y el cuadro es el
 *   mayor que cabe en él con un lado sobre su borde sur: deja fuera la punta norte y la cuña del este, el 40 % de la
 *   plaza, que siguen como calle.
 * - Washington es el hueco entre el muro sur de Santa Teresa, el frente norte del Teatro Nacional, la manzana del
 *   oeste y el frente de la manzana sobre la calle del este.
 * - Falcón es una L: el cuadro es el brazo largo, del costado este de Las Mercedes a la esquina de la manzana del
 *   este y del borde de la manzana del norte a la calle del sur; el brazo corto, junto a la iglesia, queda fuera.
 * Las lecturas de cada plano, con sus píxeles, están en docs/plazas-centro-georreferencia.json; lo que no tiene
 * fuente queda en `verificar`.
 *
 * Las estatuas no se levantan: ninguna fuente consultada publica la altura de la de Zamora (1881), la de Washington
 * (1883) ni la de Falcón (1881), ni se halló vista de época con licencia comprobable.
 */
import { rectanguloPx } from './marco.js'

const P43 = 'plano de Jesurún de 1843 (fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler)'
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), leyenda «Plazas Alamedas (pintadas con color verde)»'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti), leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS», con la columna «MONUMENTOS»'
const P36 = 'plano DCN de 1936 (el escaneo base)'
const P46 = 'plano DCN de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn)'
const LANDAETA_PILAS = 'Manuel Landaeta Rosales, Estatuas y pilas antiguas de Caracas (1907), dominio público: https://archive.org/details/estatuasypilasan00land'
const LANDAETA_DECRETO = 'Manuel Landaeta Rosales, La iglesia y plaza de la Candelaria de Caracas (1908), dominio público: https://archive.org/details/laiglesiayplazad00land'
const WIKI_WASHINGTON = 'https://es.wikipedia.org/wiki/Plaza_Washington_(Caracas)'
const FAC_104 = 'https://fundaayc.com/2023/08/06/sabia-usted-104/'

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
 * La Plaza de Capuchinos: el trapecio de 1936 tiene el borde sur de (6852, 8293) a (7008, 8303), el oeste de
 * (6852, 8293) a (6850, 8240) y la punta norte en (6937, 8198). El cuadro sale de su esquina suroeste por el borde
 * sur (eje [0,998; 0,064]): 57,75 m hasta el borde del este y 26,4 m hasta la esquina noroeste.
 */
export const MARCO_CAPUCHINOS = Object.freeze({ x: 6911.3, y: 8270.3, eje: Object.freeze([0.998, 0.064]) })
export const CUADRO_CAPUCHINOS = Object.freeze({ ancho: 57.75, fondo: 26.4 })

export const plazaCapuchinos = plaza({
  // Nace en 1843: el plano de Jesurún deja el triángulo abierto con un círculo (la pila del León, Landaeta) y su
  // texto al pie la cuenta entre las plazas («la de San Juan»). Tierra en 1843; jardín desde 1889: la baranda es de
  // 1875, y los planos de 1936 y 1946 le dibujan canteros (el verde de 1889 y 1911 es el color de todas las plazas).
  id: 'plaza-capuchinos', nombre: 'Plaza de Capuchinos', marco: MARCO_CAPUCHINOS, cuadro: CUADRO_CAPUCHINOS, nace: 2,
  partes: [{ nace: 2, muere: 3, piso: 'tierra' }, { nace: 3, piso: 'jardin' }],
  fuente: `${P43} (el triángulo abierto frente al solar de San Juan, con un círculo, y en el texto al pie «la de San Juan, mas grande que las anteriores pero de una forma irregular i sin empedrado»: specs/auditoria-1843/leyenda.json); ${P89} («H ” 27 de Abril», con la H sobre un triángulo verde al norte del templo V); ${P11} («R ” Abril — S 8.», y en monumentos «” de Zamora»; la R sobre un triángulo verde); ${P36} («Plaza de Capuchinos»: un trapecio ajardinado con redondel central); ${P46} («PLAZA DE CAPUCHINOS»); ${LANDAETA_PILAS} («Esta plaza se llamó primero del León, por haber donde hoy está la Estatua del General Zamora, una pila de piedra en forma de columna, con un León grabado en ella: después se llamó de Capuchinos por el Hospicio de ellos que quedaba allí : desde 1834 se le dió el nombre de San Juan, por el templo ; y finalmente de Abril, desde 1875 que se embarandó la plaza»); ${LANDAETA_DECRETO} (decreto del 14-10-1880: estatua «al General Ezequiel Zamora en la plaza de Abril», inaugurada «el 28 de octubre de 1881»)`,
  verificar: [
    'El cuadro es el mayor rectángulo con un lado sobre el borde sur que cabe en el trapecio de 1936 (1.525 m² de unos 2.545): la punta norte y la cuña del este quedan fuera, como calle. Lectura a ojo del borde sobre el escaneo ampliado, no mensura; se usa en todas las épocas. El triángulo de 1889 es mayor y llega más al este (lecturas en docs/plazas-centro-georreferencia.json).',
    'En 1772 no se dibuja: el plano deja abierto un espacio más grande y sin forma de plaza, y el primer nombre («del León») es de 1776 según la Fundación Arquitectura y Ciudad.',
    'La pila del León, la fuente del fauno (1858), la baranda (1875), la estatua de Zamora (1881), la torre y la estatua de Bello (1929–1930) no se dibujan: ninguna fuente da sus medidas.',
  ],
})

/**
 * La Plaza Washington: el hueco de 1936 entre Santa Teresa y el Teatro Nacional, en el damero del teatro
 * (eje [0,9764; 0,2161]): del borde de la manzana del oeste al frente sobre la calle del este (44 m) y del muro sur
 * de la iglesia al frente norte del teatro (60,5 m).
 */
export const MARCO_WASHINGTON = Object.freeze({ x: 8808.3, y: 7881.3, eje: Object.freeze([0.9764, 0.2161]) })
export const CUADRO_WASHINGTON = Object.freeze({ ancho: 44, fondo: 60.5 })

export const plazaWashington = plaza({
  // Nace en 1889: la estatua de Washington es de 1883 y el espacio se llama Plaza Washington desde 1888 (Wikipedia);
  // el plano de Mestre la dibuja (plaza G). Sigue en los planos de 1911, 1936 y 1946.
  id: 'plaza-washington', nombre: 'Plaza Washington', marco: MARCO_WASHINGTON, cuadro: CUADRO_WASHINGTON, nace: 3,
  partes: [{ nace: 3, piso: 'jardin' }],
  fuente: `${P89} («G ” Washington»: un cuadro verde de caminos en cruz y en X, con la G, al sur de Santa Teresa); ${P11} («O ” Washington — Av. S.», y en monumentos «” de Washington»; un cuadro verde con el monumento en rojo entre Santa Teresa y el Teatro Nacional); ${P36} («Plaza Henry Clay»: canteros verdes entre Santa Teresa y el Teatro Nacional); ${P46} (el mismo verde, con su contorno a trazos y sin rótulo); Wikipedia, «Plaza Washington (Caracas)» (la estatua «fue originalmente erigida en espacios cercanos a la Basílica de Santa Teresa, en 1883, los cuales pasan a denominarse oficialmente como Plaza Washington a partir de 1888»; «Fue trasladada a su actual ubicación en El Paraíso el 19 de abril de 1921»): ${WIKI_WASHINGTON}; Fundación Arquitectura y Ciudad, «Sabía usted… 104» («proveniente de su primer emplazamiento desde 1883 en el centro de Caracas entre la Basílica de Santa Teresa y el Teatro Nacional»): ${FAC_104}`,
  verificar: [
    'El cuadro es el hueco de 1936 entre la iglesia, el teatro, la manzana del oeste y la calle del este, leído a ojo sobre el escaneo ampliado, no mensura; se usa en todas las épocas. En 1889 la plaza llegaba al sur hasta la calle de Cipreses, donde en 1905 se levantó el Teatro Nacional: esa franja no se dibuja.',
    'La estatua de Washington (1883–1921) no se dibuja: ninguna fuente da su altura ni la del pedestal. El nombre «Henry Clay» de 1936 sale solo del rótulo del plano: no se halló cuándo ni por qué se dio.',
  ],
})

/**
 * La Plaza Falcón: el brazo largo de la L blanca que el plano de 1936 dibuja al este de Las Mercedes, en el damero de
 * la iglesia (eje [0,982; 0,188]): de 12,5 a 94 m del pie de la fachada hacia el este (81,5 m) y 16,5 m a cada lado
 * de su línea (33 m), del borde de la manzana del norte a la calle del sur.
 */
export const MARCO_FALCON = Object.freeze({ x: 9166.6, y: 5907.0, eje: Object.freeze([0.982, 0.188]) })
export const CUADRO_FALCON = Object.freeze({ ancho: 81.5, fondo: 33 })

export const plazaFalcon = plaza({
  // Nace en 1889: la estatua de Falcón se decretó en 1880 para «la plaza de las Mercedes ó Falcón» y se inauguró en
  // 1881; el plano de Mestre la dibuja (plaza M). Sigue en los planos de 1911, 1936 y 1946. El plano de 1843 pone
  // ahí una manzana rayada.
  id: 'plaza-falcon', nombre: 'Plaza Falcón', marco: MARCO_FALCON, cuadro: CUADRO_FALCON, nace: 3,
  partes: [{ nace: 3, muere: 6, piso: 'tierra' }, { nace: 6, piso: 'jardin' }],
  fuente: `${P89} («M ” Falcón»: un cuadro verde con la M al este del templo IX); ${P11} («P ” Falcón — O. 5.», y en monumentos «” de Falcón»; la P y el monumento en rojo en la franja de plaza al este y al sur de la iglesia (10)); ${P36} (una L en blanco, sin verde ni rótulo, al este de la «Iglesia Las Mercedes», con un cuadrito negro de monumento); ${P46} (la misma L con su contorno a trazos, canteros verdes y un círculo); ${LANDAETA_DECRETO} (decreto del 14-10-1880: estatua «al Mariscal Juan C. Falcón, en la plaza de las Mercedes ó Falcón», inaugurada «el 28 de octubre de 1881»)`,
  verificar: [
    'El cuadro es el brazo largo de la L de 1936, leído a ojo sobre el escaneo ampliado, no mensura; se usa en todas las épocas. El brazo corto, de unos 37 × 22 m junto al costado este de la iglesia, queda fuera: la terraza es un solo rectángulo. El verde de 1889 cubre los dos brazos (lecturas en docs/plazas-centro-georreferencia.json).',
    'El piso es de tierra hasta 1936, que la deja en blanco, sin canteros, y jardín en 1946, que sí los dibuja. El verde de 1889 es el color con que Mestre pinta todas las plazas y no prueba un jardín; el plano de 1911 tampoco lo distingue.',
    'La estatua de Falcón (1881) no se dibuja: ninguna fuente da su altura; no se sabe si es el monumento que dibujan los planos de 1936 y 1946.',
  ],
})

export const plazasCentro = Object.freeze([plazaCapuchinos, plazaWashington, plazaFalcon])
