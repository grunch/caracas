/**
 * El Santuario de San José del Ávila (#343), al pie del Ávila, al norte del cementerio de los Hijos de Dios: la
 * iglesia del conjunto que el padre Machado empezó como escuela parroquial y orfanato en los años 1910 y que
 * desde 1923 llevan los benedictinos de Baviera. Dos etapas, cada una con la planta del plano que la dibuja:
 * la iglesia de 1936, en blanco y con el símbolo de iglesia en el plano DCN de ese año, y el templo que los
 * benedictinos levantaron a principios de los años 40 e inauguraron en diciembre de 1945, con la cruz del plano
 * DCN de 1946 (docs/san-jose-del-avila-georreferencia.json, docs/san-jose-del-avila-integracion.md). La casa del
 * claustro, al sur, no es hito: queda el tejido que el mapa ya levanta del plano.
 * El origen es el pie del muro sur de la nave de 1936, en el medio; el eje entra en la nave hacia el norte, al
 * ábside, que mira al cerro.
 */
import { rectanguloPx } from './marco.js'

const BLOG = 'Caracas Arquitectura e Historia, «Santuario San José del Ávila» (10-4-2017): https://caracasarquitecturaehistoria.wordpress.com/2017/04/10/santuario-san-jose-del-avila/'
const ELITE = 'María F. Sigillo, «San José del Ávila en 1926», con la revista Élite de 1926: https://mariafsigillo.blogspot.com/2016/05/san-jose-del-avila-en-1926.html'
const PLANOS = 'contorno en blanco con el símbolo de iglesia, al norte de la casa del claustro rotulada «San José del Ávila», del plano DCN de 1936; cruz latina rotulada «SN. JOSE DEL AVILA» del plano DCN de 1946'

/** El pie del muro sur de la nave de 1936: píxeles del mosaico de 1936 (0,5 m por píxel). El eje va al norte. */
export const MARCO = Object.freeze({ x: 8821, y: 3937.9, eje: [0.1045, -0.9945] })

/** 1936: la nave, el ábside y los dos pares de brazos que dibuja el plano DCN de ese año. */
export const IGLESIA_1936 = Object.freeze({
  nave: { largo: 30, ancho: 12 },
  abside: { a: 30, radio: 6 },
  brazos: [{ a: 17, b: -0.2, largo: 29.8, ancho: 5 }, { a: 9.2, b: -0.35, largo: 30.3, ancho: 4.6 }],
})
/** 1946: la cruz latina del plano DCN de 1946, de un solo crucero; la nave llega hasta la casa del claustro. */
export const TEMPLO_1946 = Object.freeze({
  nave: { a: -10, largo: 40.5, ancho: 14.5 },
  abside: { a: 30.5, radio: 7.25 },
  crucero: { a: 13.5, b: 0, largo: 28, ancho: 15 },
})

export const ALTO_M = 10
const ALTO_BRAZOS_M = 7
const ALTO_ABSIDE_M = 8
const ALTO_TECHO_M = 4
const HOLGURA_M = 0.5
const H = 2 * HOLGURA_M

const rect = (largo, ancho, a, b = 0) => rectanguloPx(MARCO, largo, ancho, a, b)
const plantas = ({ nave, abside, brazos }, holgura = 0) => [
  rect(nave.largo + holgura, nave.ancho + holgura, (nave.a ?? 0) + nave.largo / 2),
  rect(abside.radio + holgura / 2, 2 * abside.radio + holgura, abside.a + (abside.radio + holgura / 2) / 2),
  ...brazos.map((b) => rect(b.ancho + holgura, b.largo + holgura, b.a, b.b)),
]
const D1936 = IGLESIA_1936
const D1946 = { nave: TEMPLO_1946.nave, abside: TEMPLO_1946.abside, brazos: [TEMPLO_1946.crucero] }
const porEpoca = (poligonos, nace, muere) => poligonos.map((poligono) => ({ nace, muere, poligono }))
const reservas = [...porEpoca(plantas(D1936, H), 5, 6), ...porEpoca(plantas(D1946, H), 6, 0)]

