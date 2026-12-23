import { MAT } from '../lienzo.js'
/**
 * Las vías de ferrocarril fuera de los patios (#273), como suelo: las que dibuja el plano de 1936 entre los patios de
 * src/hitos/datos/ferrocarriles.js y el borde de lo que se leyó, y las que dibujan el plano de Mestre de 1889 y el de
 * Razetti de 1911. Con el mismo lecho que las vías de los patios (una
 * losa de piedra de 15 cm y 2,5 m de ancho que sigue el terreno): sin rieles, durmientes ni cambios.
 *
 * Cuatro tramos de tres líneas (src/hitos/datos/ferrocarriles-vias.js):
 * - «catia»: la de La Guaira, desde el norte del patio de Caño Amarillo por El Buen Consejo, el río Caroata y Catia,
 *   por las curvas de Blandín, respetando el corte de la hoja, con los signos de puente que el plano pone sobre ella;
 * - «calvario»: la del Gran Ferrocarril, desde donde el plano la empieza a dibujar al pie de El Calvario (la boca sur
 *   del túnel) por Potrerito y la calle Sucre hasta el patio de Palo Grande. Entre el sur del patio de Caño Amarillo y
 *   ese punto el plano no dibuja vía: es el túnel, y no se dibuja nada;
 * - «bella-vista»: del patio de Palo Grande al borde occidental por el Antiguo Matadero y La Quebradita;
 * - «sabana-grande»: la del Central, desde el este de su patio por Sabana Grande hasta el borde del dibujo.
 *
 * Viven desde 1936 y siguen en 1946, como las de los patios.
 *
 * En 1889, las cuatro «líneas férreas» que el texto del plano de Mestre hace partir de la ciudad, con el mismo trazo
 * ajedrezado de «Ferrocarril La Guaira a Caracas» (src/hitos/datos/ferrocarriles-vias-1889.js, que escribe
 * tools/geo/ferrocarriles_1889.py): la de La Guaira al noroeste; la del Gran Ferrocarril, del sur del patio de Caño
 * Amarillo al túnel de El Calvario y de su boca sur por El Guarataro hacia Antímano; la del Central al este, y la de El
 * Valle desde su estación junto al Puente de Hierro. Viven solo en 1889.
 *
 * En 1911, las que el plano de Razetti dibuja con el signo «Ferrocarriles» de su leyenda
 * (src/hitos/datos/ferrocarriles-vias-1911.js, que escribe tools/geo/ferrocarriles_1911.py): la de La Guaira, del norte
 * del patio de la Estación Caracas por debajo de Agua Salud hasta el rótulo «F. L. G. C.»; la del Gran Ferrocarril, del
 * sur de ese patio a una barra al pie de El Calvario, de otra barra al sur del cerro por Luzón y Pueblo Nuevo hasta el
 * patio de Palo Grande, y de Palo Grande al suroeste junto al rótulo «G. F. V.»; y la del Central, al este de su
 * estación. Viven solo en 1911.
 */
import { VIAS } from './ferrocarriles-vias.js'
import { VIAS_1889 } from './ferrocarriles-vias-1889.js'
import { VIAS_1911 } from './ferrocarriles-vias-1911.js'
import { lechoDeVia } from './ferrocarriles.js'
import { ALTO_SUELO_M, PIEDRA, triangularEnMarco } from './trazado-suelo.js'

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (https://archive.org/details/WCWdb_18051)'
const CILENTO = 'Alfredo Cilento Sarli, Infraestructura petrolera y comunicaciones, siglos XIX y XX (Academia Nacional de la Ingeniería y el Hábitat): https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf'
const MORRISON_LG = 'Allen Morrison, «El ferrocarril La Guaira–Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html'
const MORRISON_TR = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025; también trata los ferrocarriles Central y Gran Ferrocarril): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'

/** El marco: la Plaza Bolívar (el origen del mundo, src/coords.js), con el eje al este. */
export const MARCO_LINEAS = Object.freeze({ x: 8968.2, y: 6839, eje: Object.freeze([1, 0]) })

