/**
 * Los parques de #265 y las plazas del Monumento a Carabobo de El Paraíso (#266), como suelo leído de los planos.
 *
 * Parque Carabobo: la plaza de Guzmán Blanco de 1881, reformada en 1911, 1924 y 1934, al este del casco. No es un
 * edificio: es un suelo propio, y desde #265 es el trazado de cada plano, no el piso genérico de las plazas: los
 * canteros (césped) y los caminos (tierra) de Mestre en 1889, de Razetti en 1911 y del DCN en 1936 y 1946, leídos por
 * color con tools/geo/parques_trazado.py (src/hitos/datos/parques-trazado.js). Cada plano se lleva al cuadro de los
 * canteros de 1936 (mismo centro, eje y lados): el sitio no cambió y lo que difiere de un plano a otro es error de
 * dibujo y de calce (docs/parques-georreferencia.json, clave «generado»). La fuente de Narváez de 1934 y los bustos no
 * se levantan: ninguna fuente da sus medidas.
 *
 * Los Caobos: los caminos de doble línea que dibuja el plano de 1936, leídos por su forma, sin la avenida que lo
 * cruza ni lo que queda al este del cruce del triángulo. Los árboles ya están en el mapa (datos/arboles.bin).
 *
 * Plazas Petión y Camilo Torres: los dos jardines gemelos que el plano de 1936 dibuja a los lados de la redoma de la
 * avenida, al sur del hipódromo, y el pedestal del Monumento a Carabobo («La India») en el centro. La leyenda de
 * Razetti pone en 1911 el «Monumento Carabobo» en la avenida de La Vega, entre las plazas Camilo Torres (E) y Petión
 * (F), y la de 1919 en la avenida Carabobo, con las mismas plazas: los tres planos lo ponen en el mismo sitio.
 */
import { rectanguloPx } from './marco.js'
import { TRAZADOS } from './parques-trazado.js'
import { ALTO_CANTERO_M, CESPED, MAT_JARDIN, PIEDRA, TIERRA, sueloDeCapa } from './trazado-suelo.js'

/** El centro de los canteros en el plano de 1936 y el eje de su lado largo, de oeste a este (10,8° al sur del este). */
export const MARCO_CARABOBO = Object.freeze({ x: 11086.4, y: 7809, eje: Object.freeze([0.9821, 0.1882]) })
/** Los canteros del plano de 1936 (rectángulo mínimo del verde) y la vuelta del borde que los rodea. */
export const CANTEROS_M = Object.freeze({ ancho: 107, fondo: 100.6 })
export const BORDE_M = 4 // la acera perimetral del plano, de 3 a 5 m según el lado
/** El cuadro del parque, en metros (ancho a lo largo del eje, de oeste a este): los trazados se recortan con él. */
export const CUADRO_M = Object.freeze({ ancho: CANTEROS_M.ancho + 2 * BORDE_M, fondo: CANTEROS_M.fondo + 2 * BORDE_M })

const cuadro = [rectanguloPx(MARCO_CARABOBO, CUADRO_M.ancho, CUADRO_M.fondo)]

const IAM = 'IAM Venezuela, «Fuente Parque Carabobo» (25-11-2015): https://iamvenezuela.org/2015/11/fuente-parque-carabobo/'
const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P19 = 'plano de Razetti de 1919 (https://umedia.lib.umn.edu/item/p16022coll205:239)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (https://archive.org/details/WCWdb_18051)'
const FAC_CAOBOS = 'Fundación Arquitectura y Ciudad, «1925• Parque Sucre (hoy Los Caobos)» (17-9-2013): https://fundaayc.com/2013/09/17/1925-parque-sucre-hoy-los-caobos/'
const FAC_PARAISO = 'Fundación Arquitectura y Ciudad, «¿Sabía usted… 104?» (6-8-2023): https://fundaayc.com/2023/08/06/sabia-usted-104/'

/** Los canteros de un plano, con la vida de esa etapa: césped un poco más alto que la losa de tierra de los caminos. */
const canteros = (marco, capa, nace, muere) => sueloDeCapa(marco, capa, { nace, muere, alto: ALTO_CANTERO_M, color: CESPED, mat: MAT_JARDIN })