const brazo = (b, alto) => ({ tipo: 'cuerpo', a: b.a, b: b.b, giro: Math.PI / 2, largo: b.largo, ancho: b.ancho, alto, altoTecho: 2.5 })

export const sanJoseDelAvila = Object.freeze({
  id: 'san-jose-del-avila', nombre: 'Santuario de San José del Ávila', ...MARCO, nace: 5, muere: 0,
  planta: [], // cada plano trae la suya: van en plantaPorEpoca
  plantaPorEpoca: [
    { nace: 5, muere: 6, poligonos: plantas(D1936), suprime: plantas(D1936, H) },
    { nace: 6, muere: 0, poligonos: plantas(D1946), suprime: plantas(D1946, H) },
  ],
  suprimePorEpoca: reservas, sinArbolesPorEpoca: reservas, solarCompleto: true,
  partes: [
    // 1936: la iglesia anterior a la obra de los años 40, con la planta del plano DCN de 1936
    { tipo: 'iglesia', ...D1936.nave, alto: ALTO_M, altoTecho: ALTO_TECHO_M, fachada: 'lisa', nace: 5, muere: 6 },
    { tipo: 'tronco', a: D1936.abside.a, radio: D1936.abside.radio, alto: ALTO_ABSIDE_M, lados: 16, nace: 5, muere: 6 },
    ...D1936.brazos.map((b) => ({ ...brazo(b, ALTO_BRAZOS_M), nace: 5, muere: 6 })),
    // 1946: el templo inaugurado en diciembre de 1945, con la cruz del plano DCN de 1946
    { tipo: 'iglesia', a: TEMPLO_1946.nave.a, largo: TEMPLO_1946.nave.largo, ancho: TEMPLO_1946.nave.ancho, alto: ALTO_M, altoTecho: ALTO_TECHO_M, fachada: 'lisa', nace: 6, muere: 0 },
    { tipo: 'tronco', a: TEMPLO_1946.abside.a, radio: TEMPLO_1946.abside.radio, alto: ALTO_ABSIDE_M, lados: 16, nace: 6, muere: 0 },
    { ...brazo(TEMPLO_1946.crucero, ALTO_M), altoTecho: ALTO_TECHO_M, nace: 6, muere: 0 },
  ],
  fuente: `${PLANOS}; ${BLOG} (primera piedra del templo nuevo en 1918 y obra paralizada; benedictinos desde el 2 de abril de 1923; obras de «la actual estructura» a principios de los años 40, inaugurada en diciembre de 1945; diseño de autor desconocido); ${ELITE} (en 1926 el santuario «levántase espacioso y sencillo»)`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada; salen de la proporción con el ancho leído en los planos.',
    'Plantas leídas a ojo, sin mensura: la de 1936 sobre el mosaico del plano DCN (0,5 m por píxel) y la de 1946 sobre el plano DCN de 1946, a 1,1 m por píxel y con el rótulo encima. La de 1946 se pone sobre el eje de la de 1936, con el ábside en el mismo extremo: su calce corre la cruz unos 5 m al este, dentro del error del calce.',
    'Qué era la iglesia de 1936 no está probado: el plano la dibuja en blanco y con el símbolo de iglesia, como a las demás, pero el blog cuenta que el templo empezado en 1918 se paralizó al poco tiempo. No se sabe si lo que dibuja es esa obra, una capilla anterior o las dos cosas.',
    'Fachadas lisas: no se encontró ninguna descripción ni vista fechada. Por dónde se entraba en 1936 tampoco se sabe: el plano dibuja un pórtico entre la nave y la casa del claustro, que no se modela.',
    'No se usa la fecha de 1889 ni la atribución a Rojas Paúl de la guía CCS: el blog fecha el conjunto en los años 1910, y el plano de Razetti de 1911 solo dibuja cerca un edificio chico rotulado «Asilo de Ciegos», que ninguna fuente relaciona con el santuario.',
  ],
})
