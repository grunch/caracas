/**
 * La Casa del Vínculo de Las Gradillas (#1055), en el ángulo sureste de la esquina, en 1911, 1936 y 1946: un piso con
 * la esquina ochavada, según la foto de A. Müller (ca. 1910) y las figs. 3 a 5 del Papel Literario del 13-11-2022.
 * Antes va solo la marca: no hay imagen de la casa anterior a 1910 (docs/casas-integracion.md).
 *
 * Todo se mide desde el vértice de las dos calles: `e` metros por el frente norte (hacia San Jacinto) y `s` metros por
 * el frente oeste (hacia Sociedad). El vértice y las dos direcciones cambian con la época (ESQUINAS).
 */
import { EJE_DAMERO, METRO } from './marco.js'

/** Lo que midió Vicente Lecuna en 1942, en metros: frente hacia Sociedad y fondo hacia el interior de la manzana. */
export const FRENTE_LECUNA = 31.1
export const FONDO_LECUNA = 47.65

const unitario = ([x, y]) => { const n = Math.hypot(x, y); return Object.freeze([x / n, y / n]) }

/**
 * El vértice de la esquina en píxeles del mosaico de 1936 y hacia dónde corre cada frente. El de 1936 es el cruce de
 * las líneas de fachada de las casas vecinas del modelo, a 2,5 m (norte) y 1,6 m (oeste) de las que se leen en el
 * plano DCN (LINEAS_DCN); el de 1911, el de la manzana del modelo, que en esa época todavía es la heredada del plano
 * de 1772 y queda más al sur y al este.
 */
export const ESQUINAS = Object.freeze({
  1911: Object.freeze({ px: Object.freeze([9060, 6994.9]), norte: unitario([209.1, 39.1]), oeste: unitario([-41.7, 222.5]) }),
  1936: Object.freeze({ px: Object.freeze([9047.8, 6968.2]), norte: unitario([43.9, 8.8]), oeste: unitario([-3.3, 23.5]) }),
})

/** Los dos frentes de la manzana leídos en el plano DCN de 1936, cada uno por dos puntos en píxeles. */
export const LINEAS_DCN = Object.freeze({ norte: [[9062, 6966.5], [9110, 6978.5]], oeste: [[9050.5, 6971], [9026, 7118]] })

/** Lo que la casa de 1911 está corrida de su lugar en los planos, en metros (ver `verificar`). */
export const CORRIMIENTO = Object.freeze({ este: 6.1, sur: 13.35 })

/** El frente hacia Sociedad que se levanta, en metros: en 1911, hasta el lindero de la casa vecina del modelo. */
export const FRENTES = Object.freeze({ 1911: 28.6, 1936: FRENTE_LECUNA })

const OCHAVA = 2.5 // m que la esquina le quita a cada frente: 3,5 a 3,7 m de ochava
const FRENTE_NORTE = 6.85 // m del vértice a la casa vecina: la ochava y un solo vano
const CRUJIA = 9 // m de fondo del cuerpo que da a la calle de Sociedad
// la casa vecina del frente norte, luego Joyería París: 7,8 × 9 m, los «setenta metros cuadrados» que quedan hoy (TROPICO)
const VECINA = Object.freeze({ hasta: Object.freeze({ 1911: 14.65, 1936: 15.4 }), fondo: 9 })

const DE_1911 = Object.freeze({ nace: 4, muere: 5 })
const DESDE_1936 = Object.freeze({ nace: 5, muere: 0 })
const TONO = Object.freeze({ MURO_1911: 0xcdb894, MURO_1936: 0x94705a, VECINA: 0xdccfb4, TEJA_VIEJA: 0x7d4a36 })

const marco = Object.freeze({ x: 9060, y: 7008, eje: EJE_DAMERO })

/** El punto a `e` y `s` metros del vértice de esa época, en píxeles. */
const enPx = (año, [e, s]) => {
  const { px, norte, oeste } = ESQUINAS[año]
  return [0, 1].map((k) => px[k] + (e * norte[k] + s * oeste[k]) / METRO)
}
/** El mismo punto en metros del marco del hito (a hacia el este, b hacia el sur). */
const enMarco = (año, punto) => {
  const [x, y] = enPx(año, punto)
  const [dx, dy] = [(x - marco.x) * METRO, (y - marco.y) * METRO]
  const [u, v] = unitario(marco.eje)
  return [dx * u + dy * v, dy * u - dx * v]
}
/** Un rectángulo del lote: de e0 a e1 por el frente norte y de s0 a s1 por el oeste. */
const rect = (e0, e1, s0, s1) => [[e0, s0], [e1, s0], [e1, s1], [e0, s1]]