export const parqueCarabobo = Object.freeze({
  // Nace en 1889: inaugurada en 1881 como Plaza Carabobo (IAM Venezuela); el plano de Mestre de 1889 la dibuja con
  // sus caminos (plaza E «de Carabobo»). No muere: los planos de 1911, 1936 y 1946 la traen en el mismo cuadro.
  id: 'parque-carabobo', nombre: 'Parque Carabobo', ...MARCO_CARABOBO, nace: 3, muere: 0,
  planta: cuadro,
  // la plaza se camina: en el modo a pie no choca su planta (T33j.7a)
  transitable: true,
  // lo que el hito reserva: el cuadro mismo. Los árboles no se quitan: es un parque.
  suprime: cuadro,
  // Solo el suelo: el cuadro entero de tierra (los caminos son lo que no es cantero) y encima los canteros de cada
  // plano; los de 1936 siguen en 1946 (el plano de 1946 lo dibuja en verde, sin detalle).
  partes: [
    sueloDeCapa(MARCO_CARABOBO, cuadro.map((poligono) => [poligono.flat()]), { color: TIERRA }),
    canteros(MARCO_CARABOBO, TRAZADOS.CARABOBO_1889.canteros, 3, 4),
    canteros(MARCO_CARABOBO, TRAZADOS.CARABOBO_1911.canteros, 4, 5),
    canteros(MARCO_CARABOBO, TRAZADOS.CARABOBO_1936.canteros, 5, 0),
  ],
  fuente: `${IAM} (inaugurada por Guzmán Blanco en 1881 como Plaza Carabobo; remodelada en 1911, 1924 y 1934; en 1934 Carlos Raúl Villanueva añadió caminos intermedios, bustos, 32 bancos y 24 luminarias, y la fuente se encargó a Francisco Narváez); ${P89} (plaza E «de Carabobo»: ocho canteros y ocho caminos radiales desde un redondel central); ${P11} (plaza Z: diagonales, cruz y un redondel central, y cuatro recuadros rojos en los canteros; en la leyenda, «Z ” Carabobo (Parque) E 4.», con «Bustos Cedeño, Plaza, Ferriar y Negro 1» en la columna de monumentos); ${P19} («(23) Plaza Carabobo (Parque) E. 4. Bustos Cedeño, Plaza, Ferriar y Negro I.»); ${P36} (rótulo «Parque Carabobo»: doce canteros entre diagonales, cruz, caminos intermedios y redondel central; canteros de 107 × 100,6 m); ${P46} (el mismo cuadro, en verde)`,
  verificar: [
    'Cada etapa es el verde de su plano (canteros) y el resto del cuadro (caminos), leído por color y llevado al cuadro de los canteros de 1936: el de 1889 se achica un 10 % a lo largo del eje y el de 1911 se agranda un 17 % y un 5 %, porque esos planos dibujan la plaza más ancha o más chica que el de 1936 en el mismo sitio. Es el reparto interior de cada plano, no una mensura.',
    'La fuente de Francisco Narváez (1934) no se dibuja: no hay imagen con licencia establecida ni medidas publicadas; en 1936 y 1946 el redondel central queda de tierra. Tampoco los bancos ni las luminarias, ni lo que hubiera en el centro antes (IAM Venezuela no lo dice).',
    'Los cuatro recuadros rojos que el plano de 1911 dibuja en los canteros quedan como cantero. La leyenda de ese plano pone en la plaza Z los «Bustos Cedeño, Plaza, Ferriar y Negro 1», que son cuatro, y el rojo es el color de sus monumentos y edificios públicos: serían los bustos, pero no se levantan, porque ninguna fuente da sus medidas. Eso contradice a IAM Venezuela, que pone los bustos en la reforma de 1934.',
    'Landaeta Rosales (1908) dice que la plaza de la Candelaria se llamó Carabobo desde 1877 y tuvo la estatua de José Gregorio Monagas desde 1881: se cotejó (#388) y habla de la plaza de la iglesia («esta plaza de Carabobo ó de Candelaria»), no de este parque, así que no se usa aquí.',
    'El suelo sigue el terreno de hoy, que baja unos 4 m hacia el sureste: ninguna fuente dice si la plaza tenía desnivel, escalinatas o verja.',
    'La reforma de 1924 no deja rastro en los planos del catálogo (no hay plano calzado entre 1911 y 1936): el mapa pasa del trazado de 1911 al de 1936 sin etapa intermedia. El plano de 1946 se ve a 4 m por píxel: sigue el trazado de 1936.',
  ],
})

