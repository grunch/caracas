/**
 * La plaza de San Jacinto, después Plaza El Venezolano (#245), como suelo propio: la terraza de tierra que ya usan
 * las plazas del mapa (src/hitos/datos/plazas-centro.js), en las seis épocas. Los seis planos la dejan abierta en el
 * ángulo noroeste de la cuadra del convento y del mercado: en blanco en 1772 y 1843, en verde («B», «del
 * Venezolano») en 1889, con la «S» de la leyenda en 1911, rotulada «Plaza El Venezolano» en 1936 y sin rótulo en
 * 1946. Lecturas en docs/san-jacinto-georreferencia.json.
 *
 * El cuadro va en el marco de los hitos de San Jacinto (src/hitos/datos/san-jacinto.js), medido desde la esquina
 * noreste de la manzana del mapa: del borde oeste del mercado (1 m de junta) al borde oeste de la manzana (0,5 m), y
 * de la línea del norte al fondo del cuerpo norte del mercado, que en el plano de 1936 es también el fondo de la
 * plaza. La manzana del mapa es 16 m más angosta que la cuadra de 1936, y el mercado se queda con su ancho: la plaza
 * mide 23 m de este a oeste, contra los unos 40 del plano de 1936.
 *
 * El cuadro es el mismo en 1772 y 1843 (#573); las lecturas de cada plano están en
 * docs/san-jacinto-georreferencia.json (`plaza_por_plano`). En 1889 (#639), la plaza «B» de Mestre, con el pasaje y
 * la pila «la India» (ver PLAZA_1889_PX).
 *
 * Desde 1911 (#639), la plaza del plano DCN de 1936, que el de Razetti de 1911 dibuja igual: la cuadra se parte en unidades propias (tools/geo/referencias/
 * 1936-cuadras.json), el mercado va en su lugar (src/hitos/datos/san-jacinto.js, MERCADO_1936) y la plaza es lo que el
 * plano deja en blanco al oeste de él, con el escalón que el mercado le mete a media cuadra, recortada a 3 m de los
 * ejes de las calles de 1936 como toda unidad de esa época y a 1 m del mercado.
 *
 * En el centro de la plaza B, en 1889, el pedestal de la estatua de Antonio Leocadio Guzmán, a ras: el plano de 1936
 * dibuja un cuadrado de unos 3 m en el centro de la plaza, y Landaeta Rosales dice que la estatua se puso en el
 * centro, donde estaba la pila. Desde 1911, en ese
 * cuadrado, la estatua de pie sobre su pedestal, con las medidas y la silueta de las fotos; desde 1936, los mesones y
 * las jaulas del mercado al aire libre (src/hitos/datos/plaza-venezolano-mercado.js, #639). La pila de piedra (1845–1879)
 * no se dibuja: Landaeta describe columna cuadrada y platón, sin medidas; queda entre épocas. La pila de mármol y la baranda van en 1889, con su forma
 * supuesta. El reloj de sol va de 1843 a 1946, con la forma de la foto del original y su lugar en cada época
 * (src/hitos/datos/plaza-venezolano-reloj.js).
 */
import { rectanguloPx } from './marco.js'
import { BORDE, CUERPO_NORTE, CUADRA_MESTRE, SUR, enSolar, rectanguloEnSolar } from './san-jacinto.js'
import { TIERRA, aMetrosDelMarco, sueloDeCapa } from './trazado-suelo.js'
import { partesDeLaPlazaDelMercado, chocanEnLaPlazaDelMercado } from './plaza-venezolano-mercado.js'
import { relojesPorEpoca, partesDelReloj, chocanDelReloj } from './plaza-venezolano-reloj.js'

// Pavimento documentado por Esteva-Grillet (1883); Billiken 26-12-1925,
// en transcripción de 2016, atribuye mosaico a Chellini ca. 1895. Patrón y color desconocidos.
const PAVIMENTO = 0xcbc3b0 // tono mineral interpretativo, sin inventar damero
const JUNTA_M = 1 // entre la plaza y el borde oeste del mercado
const OESTE_MANZANA_M = 108 // el borde oeste de la manzana del mapa, desde su esquina noreste
const desde = BORDE + CUERPO_NORTE.ancho + JUNTA_M
const hasta = OESTE_MANZANA_M - BORDE
const norte = 2 * BORDE
const sur = BORDE + CUERPO_NORTE.fondo