const cuerpos = (año) => [
  [[OCHAVA, 0], [FRENTE_NORTE, 0], [FRENTE_NORTE, VECINA.fondo], [0, VECINA.fondo], [0, OCHAVA]],
  rect(0, CRUJIA, VECINA.fondo, FRENTES[año]),
]
const aPx = (año, poligonos) => poligonos.map((p) => p.map((v) => enPx(año, v)))

const casa = (año, vida, medidas) => ({
  tipo: 'casaVinculo', pieza: 'casa', ...vida,
  cuerpos: cuerpos(año).map((p) => p.map((v) => enMarco(año, v))),
  // de la casa vecina del norte, por la ochava, al lindero del sur
  frente: [[FRENTE_NORTE, 0], [OCHAVA, 0], [0, OCHAVA], [0, FRENTES[año]]].map((v) => enMarco(año, v)),
  // las cumbreras: una sobre la esquina y otra a lo largo de la calle de Sociedad
  techos: [
    { ancho: 5.4, cumbrera: [[3.6, OCHAVA + 0.8], [3.6, VECINA.fondo]] },
    { ancho: 8, cumbrera: [[4.6, VECINA.fondo + 0.1], [4.6, FRENTES[año] - 0.3]] },
  ].map((t) => ({ ...t, cumbrera: t.cumbrera.map((v) => enMarco(año, v)) })),
  ...medidas,
})

/** Las direcciones de los dos frentes en el marco del hito: no son perpendiculares (86,7° en 1936). */
const calles = (año) => {
  const [o, n, s] = [[0, 0], [1, 0], [0, 1]].map((v) => enMarco(año, v))
  return { norte: [n[0] - o[0], n[1] - o[1]], oeste: [s[0] - o[0], s[1] - o[1]] }
}

/** Un cuerpo del lote con sus muros paralelos a las dos calles y el largo por el frente norte (`por: 'norte'`) o por el oeste. */
const bloque = (año, [e0, e1, s0, s1], vida, { por = 'norte', ...medidas }) => {
  const [a, b] = enMarco(año, [(e0 + e1) / 2, (s0 + s1) / 2])
  const { norte, oeste } = calles(año)
  const [[u, v], [c, d]] = por === 'norte' ? [norte, oeste] : [oeste, norte]
  const [largo, ancho] = por === 'norte' ? [e1 - e0, s1 - s0] : [s1 - s0, e1 - e0]
  // la otra calle vista desde el largo: [a lo largo, a lo ancho], con lo ancho siempre positivo
  const signo = Math.sign(d * u - c * v)
  const lado = [signo * (c * u + d * v), signo * (d * u - c * v)]
  return { tipo: 'cuerpo', ...vida, a, b, giro: -Math.atan2(v, u), largo, ancho, lado, ...medidas }
}

/** Vanos de una casa vecina sobre el frente norte, entre e0 y e1. */
const vanos = (año, e0, e1, vida, medidas) => {
  const [a, b] = enMarco(año, [(e0 + e1) / 2, 0])
  const [u, v] = calles(año).norte
  return { tipo: 'ventanas', pieza: 'vecina', ...vida, a, b, mira: [v, -u], largo: e1 - e0, arco: false, y: 0, ...medidas }
}

const vecina = { pieza: 'vecina', color: TONO.VECINA, teja: TONO.TEJA_VIEJA }
const interior = { pieza: 'interior', alto: 4.2, altoTecho: 1.4, teja: TONO.TEJA_VIEJA }

// 1911: la manzana del modelo tiene en este lugar un solo lote de 53 × 28 m, y el hito lo reemplaza entero
const FIN_LOTE = 53.5
const LOTE_1911 = [
  ...cuerpos(1911),
  rect(FRENTE_NORTE, VECINA.hasta[1911], 0, VECINA.fondo), rect(VECINA.hasta[1911], 33, 0, VECINA.fondo), rect(33, FIN_LOTE, 0, VECINA.fondo),
  rect(CRUJIA, FONDO_LECUNA, 20.3, FRENTES[1911]), rect(39, FONDO_LECUNA, VECINA.fondo, 20.3),
]
const de1911 = [
  casa(1911, DE_1911, { muro: TONO.MURO_1911, toldos: { norte: true, esquina: true, oeste: [0, 1] }, letrero: true }),
  bloque(1911, [CRUJIA, FONDO_LECUNA, 20.3, FRENTES[1911]], DE_1911, interior),
  bloque(1911, [39, FONDO_LECUNA, VECINA.fondo, 20.3], DE_1911, { ...interior, por: 'oeste' }),
  bloque(1911, [FRENTE_NORTE, VECINA.hasta[1911], 0, VECINA.fondo], DE_1911, { ...vecina, alto: 4.5, altoTecho: 2 }),
  vanos(1911, FRENTE_NORTE, VECINA.hasta[1911], DE_1911, { n: 2, ancho: 1.7, alto: 3.2, arco: true }),
  bloque(1911, [VECINA.hasta[1911], 33, 0, VECINA.fondo], DE_1911, { ...vecina, alto: 4.3, altoTecho: 2 }),
  vanos(1911, VECINA.hasta[1911], 33, DE_1911, { n: 5, ancho: 1.3, alto: 2.8 }),
  bloque(1911, [33, FIN_LOTE, 0, VECINA.fondo], DE_1911, { ...vecina, alto: 4.6, altoTecho: 2.1 }),
  vanos(1911, 33, FIN_LOTE, DE_1911, { n: 5, ancho: 1.3, alto: 2.8 }),
]