/** El ancla de la marca de Los Caobos, sobre el rótulo del plano de 1936. */
export const MARCO_CAOBOS = Object.freeze({ x: 13400, y: 8450, eje: Object.freeze([1, 0]) })

export const losCaobos = Object.freeze({
  // Nace en 1936: el parque es de 1925 (FAC) y el plano de 1936 es el primero que lo dibuja; el de 1946 trae los
  // mismos caminos a 4 m por píxel.
  id: 'los-caobos', nombre: 'Parque Los Caobos', ...MARCO_CAOBOS, nace: 5, muere: 0,
  // planta vacía: no retira manzanas ni reserva nada (los caminos ya vienen sin el pabellón); se camina
  planta: [], transitable: true,
  partes: [sueloDeCapa(MARCO_CAOBOS, TRAZADOS.CAOBOS_1936.caminos, { color: TIERRA })],
  fuente: `${P36} («Parque Los Caobos»: caminos de doble línea entre árboles sueltos, una glorieta y un pabellón; al este, «Ave. de Los Caobos»); ${P46} («Parque Los Caobos», «Avenida Los Caobos»: los mismos caminos); ${FAC_CAOBOS} (la compra de 1925 para el Parque Sucre; la avenida Mosquera de 1937)`,
  verificar: [
    'Los caminos se leen por su forma: lo libre entre las líneas rectas del plano que es angosto como un camino (menos de 11 m), unido por los cruces. Algunos tramos de línea rota o tapada por las letras del rótulo pueden faltar o cortarse.',
    'Solo la parte del parque que va de Bellas Artes al cruce del triángulo: al este, el plano dibuja la avenida de doble calzada con su camellón y unos caminos que sus líneas rotas no dejan leer. La avenida que cruza el parque de oeste a este (la de Los Caobos del plano de 1946) no se dibuja: es calle, no camino.',
    'A los caminos se les quitan las manzanas de 1936 y 1946 (specs/13, R13): un trozo que entraba en el edificio rayado del noroeste y otro junto al de la calle del norte. Una de esas manzanas es la «a» del rótulo «Caobos», leída como manzana por la segmentación del plano: su casa queda en medio del camino, como ya estaba antes de este trazado.',
    'El plano dibuja con la misma doble línea los caminos y las vías: no se distingue cuál es la que FAC dice que en 1937 se llamó avenida Mosquera.',
    'Ni la glorieta, ni el pabellón del sur, ni parterres: el plano no dibuja parterres, y de la glorieta y el pabellón no hay fuente que dé sus medidas o su uso.',
  ],
})

/** El centro del pedestal del Monumento a Carabobo en el plano de 1936; el marco de las dos plazas. */
export const MARCO_INDIA = Object.freeze({ x: 5384.8, y: 10571.2, eje: Object.freeze([1, 0]) })
const parejas = (plano) => Array.from({ length: plano.length / 2 }, (_, i) => [plano[2 * i], plano[2 * i + 1]])
const PEDESTAL = TRAZADOS.INDIA_1936.pedestal.map(([contorno]) => parejas(contorno))
const PLAZAS = TRAZADOS.INDIA_1936.plazas.map(([contorno]) => parejas(contorno))