/** El cuadro: `ancho` corre hacia el sur (el eje del marco) y `fondo`, de este a oeste. */
export const CUADRO_VENEZOLANO = Object.freeze({ ancho: sur - norte, fondo: hasta - desde })
const [x, y] = enSolar((desde + hasta) / 2, (norte + sur) / 2)
export const MARCO_VENEZOLANO = Object.freeze({ x, y, eje: SUR })

/** El lado del pedestal: el cuadrado del plano de 1936 mide 6 × 5 px (3 × 2,5 m, ±0,5 m); va un cuadrado de 3 m. */
export const PEDESTAL_LADO_M = 3

const LANDAETA_PILAS = 'Manuel Landaeta Rosales, Estatuas y pilas antiguas de Caracas (1907), dominio público: https://archive.org/details/estatuasypilasan00land'
/** El cuadro de 1772 y 1843, en píxeles del plano. */
export const CUADRO_VENEZOLANO_PX = Object.freeze(rectanguloPx(MARCO_VENEZOLANO, CUADRO_VENEZOLANO.ancho, CUADRO_VENEZOLANO.fondo))

/**
 * Desde 1911, la plaza del plano de 1936 en tres piezas convexas (de norte a sur: hasta el escalón del mercado, a su
 * lado y debajo), en píxeles del mosaico. Su contorno es el blanco del plano (de x ≈ 9298–9312 a 9384 y de y ≈ 7022
 * a 7130) menos el interior de la cara de 1936 (3 m de los ejes: por el oeste, la calle que la costura de las dos
 * hojas tapa) y menos el recinto del mercado de 1936 con 1 m de junta. Lecturas en docs/san-jacinto-georreferencia.json.
 */
export const PLAZA_1936_PX = Object.freeze([
  [[9323.6, 7024.7], [9383.1, 7037.9], [9383.5, 7046.6], [9379.1, 7066.1], [9359.6, 7061.8], [9317.9, 7052.6]],
  [[9317.9, 7052.6], [9359.6, 7061.8], [9352.6, 7093.0], [9311.55, 7083.8]],
  [[9311.55, 7083.8], [9352.6, 7093.0], [9372.2, 7097.4], [9365.1, 7129.0], [9304.9, 7116.4]],
])
/** El contorno de las tres piezas juntas: el pavimento de 1936. */
const CONTORNO_1936_PX = [[9323.6, 7024.7], [9383.1, 7037.9], [9383.5, 7046.6], [9379.1, 7066.1], [9359.6, 7061.8], [9352.6, 7093.0], [9372.2, 7097.4], [9365.1, 7129.0], [9304.9, 7116.4]]
/** El cuadrado del pedestal en el plano de 1936 (de x = 9337 a 9344 y de y = 7075 a 7080): el ancla de la plaza. */
export const PEDESTAL_1936_PX = Object.freeze([9340.5, 7077.5])

/**
 * En 1889 (#639), la plaza «B» del plano de Mestre y el pasaje en blanco que la separa del solar «23», que corre
 * también al sur de la plaza y al norte del solar (CUADRA_MESTRE en src/hitos/datos/san-jacinto.js). No llevan planta:
 * los abre en la manzana la referencia de 1889 (tools/geo/referencias/1889-plazas.json, specs/13 R7), como las
 * plazas de 1843; con planta, la plaza y el solar pasaban de la mitad de la manzana y R13 retiraba sus casas del sur.
 */