// Desde 1936 la fila de casas del plano DCN va delante de ese lote, que seguía en pie detrás: dos fachadas en la misma
// esquina. El hito toma las tres casas que pisa y el lote entero, de `s` 11,6 a 39,8 m, y lo llena con el fondo de la casa
// y dos vecinas sin detalle.
const FIN_FILA = 33.9
const VIEJO = Object.freeze({ e1: 60, s0: 11.6, s1: 39.8 })
const FONDOS_1936 = Object.freeze({
  casa: [CRUJIA, FONDO_LECUNA, 20.3, FRENTES[1936]], ala: [39, FONDO_LECUNA, VIEJO.s0, 20.3],
  sur: [CRUJIA, VIEJO.e1, FIN_FILA, VIEJO.s1], este: [50, VIEJO.e1, VIEJO.s0, FIN_FILA],
})
const LOTE_1936 = [...cuerpos(1936), rect(FRENTE_NORTE, VECINA.hasta[1936], 0, VECINA.fondo), rect(0, CRUJIA, FRENTES[1936], FIN_FILA),
  ...Object.values(FONDOS_1936).map((f) => rect(...f))]
const de1936 = [
  casa(1936, DESDE_1936, { muro: TONO.MURO_1936, toldos: { norte: false, esquina: true, oeste: [0, 1, 2, 3, 4, 5, 6] }, letrero: false }),
  // la joyería: el piso alto y el tejado que asoma sobre la balaustrada (figs. 3 a 5)
  bloque(1936, [FRENTE_NORTE, VECINA.hasta[1936], 0, VECINA.fondo], DESDE_1936, { ...vecina, alto: 7.8, altoTecho: 2.4 }),
  vanos(1936, FRENTE_NORTE, VECINA.hasta[1936], DESDE_1936, { n: 2, ancho: 2.6, alto: 3 }),
  vanos(1936, FRENTE_NORTE, VECINA.hasta[1936], DESDE_1936, { n: 2, ancho: 1.2, alto: 2.5, y: 4.4 }),
  bloque(1936, [0, CRUJIA, FRENTES[1936], FIN_FILA], DESDE_1936, { ...vecina, por: 'oeste', alto: 4.8, altoTecho: 1.8 }),
  bloque(1936, FONDOS_1936.casa, DESDE_1936, interior),
  bloque(1936, FONDOS_1936.ala, DESDE_1936, { ...interior, por: 'oeste' }),
  bloque(1936, FONDOS_1936.sur, DESDE_1936, interior),
  bloque(1936, FONDOS_1936.este, DESDE_1936, { ...interior, por: 'oeste' }),
]

const recinto1911 = aPx(1911, [rect(0, FIN_LOTE, 0, FRENTES[1911])])
const recinto1936 = aPx(1936, [rect(0, CRUJIA, 0, FIN_FILA), rect(CRUJIA, VECINA.hasta[1936], 0, VECINA.fondo), rect(CRUJIA, VIEJO.e1, VIEJO.s0, VIEJO.s1)])
const porEpoca = [...recinto1911.map((poligono) => ({ ...DE_1911, poligono })), ...recinto1936.map((poligono) => ({ ...DESDE_1936, poligono }))]

const PAPEL = 'Roldán Esteva-Grillet, Papel Literario de El Nacional, 13-11-2022, pp. 6–8: https://lawebdelasalud.com/wp-content/uploads/2022/11/PDF-PAPEL-LITERARIO-2022-NOVIEMBRE-13.pdf#page=6'
const TROPICO = 'Roldán Esteva-Grillet, «El Museo de Las Gradillas», Trópico Absoluto, 22-3-2026: https://tropicoabsoluto.com/2026/03/22/el-museo-de-las-gradillas/'
const UGALDE = 'Martín de Ugalde, «Bajo estos techos», p. 19, nota 24: https://martinugaldeartxiboa.eus/files/original/dcd346a780669d76afaeff7760ec5bc6bb2ff33e.pdf#page=20'
const SIGILLO = 'María F. Sigillo, «Las Gradillas y los gradilleros» (postal de A. Müller): https://mariafsigillo.blogspot.com/2015/03/las-gradillas-y-los-gradilleros.html'