export const plazasIndia = Object.freeze({
  // Nace en 1911: el plano de Razetti de 1911 ya pone el «Monumento Carabobo» en este sitio (la redoma con un
  // círculo rojo entre las plazas E y F), y la Fundación Arquitectura y Ciudad da su develación el 21-8-1911. Las
  // plazas, como jardines, desde 1936: el plano de 1911 las dibuja como dos cuadros sin trazado. No muere: el
  // monumento se fue a la redoma actual en 1966 (FAC).
  id: 'plazas-india', nombre: 'Monumento a Carabobo y plazas Petión y Camilo Torres', ...MARCO_INDIA, nace: 4, muere: 0,
  planta: PEDESTAL,
  plantaPorEpoca: [{ nace: 5, poligonos: PLAZAS }],
  transitable: true,
  suprime: PEDESTAL,
  suprimePorEpoca: PLAZAS.map((poligono) => ({ nace: 5, poligono })),
  partes: [
    sueloDeCapa(MARCO_INDIA, TRAZADOS.INDIA_1936.pedestal, { nace: 4, color: PIEDRA }),
    // los caminos son lo que no es jardín: la plaza entera de tierra y los jardines encima, un poco más altos
    sueloDeCapa(MARCO_INDIA, TRAZADOS.INDIA_1936.plazas, { nace: 5, color: TIERRA }),
    sueloDeCapa(MARCO_INDIA, TRAZADOS.INDIA_1936.jardines, { nace: 5, alto: ALTO_CANTERO_M, color: CESPED, mat: MAT_JARDIN }),
  ],
  fuente: `${P11} (leyenda: «D Avenida de La Vega», con «Monumento Carabobo» en la columna de monumentos; «E Plaza Camilo Torres (Av. La Vega)» y «F ” Petión ”»; en el mapa, la redoma de la avenida con un círculo rojo, la D al suroeste, la F al noroeste y la E al sureste); ${P19} (leyenda: «(3) Avenida Carabobo. Plaza Camilo Torres. Plaza Petión.», con «Monumento Carabobo»; en el mapa, el monumento con el (3) entre las dos plazas, en el cruce de la avenida Carabobo con la avenida de La Vega); ${P36} (las dos plazas ajardinadas y un cuadrado girado en el centro de la redoma); ${P46} (las mismas dos plazas); ${FAC_PARAISO} (La India, de Eloy Palacios, develada el 21-8-1911; trasladada en 1921 y, en 1966, a la redoma actual)`,
  verificar: [
    'El pedestal es el cuadrado girado que dibuja el plano de 1936 (8,8 m de punta a punta), a ras, como suelo de piedra: ninguna fuente da la altura del pedestal ni de la estatua, así que no se levantan. El plano de 1911 dibuja ahí un círculo rojo de unos 20 m, que en su calce cae 41 m al noreste; las plazas E y F salen corridas lo mismo, y la Plaza La República 46 m al noreste en ese calce, que no tiene anclas en el sector: se toma el sitio de 1936.',
    'Las plazas son los dos rectángulos que dibuja el plano de 1936, leídos a ojo, menos el claro redondo de 21 m de radio de la redoma; los jardines son el verde del plano. En 1911 no se dibujan: el plano de Razetti las pone como dos cuadros chicos, sin trazado, con un recuadro rojo en el centro de cada uno que no se identificó.',
    'FAC dice que La India se develó en 1911 en el cruce de la avenida de La Vega con la 19 de Diciembre y que en 1921 pasó «a un costado del Hipódromo», frente a dos plazas gemelas, dejando su lugar a la estatua de Washington. Los planos de 1911 y 1919 ya ponen el «Monumento Carabobo» entre las plazas Camilo Torres y Petión, junto al hipódromo, y en el de 1919 las avenidas de La Vega y 19 de Diciembre se cruzan a poco más de un kilómetro al suroeste, en La Vaquera: el mapa sigue a los planos y deja la discrepancia escrita.',
    'La estatua de Washington no se pone: el plano de 1919 todavía la lista en la Plaza Washington del centro, y ningún plano del catálogo dibuja dónde quedó después de 1921.',
  ],
})

export const parques = Object.freeze([parqueCarabobo])
/** Los hitos de trazado que entraron después: van al final de HITOS, para no correr la semilla de los demás. */
export const parquesTrazados = Object.freeze([losCaobos, plazasIndia])