export const PLAZA_1889_PX = rectanguloEnSolar(CUADRA_MESTRE.plaza)
export const PASAJE_1889_PX = Object.freeze([CUADRA_MESTRE.pasajeNorte, CUADRA_MESTRE.franja, CUADRA_MESTRE.pasajeSur].map(rectanguloEnSolar))
const aMetros = aMetrosDelMarco(MARCO_VENEZOLANO)
const medio = ([d0, d1]) => (d0 + d1) / 2
const [aPlaza, bPlaza] = aMetros(enSolar(medio(CUADRA_MESTRE.plaza.oeste), medio(CUADRA_MESTRE.plaza.sur)))
const PLAZA_1889 = Object.freeze({
  a: aPlaza, b: bPlaza,
  ancho: CUADRA_MESTRE.plaza.sur[1] - CUADRA_MESTRE.plaza.sur[0], fondo: CUADRA_MESTRE.plaza.oeste[1] - CUADRA_MESTRE.plaza.oeste[0],
})
const PILA_AL_ESTE_M = 2.5 // del centro de la pila a la baranda oriental: entre la baranda y el pasaje, a 1 m de la reja
const pilaPx = enSolar(CUADRA_MESTRE.plaza.oeste[0] - PILA_AL_ESTE_M, medio(CUADRA_MESTRE.plaza.sur))
/** La pila «la India» en 1889: frente al centro de la baranda oriental de la plaza, del lado del pasaje. */
export const PILA_INDIA_1889 = Object.freeze({ px: Object.freeze(pilaPx), ...Object.fromEntries(['a', 'b'].map((k, i) => [k, aMetros(pilaPx)[i]])) })

/** El reloj de sol de 1843 a 1946, uno por época (src/hitos/datos/plaza-venezolano-reloj.js, #639). */
export const RELOJ_POR_EPOCA = relojesPorEpoca(MARCO_VENEZOLANO)

// el cuadro en 1772 y 1843; en 1889 la plaza no tiene planta (ver arriba); desde 1911, la plaza del plano de 1936,
// que el de Razetti de 1911 dibuja igual (#639)
const etapas = [
  { nace: 1, muere: 3, poligonos: [CUADRO_VENEZOLANO_PX] },
  { nace: 4, poligonos: PLAZA_1936_PX },
]
const DE_1889 = { nace: 3, muere: 4 }
const ENTRADA_M = 3 // la entrada en el medio de cada lado de la baranda (partes.js, `baranda`)
const REJA_M = 0.4 // lo que choca a pie de la reja, a lo ancho
const TAZA_M = 3 // la taza de la pila (objetos-plaza-mercado.js, `pilaIndia`: radio 1,5)

/**
 * Lo que choca a pie en 1889 (src/hitos/plantas.js, `chocanPorEpoca`): cada lado de la baranda en dos tramos, con la
 * entrada libre en el medio, y la taza de la pila. La plaza de adentro se camina.
 */
function chocanEn1889({ a, b, ancho, fondo }) {
  const tramo = (largo) => (largo - ENTRADA_M) / 2
  const reja = (centro, lado, aLoLargoDeA) =>
    [-1, 1].map((s) => {
      const corrido = (s * (lado + ENTRADA_M)) / 4 // el medio del tramo, de la entrada a la esquina
      return aLoLargoDeA
        ? rectanguloPx(MARCO_VENEZOLANO, tramo(lado), REJA_M, a + corrido, b + centro)
        : rectanguloPx(MARCO_VENEZOLANO, REJA_M, tramo(lado), a + centro, b + corrido)
    })
  return [{
    ...DE_1889,
    poligonos: [
      ...reja(-fondo / 2, ancho, true), ...reja(fondo / 2, ancho, true),
      ...reja(-ancho / 2, fondo, false), ...reja(ancho / 2, fondo, false),
      rectanguloPx(MARCO_VENEZOLANO, TAZA_M, TAZA_M, PILA_INDIA_1889.a, PILA_INDIA_1889.b),
    ],
  }]
}