export const casaVinculo = Object.freeze({
  id: 'casa-vinculo', nombre: 'Casa del Vínculo', ...marco, nace: 4, muere: 0,
  planta: [], // cada época trae la suya: van en plantaPorEpoca
  plantaPorEpoca: [
    { ...DE_1911, poligonos: aPx(1911, LOTE_1911), suprime: recinto1911 },
    { ...DESDE_1936, poligonos: aPx(1936, LOTE_1936), suprime: recinto1936 },
  ],
  suprimePorEpoca: porEpoca, sinArbolesPorEpoca: porEpoca,
  partes: [...de1911, ...de1936],
  fuente: `${PAPEL} (figs. 2 a 5; esquina ochavada con portada de arco rebajado y molduras; cornisa abalaustrada; 31,10 × 47,65 m medidos por Vicente Lecuna, en pie en 1942); ${TROPICO} (piso alto de la joyería de 1927; maqueta de Ruth Neumann López, 1978); ${UGALDE} (el frente de 31,10 m da a la calle de Gradillas a Sociedad); ${SIGILLO}; líneas de fachada del plano DCN de 1936`,
  verificar: [
    'Alturas estimadas: la cornisa a 5,2 m y la balaustrada a 6,3 m salen de comparar la fachada con las personas de tres fotos (1,70 m supuestos), que dan de 4,6 a 5,7 m para la cornisa. Ninguna está medida.',
    'Ochava estimada: 3,5 a 3,7 m por la foto coloreada de ca. 1910–1920 (de 2,9 a 3,3 m sin corregir la perspectiva). El plano de 1936 dibuja un chaflán de unos 6 m, más grande que el de las fotos; mandan las fotos.',
    'Frente de 31,10 m hacia Sociedad (Lecuna, 1942) en 1936 y 1946; en 1911, 28,6 m, porque ahí termina el lote del modelo. Las cifras de Lecuna son casi las 37⅙ × 57 varas del inventario de 1795: pueden ser el mismo dato y no una mensura nueva.',
    'En 1911 la casa está corrida 6,1 m al este y 13,4 m al sur de donde la ponen los planos de 1911 y 1936, que coinciden entre sí dentro de 5 m: la manzana del modelo en esa época es la del plano de 1772 y termina ahí. Puesta en su sitio quedaría sola en medio de la calle, delante de sus vecinas.',
    'Por el frente norte la casa tiene un solo vano, como en las fotos; lo que sigue son casas vecinas (la primera, después Joyería París, con el piso alto que Esteva-Grillet fecha en 1927). Van como volúmenes sin detalle y no llevan su nombre. Esteva-Grillet la llama casa aledaña en 2022, y en 2026 la cuenta entre los ocho locales de la casa original: no está resuelto.',
    'Los siete vanos del frente oeste son una hipótesis: salen de repetir el ancho de los dos que se ven en la foto coloreada. Con el del norte dan ocho, que son las ventanas que Esteva-Grillet (2026) le cuenta a la casa cuando se dividió en 1858; Ugalde cita doce locales en 1942.',
    'Colores estimados: las fotos son en blanco y negro o coloreadas después. Se ve el muro más claro en la de Müller y oscuro, con molduras claras, en las siguientes.',
    'Techo y patio de hipótesis: las fotos solo muestran la balaustrada. El tejado bajo sale de la maqueta de Ruth Neumann López (1978); el patio de 1911, del recuerdo de Mariana Camacho sobre 1827, que no prueba la planta de 1911. En 1936 y 1946 el fondo de la casa (hasta los 47,65 m de Lecuna) y las dos casas que lo rodean son volúmenes supuestos: reemplazan la casa genérica heredada de 1772, que quedaba detrás de la nueva con otra fachada.',
    '1946: la medida de 1942 y la foto de ca. 1950 (fig. 5) la muestran en pie antes y después. Se dibuja igual que en 1936 por continuidad; no hay foto fechada de ese año.',
    'La maqueta pone balaustrada solo en la esquina y pretil liso en el resto del frente oeste; las fotos (figs. 3 y 5) la muestran seguir hacia Sociedad, y así va. Los anuncios del techo no se dibujan.',
  ],
})