/** Una losa de piedra con el lecho de unas vías, con su vida. */
const losa = (vias, nace, muere) => ({
  tipo: 'suelo', nace, muere, alto: ALTO_SUELO_M, mat: MAT.BALASTO, color: PIEDRA,
  triangulos: vias.flatMap((via) => lechoDeVia(MARCO_LINEAS, via)),
})
/** Una línea de 1936: desde 1936 y sin muerte (sigue en 1946). */
const linea = (nombre) => losa(VIAS[nombre]['1936'], 5, 0)
/** Una línea de 1889: solo en la época de su plano (3; en 1911, 4, las de su plano). */
const linea1889 = (nombre) => losa(VIAS_1889[nombre], 3, 4)
/** Una línea de 1911: solo en la época de su plano (4; desde 1936, 5, las de su plano). */
const linea1911 = (nombre) => losa(VIAS_1911[nombre], 4, 5)

// Los dos trazos con extremos abiertos que enmarcan el cruce de la quebrada en el DCN.
// Se conserva la rasante de la vía. No hay cota del tablero ni luz publicadas.
export const bordesPuenteMatadero = [
  [3302, 9323, 3307, 9323, 3316, 9313, 3316, 9306, 3319, 9314, 3308, 9326],
  [3318, 9338, 3315, 9331, 3325, 9320, 3332, 9323, 3326, 9323, 3318, 9332],
]
const oeste = linea('bella-vista')
const viaConPuente = {
  ...oeste,
  triangulos: oeste.triangulos.concat(bordesPuenteMatadero.flatMap(b => triangularEnMarco(MARCO_LINEAS, [b]))),
}

/** El grosor del trazo del signo de puente en el plano de 1936 (2 px, 1 m): no es el ancho de un pretil. */
export const ANCHO_TRAZO_PUENTE_M = 1
// El signo de puente del DCN donde la vía del Central cruza una quebrada rotulada en Sabana Grande: dos trazos finos,
// uno a cada lado de la vía, con los extremos abiertos hacia afuera. Cada trazo va de punta a punta, en px del mosaico
// leídos a ojo con rejilla de 5 px (docs/ferrocarriles-georreferencia.json, «puentesCentral1936»). Se conserva la
// rasante de la vía: el plano no da luz, cota del tablero, material ni alzado.
export const puentesCentral = Object.freeze([
  { quebrada: 'Canoa', trazos: [
    [[14299, 7931], [14300, 7935], [14325, 7941], [14326, 7937]],
    [[14290, 7951], [14292, 7947], [14319, 7954], [14320, 7958]],
  ] },
  { quebrada: 'Maripérez', trazos: [
    [[15123, 8174], [15125, 8177], [15143, 8180], [15144, 8177]],
    [[15117, 8191], [15120, 8187], [15138, 8192], [15139, 8196]],
  ] },
])
// El mismo signo en la vía del Gran Ferrocarril entre El Calvario y Palo Grande, leído igual («puentesCalvario1936»):
// donde la vía pasa sobre el callejón «G», al pie de El Paradero, y en la calle Sucre, al oeste de El Carmen, donde el
// plano no dibuja qué pasa por debajo.
export const puentesCalvario = Object.freeze([
  { donde: 'callejón «G»', trazos: [
    [[6415, 8159], [6416, 8162], [6452, 8153], [6452, 8148]],
    [[6422, 8177], [6422, 8173], [6455, 8165], [6457, 8168]],
  ] },
  { donde: 'calle Sucre', trazos: [
    [[5769, 8613], [5769, 8617], [5783, 8619], [5785, 8615]],
    [[5766, 8630], [5768, 8627], [5782, 8629], [5782, 8632]],
  ] },
])
// Razetti dibuja dos pares de marcas a través de la vía, no los pretiles longitudinales de 1936.
// Solo la parte que sobresale del lecho. Lectura del calce en docs/palo-grande-273.md.
export const crucesCalvario1911 = Object.freeze([
  { cruce: [6360, 8170], trazos: [
    [[6344, 8179], [6346, 8167], [6352, 8166], [6357, 8171]],
    [[6349, 8176], [6351, 8184], [6359, 8182], [6360, 8170]],
    [[6364, 8168], [6366, 8158], [6371, 8156], [6377, 8163]],
    [[6369, 8166], [6372, 8176], [6379, 8175], [6381, 8162]],
  ] },
  { cruce: [5682, 8559], trazos: [
    [[5663, 8553], [5664, 8545], [5677, 8547], [5676, 8556]],
    [[5662, 8553], [5663, 8566], [5673, 8567], [5675, 8556]],
    [[5686, 8558], [5688, 8550], [5697, 8552], [5698, 8560]],
    [[5684, 8558], [5684, 8569], [5693, 8571], [5697, 8560]],
  ] },
])
// El mismo signo en la vía de La Guaira por Catia, leído igual («puentesCatia1936»): sobre una quebrada sin rótulo al
// sureste de Agua Salud, en la subida sin ningún cauce dibujado debajo, y en la curva de Blandín sobre la «Qbda.
// Blandín» y otra quebrada sin rótulo. El quinto, al norte de esa curva, es otro signo: una caja con diagonales en aspa
// (una celosía) sobre una quebrada; se dibujan sus dos lados largos, con las puntas, no las diagonales. En el resto de
// la vía (los cruces con trazos azules sin signo, en la evidencia) no hay puente que dibujar.
export const puentesCatia = Object.freeze([
  { donde: 'quebrada al sureste de Agua Salud', trazos: [
    [[5263, 5210], [5262, 5207], [5250, 5210], [5250, 5213]],
    [[5261, 5194], [5260, 5197], [5248, 5200], [5246, 5198]],
  ] },
  { donde: 'la subida, sin cauce dibujado', trazos: [
    [[2421, 3284], [2423, 3283], [2422, 3273], [2421, 3272]],
    [[2437, 3283], [2436, 3282], [2436, 3273], [2438, 3272]],
  ] },
  { donde: 'Qbda. Blandín', trazos: [
    [[3223, 1762], [3227, 1762], [3238, 1742], [3236, 1738]],
    [[3245, 1760], [3244, 1755], [3253, 1738], [3257, 1737]],
  ] },
  { donde: 'quebrada de la curva de Blandín', trazos: [
    [[3254, 1667], [3248, 1667], [3241, 1653], [3245, 1648]],
    [[3232, 1664], [3233, 1661], [3221, 1649], [3218, 1650]],
  ] },
  { donde: 'quebrada al norte de la curva de Blandín', trazos: [
    [[3075, 1558], [3075, 1551], [3049, 1544], [3047, 1550]],
    [[3083, 1537], [3079, 1541], [3050, 1533], [3049, 1527]],
  ] },
])
/** Una línea con los trazos de sus signos de puente, con el grosor del dibujo. */
const conTrazos = (parte, puentes) => ({
  ...parte,
  triangulos: parte.triangulos.concat(puentes.flatMap((p) => p.trazos)
    .flatMap((t) => lechoDeVia(MARCO_LINEAS, t, ANCHO_TRAZO_PUENTE_M))),
})
const catiaConPuentes = conTrazos(linea('catia'), puentesCatia)
const calvarioConPuentes = conTrazos(linea('calvario'), puentesCalvario)
const central = linea('sabana-grande')
const centralConPuentes = conTrazos(central, puentesCentral)