export const plazaVenezolano = Object.freeze({
  id: 'plaza-venezolano', nombre: 'Plaza de San Jacinto', ...MARCO_VENEZOLANO, nace: 1, muere: 0,
  planta: [], transitable: true,
  plantaPorEpoca: etapas.map(({ nace, muere, poligonos }) => ({ nace, muere, poligonos, suprime: poligonos })),
  // a pie, la estatua y los mesones chocan; la plaza alrededor se camina (#639)
  chocanPorEpoca: [
    ...chocanEn1889(PLAZA_1889), ...chocanEnLaPlazaDelMercado(MARCO_VENEZOLANO, PEDESTAL_1936_PX), ...chocanDelReloj(MARCO_VENEZOLANO),
  ],
  suprimePorEpoca: etapas.flatMap(({ nace, muere, poligonos }) => poligonos.map((poligono) => ({ nace, muere, poligono }))),
  partes: [
    { tipo: 'terraza', ancho: CUADRO_VENEZOLANO.ancho, fondo: CUADRO_VENEZOLANO.fondo, nace: 1, muere: 3, piso: 'tierra' },
    // 1889: el pavimento de la plaza B y la tierra del pasaje, la baranda (Landaeta nombra la oriental), la huella del pedestal en el
    // centro (la estatua, de 1883, cayó el 25-10-1889) y la pila «la India», entre la baranda oriental y el pasaje
    sueloDeCapa(MARCO_VENEZOLANO, [[PLAZA_1889_PX.flat()]], { ...DE_1889, color: PAVIMENTO }),
    sueloDeCapa(MARCO_VENEZOLANO, PASAJE_1889_PX.map((p) => [p.flat()]), { ...DE_1889, color: TIERRA }),
    { tipo: 'baranda', ...PLAZA_1889, entrada: ENTRADA_M, ...DE_1889 },
    { tipo: 'huella', a: aPlaza, b: bPlaza, lado: PEDESTAL_LADO_M, ...DE_1889 },
    { tipo: 'pilaIndia', a: PILA_INDIA_1889.a, b: PILA_INDIA_1889.b, ...DE_1889 },
    sueloDeCapa(MARCO_VENEZOLANO, [[CONTORNO_1936_PX.flat()]], { nace: 4, color: PAVIMENTO }),
    // desde 1911, la estatua de pie en el cuadrado del plano; desde 1936, los mesones y las jaulas; sobre el suelo dibujado
    ...partesDeLaPlazaDelMercado(MARCO_VENEZOLANO, PEDESTAL_1936_PX),
    // el reloj de sol, siempre dentro de la plaza (#656): en el centro en 1843, junto a la baranda oriental en 1889 y en la
    // esquina con el frente del mercado de 1911 a 1946 (#639)
    ...partesDelReloj(MARCO_VENEZOLANO),
  ],
  fuente: `Pavimento: Roldán Esteva-Grillet (1883), https://tropicoabsoluto.com/2025/03/19/estropicios-en-san-jacinto/; mosaico ca. 1895, Billiken 26-12-1925 leído en transcripción (no original): https://cuandovenezuelaestababiengobernada.blogspot.com/2016/04/el-nuevo-pavimento-de-la-plaza-bolivar.html; Exato mapa de 1772 (la plaza en blanco al oeste y al norte del símbolo de la iglesia); plano de Jesurún de 1843 (plaza en blanco, y «San Jacinto» entre las plazas en el texto al pie); plano de Mestre de 1889 («B», plaza «del Venezolano», en verde); plano de Razetti de 1911, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS» («S ” El Venezolano — E 2.», y en monumentos «” de A. L. Guzmán»); plano DCN de 1936 («Plaza El Venezolano»); plano DCN de 1946 (el mismo blanco, sin rótulo); pilas, estatua y baranda: ${LANDAETA_PILAS}; el pedestal: el cuadrado de unos 3 m que el plano DCN de 1936 dibuja en el centro de la plaza; derribo de la estatua el 25-10-1889: Wikipedia, «Plaza El Venezolano», https://es.wikipedia.org/wiki/Plaza_El_Venezolano; la estatua de pie, de bronce y en traje civil, sobre pedestal de granito (decreto n.º 2408 del 2-5-1882, arts. 1–3) y su inauguración el 5-7-1883 (acuerdo del 22-6-1883): https://cidep.online/files/recopilacion/tomo-10-1882-1883.pdf#page=21; su reposición, decreto n.º 5704 del 6-10-1893, que fija el 5-7-1894: https://www.cidep.online/files/recopilacion/tomo-17-1893-1894.pdf#page=124, repuesta en 1894: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/por-aqui-pasaron/plaza-de-san-jacinto/, desmontada hacia 1953: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/g/guzman-antonio-leocadio/; su silueta y sus medidas: la fig. 4 de la Fundación Arquitectura y Ciudad (abajo); pajareros en el ángulo noreste en los cuarenta: Alfredo Cilento Sarli, Testigo presencial: Caracas 1940–1960, https://www.academia.edu/39601663/ACS_TESTIGO_PRESENCIAL_CARACAS_1940_1960; reloj de sol de 1802, mercado de 1809, cárcel de 1828, estatua de 1882, reforma de 1967: https://guiaccs.com/obras/plaza-el-venezolano-antigua-plaza-de-san-jacinto/ y Fundación Arquitectura y Ciudad, https://fundaayc.com/2024/06/09/sabia-usted-117/; la plaza de 1933 a 1953 (Revista Élite, 1933; José Veloso Saad): https://urbanoycotidiano.wordpress.com/2014/05/28/un-paseo-por-el-mercado-de-san-jacinto-y-la-plaza-el-venezolano-de-1900-1950/; el reloj de sol: su forma, la foto del original junto al alero del mercado, en la plazuela de la esquina desde 1802 y desmontado al demoler el mercado: Haiman El Troudi, «Plaza El venezolano, un espacio caraqueño con mucha historia» (2024), https://haimaneltroudi.com/plaza-el-venezolano-un-espacio-caraqueno-con-mucha-historia/; «Reloj Equinoccial», de 1803, «frente a la fachada del templo y sobre un alto pedestal», de mármol, mantenido con el mercado de hierro: Roldán Esteva-Grillet, «Estropicios en San Jacinto» (2025), https://tropicoabsoluto.com/2025/03/19/estropicios-en-san-jacinto/; a la esquina del mercado en 1866: J. Fernando Capriles, «Orientación del reloj de sol de Caracas» (2013), http://sudandolagotagorda.blogspot.com/2013/01/orientacion-del-reloj-de-sol-de-caracas_1.html; «frente al puesto de flores, en la parte norte del mercado»: reseña de Caracas ayer (Ruth Neumann López y Guillermo José Schael), Fundación Bancaribe, Libros de Caracas, https://bancaribe-prod-2020.s3.amazonaws.com/wp-content/uploads/2021/07/LIBROS-DE-CARACAS1-comprimido.pdf#page=20; «sobre la acera norte», donde terminaba el frente del mercado, «al frente de los Almacenes Caracas»: Francisco Antonio Moya Martínez, La Caracas que conocí, p. 59, https://es.scribd.com/document/367293860/La-Caracas-Que-Conoci, citado en https://mariafsigillo.blogspot.com/2013/06/el-pasaje-de-linares.html`,
  verificar: [
    `El cuadro (${String(CUADRO_VENEZOLANO.ancho).replace('.', ',')} × ${CUADRO_VENEZOLANO.fondo} m) es el espacio entre el mercado y el borde oeste de la manzana del mapa, no un borde leído en un plano, y va en 1772 y 1843. Los planos calzados dan otra plaza: la «B» de 1889 mide unos 42 × 48 m, con un pasaje libre de unos 22 m hasta el solar del mercado; la de 1911, unos 42 × 40 m, pegada al mercado (la rosa de los vientos tapa su borde norte); la de 1936, unos 40 × 47 m, también pegada al mercado. En 1889 (#639) va la cuadra de Mestre: la plaza B, el pasaje y el solar 23 con las proporciones del plano llevadas a la manzana del mapa (108 × 109 m contra los 123 × 116 de la cuadra de Mestre), así que la plaza mide unos 36 × 45 m; la plaza y el pasaje abren la manzana (tools/geo/referencias/1889-plazas.json) y no llevan planta. Desde 1911 (#639) va la plaza del plano de 1936, unos 32 × 47 m, porque Razetti dibuja la misma cuadra (el mercado en L, la plaza pegada y el pasaje al sur): su calle del oeste se pierde en la unión de las hojas y se recorta a 3 m del eje del modelo. En 1772 y 1843 el blanco de los planos cruza la calle del norte; dentro de la manzana, en 1772 llega unos 15 m más al sur que el cuadro, y en 1843 unos 20 m más al este, hasta donde el mapa pone la iglesia.`,
    'El piso temprano y los pasajes se representan en tierra; la plaza desde 1889, con pavimento mineral interpretativo. El verde de 1889 es el color con que Mestre pinta todas las plazas y no prueba un jardín. Los planos no dibujan árboles; las fotos de la Revista Élite de 1933 muestran árboles grandes entre los puestos, pero no se puede leer dónde: no se ponen.',
    'En 1889, la huella del pedestal, a ras, en el centro de la plaza B, a unos 10 m del cuadrado del plano de 1936, aunque la estatua cayó en octubre de 1889 (día 25 según Wikipedia, 26 según la Cámara): no se sabe en qué mes se levantó el plano de Mestre. Desde 1911, la estatua de pie en ese cuadrado: ni el decreto ni otra fuente dan medidas, que salen de la fig. 4 de la FAC con una persona de escala (±20 %), y la grada de abajo, de unos 6 m, es más ancha que el cuadrado del plano; la orientación, al norte, es una lectura de otra vista. En 1946 sigue: se desmontó hacia 1953 (FEP).',
    'Los mesones van en hilera junto al mercado y las jaulas al pie de la estatua (1936) o en el ángulo noreste (1946): las fuentes dan la actividad y el rincón, no cada puesto. El texto de Cilento Sarli no se pudo abrir (academia.edu pide cuenta): el ángulo noreste es el que cita el #639.',
    'La pila de mármol «la India» va en 1889 «entre la baranda oriental de la plaza y un pasaje que quedaba donde hoy están las ventas de frutas» (Landaeta, 1907; allí de 1883 a 1891), a 2,5 m de la baranda (su taza queda a 1 m de la reja) y a la altura del centro de la plaza, que es una decisión. Su forma no está medida: Landaeta dice que representa «una india, con su carcaj y plumaje»; va una taza de 3 m con fuste y figura (3,4 m en total), supuesta.',
    'La baranda va en 1889 alrededor de la plaza B, como una reja de hierro de 1,25 m con una entrada de 3 m en el medio de cada lado: Landaeta nombra «la baranda oriental», pero ni él ni otra fuente dan su forma, su alto ni sus entradas, y no se sabe si seguía en 1911 (no se dibuja).',
    'La pila de piedra (traída de San Pablo en 1845, en el centro hasta 1879) no se dibuja: Landaeta describe una columna cuadrada con platón, sin medidas; queda entre las épocas 1843 y 1889.',
    'El reloj de sol va de 1843 a 1946 con la forma de la foto del original junto al alero del mercado (Haiman El Troudi, 2024, sin fecha ni autor de la foto): basa prismática, fuste liso con anillo, capitel con cornisa, media esfera y el disco del cuadrante con su gnomon. Las medidas (4,2 m de alto, fuste de 0,65 m) están estimadas por la foto con las personas de escala; ninguna está escrita. El disco va como el de un reloj ecuatorial («Reloj Equinoccial», Esteva-Grillet), inclinado la latitud y con la cara al sur: la foto no deja ver hacia dónde miraba.',
    'El lugar del reloj de sol: en 1843, en el centro del cuadro de la plaza (El Troudi: la plazuela de la esquina; Esteva-Grillet: «frente a la fachada del templo»; el cuadro no es un borde leído en el plano). En 1866 pasó a «la esquina del antiguo mercado» según J. Fernando Capriles, que no cita fuente. Moya Martínez lo recuerda «sobre la acera norte», donde terminaba el frente del mercado, y Caracas ayer, «frente al puesto de flores»: hablan de los años treinta y cuarenta, y que estuviera ahí ya en 1911 no está verificado. Por regla del dueño (#656), en cada época va dentro de la plaza, del lado más cercano a ese lugar: en 1889, a 1,5 m de la baranda oriental de la plaza B, a la altura del frente norte del solar «23» (la esquina queda al otro lado del pasaje); de 1911 a 1946, en la esquina noreste de la plaza, a 1,8 m de la pared oeste del mercado y con la cara sur de la basa en la línea de su frente. Se desmontó con el mercado, hacia 1953 (El Troudi); la réplica de 1967 no se usa para el lugar.',
  ],
})