export const lineasFerrocarril = Object.freeze({
  // Nace en 1889, con las vías que dibuja el plano de Mestre; en 1911, las del plano de Razetti, y desde 1936 las de su
  // plano. No muere: en 1946 las tres líneas de 1936 seguían tendidas.
  id: 'lineas-ferrocarril', nombre: 'Vías de ferrocarril fuera de los patios (1889, 1911 y 1936)', ...MARCO_LINEAS, nace: 3, muere: 0,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  partes: [
    catiaConPuentes, calvarioConPuentes, centralConPuentes, viaConPuente,
    linea1889('la-guaira'), linea1889('gran-ferrocarril'), linea1889('central'), linea1889('el-valle'),
    linea1911('la-guaira'), conTrazos(linea1911('gran-ferrocarril'), crucesCalvario1911), linea1911('central'),
  ],
  fuente: `${P89} (el texto «Datos generales»: «De la ciudad parten cuatro líneas férreas que van à la Guayra, Petare (Ferrocarril central), Antímano (Gran Ferrocarril de Venezuela), y El Valle»; el trazo ajedrezado de «Ferrocarril La Guaira a Caracas», que sale del patio de la «Estación» al noroeste hacia «La Guayra» y al sur hasta el Paseo El Calvario, lo cruza con dos líneas finas de trazos y sigue por la Pedrera de San Felipe y El Guarataro hasta el borde; el que sale de la «Estación» del Central hacia «Ferrocarril Central Petare →», y el que sale de la «Estación del Ferrocarril del Valle», junto al Puente de Hierro); ${P11} (el signo «Ferrocarriles» de su leyenda, una línea negra gruesa con trazos blancos por dentro: el que sale del patio de la «Estación Caracas» al noroeste y sigue al oeste por debajo de Agua Salud hasta el rótulo «F. L. G. C.»; el que sale al sur del mismo patio y termina en una barra al pie de El Calvario, el que empieza en otra barra al sur del cerro y baja por Luzón, Brisas, La Cruz y Pueblo Nuevo hasta la «Est. Palo Gr.», y el que sigue al suroeste, junto al Matadero, con el rótulo «G. F. V.»; y el que sale al este de la «Estación del F. C.» del Central); ${P36} (el trazo ajedrezado de las vías: la de La Guaira, que baja por Catia junto al rótulo «Carretera Caracas–La Guaira», la que sube de Palo Grande por Potrerito hasta el pie de El Calvario y la del Central por Sabana Grande hasta el borde del dibujo); ${P46} (todavía dibuja las vías en Catia y, en Sabana Grande, una línea de trazos con el rótulo «Calle La Línea» sobre la traza del Central; leído reducido a 2 m por píxel, docs/rieles-evidencia.md); ${CILENTO} (el Gran Ferrocarril salía de la estación Caracas en Caño Amarillo, pasaba el túnel de El Calvario y seguía a Palo Grande y Antímano, p. 15); ${MORRISON_LG} (la línea de La Guaira no vuelve a operar tras las tormentas de 1951); ${MORRISON_TR} (el Central lleva tranvías eléctricos hasta Petare desde 1907 y quita la electrificación más allá de Sabana Grande en 1933)`,
  verificar: [
    'Cada vía es la línea media del signo del plano de 1936: el camino más oscuro del trazo negro entre puntos guía leídos a mano, comprobado encima del plano (docs/ferrocarriles-georreferencia.json). Donde la vía es doble (Catia, junto al río Caroata) se dibuja una sola, la del norte.',
    'El ancho del lecho (2,5 m) es el del signo de la vía en el plano de 1936, no una medida, como en los patios. Al suroeste del Antiguo Matadero se dibuja el signo del puente sobre la quebrada. En Sabana Grande, la del Central cruza dos quebradas rotuladas con el mismo signo, dos trazos finos que abren sus puntas a cada lado de la vía: la «Qbda. Canoa», a unos 190 m de vía del patio, y la «Qbda. Maripérez», a unos 620 m; se dibujan sus trazos, con el grosor del dibujo (1 m). La quebrada de orillas rayadas que baja junto a la avenida Los Cedros, sin rótulo en esa parte de la hoja, a unos 1,37 km, llega a la vía sin signo de puente: el plano no dice si pasa por una alcantarilla y no se dibuja nada. En la del Gran Ferrocarril, entre El Calvario y Palo Grande, el plano dibuja el mismo signo dos veces y no cruza ninguna quebrada: donde la vía pasa sobre el callejón «G», al pie de El Paradero, a unos 520 m de vía del pie de El Calvario, con trazos de 17 y 18,5 m; y en la calle Sucre, al oeste de El Carmen, a unos 1.000 m, con trazos de 7 m. Ahí el plano no dibuja qué pasa por debajo: una línea fina llega del noroeste hasta el signo y no sigue al sur. Se dibujan sus trazos, con el grosor del dibujo (1 m). En la de La Guaira, por Catia, el plano dibuja ese signo cuatro veces: sobre una quebrada sin rótulo al sureste de Agua Salud, a unos 1.020 m de vía del patio de Caño Amarillo; en la subida, a unos 3.290 m, donde no hay cauce dibujado debajo (solo una curva de nivel de trazos); y en la curva de Blandín, sobre la «Qbda. Blandín», a unos 4.610 m, y sobre otra quebrada sin rótulo, a unos 4.660 m. A unos 4.770 m, sobre otra quebrada, dibuja un signo distinto: una caja con diagonales en aspa, como una celosía, de unos 14 m; se dibujan sus dos lados largos, con las puntas, y no las diagonales. El plano no trae leyenda para ninguno de los dos signos. Otros siete cruces de la vía de Catia con un trazo azul no tienen signo y quedan a ras del terreno (docs/ferrocarriles-georreferencia.json, «puentesCatia1936»). Se conservan los cruces a ras del terreno. No se dibujan rieles, durmientes, cambios ni estaciones intermedias.',
    'El túnel de El Calvario no se dibuja: entre el sur del patio de Caño Amarillo y el pie de El Calvario el plano no tiene vía. Dónde están sus bocas y cuánto mide no se pudo documentar; la vía del Gran Ferrocarril empieza donde el plano la empieza a dibujar.',
    'El plano de 1936 interrumpe la línea al norte de Blandín. Se conservan los dos tramos separados, sin prolongar el recorrido del tren por el vacío. La del Gran Ferrocarril hacia Antímano se sigue por Bella Vista hasta el marco del DCN. En 1911 se conserva el trazado de Razetti.',
    'En 1889 las vías son las que dibuja el plano de Mestre (src/hitos/datos/ferrocarriles-vias-1889.js): el camino más oscuro del trazo ajedrezado entre guías leídas a mano, donde lo pone el calce del plano (docs/ferrocarriles-georreferencia.json, «lineas1889»). El plano no rotula la vía que sale al sur del patio de Caño Amarillo: que sea la del Gran Ferrocarril es una inferencia. La sostienen el texto del plano, que cuenta entre las cuatro líneas la de «Antímano (Gran Ferrocarril de Venezuela)»; el signo, el mismo de la línea de La Guaira; el recorrido, el que Cilento da al Gran Ferrocarril (de la estación de Caño Amarillo por el túnel de El Calvario hacia Antímano); y el túnel mismo, que el plano dibuja bajo el Paseo El Calvario. Su primer tramo abre en 1890 (llega a Las Adjuntas en febrero): si en 1889 la vía estaba en obra o en servicio, el plano no lo dice.',
    'El túnel de 1889 no se dibuja: entre sus dos bocas (las barras que cierran el trazo ajedrezado, a 194 m en el calce del plano) no hay losa. La boca sur de 1889 queda unos 82 m al noreste de donde el plano de 1936 empieza a dibujar la vía; puede ser el calce, que tiene 7,8 m de residuo medio, o el sitio.',
    'La de El Valle (el Ferrocarril del Sur, a vapor desde 1883) se dibuja solo lo que el plano trae: de su estación junto al Puente de Hierro hasta el marco de la hoja. Las de La Guaira y del Central, hasta donde el plano termina el signo con la flecha o el rótulo; la del Gran Ferrocarril, hasta el borde del calce.',
    'En 1911 las vías son las que el plano de Razetti dibuja con el signo «Ferrocarriles» de su leyenda (src/hitos/datos/ferrocarriles-vias-1911.js): el camino más oscuro del signo entre guías leídas a mano, donde lo pone el calce del plano (docs/ferrocarriles-georreferencia.json, «lineas1911»). Aquí el plano rotula las líneas: «F. L. G. C.» junto a la de La Guaira y «G. F. V.» junto a la que sale de Palo Grande al suroeste. La del Central sale de la «Estación del F. C.»; su patio de 1911 no se leyó, y la vía empieza al este de las dos casas rojas de la estación. Cada vía llega hasta donde el plano deja de dibujar el signo: la de La Guaira se corta al oeste de Agua Salud, antes de Catia, y no sube hacia La Guaira.',
    'En 1911 se conservan las marcas transversales junto a La Cruz y al este de Palo Grande. La leyenda no aclara su función. Se muestran a ras del suelo, sin deducir un puente.',
    'El túnel de 1911 no se dibuja: el plano termina el signo en una barra al sur del patio de la Estación Caracas y lo vuelve a empezar en otra al sur de El Calvario, a 277 m en línea recta en el calce del plano. La boca sur de 1911 queda a 16 m de donde el plano de 1936 empieza a dibujar la vía. El largo real del túnel no se cotejó con fuentes escritas.',
    'En 1946 sigue la geometría de 1936: el plano de 1946 (a 4 m por píxel) no deja leer las vías. La de La Guaira cierra en 1951 o 1952 y el Gran Ferrocarril corre hasta 1966. La del Central circula hasta 1953 según la FAC (2018) y Cilento (2021), o deja de funcionar en 1947 según otra entrada de la FAC (2020), una contradicción sin resolver; Stiles todavía la cuenta en enero de 1949: en 1946 su tren corre como reconstrucción probable (src/trenes/servicio.js).',
    'La losa no retira manzanas ni casas: donde la vía cruza manzanas del sitio de 1911, 1936 y 1946 queda debajo de ellas (cuánto pisa de cada una, en docs/ferrocarriles-georreferencia.json, «medicion»).',
  ],
})

export const lineas = Object.freeze([lineasFerrocarril])
