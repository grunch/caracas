/**
 * Dos lugares de espectáculo que solo dibuja el plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre) y que el mapa
 * no tenía: el Hipódromo (n.º 41, #365), al noreste de San Bernardino, donde el plano de 1911 ya pone el barrio de
 * Sarría, y el Circo (n.º 28, #366), el anillo de Puente Nuevo a Maderero. Ninguno sigue en el plano de 1911: los
 * dos viven solo en la época de 1889.
 *
 * Son **solo huella**, como la pista de El Paraíso (src/hitos/datos/hipodromo.js): prismas de 15 cm que siguen el
 * terreno vértice a vértice, con la forma que dibuja el plano de 1889 calzado al mosaico base (RMS 7,81 m dejando uno
 * fuera). Ninguna fuente consultada da la altura de las tribunas del hipódromo ni del graderío del circo, así que no
 * se levantan: el suelo de lo que el plano pinta de rosado (edificio) va en color de losa, y la pista y el ruedo, de
 * tierra. Las lecturas, con sus píxeles, están en docs/ocio-1889-georreferencia.json; lo que no tiene fuente queda en
 * `verificar`.
 */
import { METRO, rectanguloPx } from './marco.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti)'
const P36 = 'plano DCN de 1936 (el escaneo base)'
const PARROQUIA_ADENTRO = 'J. González Chacín, G. Torrealba Sanoja, R. Rodríguez Boades y R. Rangel Salazar, Parroquia adentro (Fundación para la Comunicación Popular CCS): https://igvsb.gob.ve/adminigvsb/pdf/pdf_1671731115.pdf'
const MACEDO = 'Juan Macedo, «El Paraíso: medio siglo de hipismo», Anécdotas Hípicas Venezolanas (2015): https://www.anecdotashipicas.com/TrabajosEspeciales/ElParaiso_MedioSiglo.htm'
const ESTIMULO = 'El Estímulo, «El viejo Nuevo Circo de Caracas»: https://elestimulo.com/el-viejo-nuevo-circo-de-caracas/'

export const ALTO_HUELLA_M = 0.15 // una losa a ras, como la pista de El Paraíso: lo justo para que el suelo no la tape
const TIERRA = 0xb39a72 // TONO.TIERRA de src/hitos/piezas.js (los datos no cargan las piezas)
const LOSA = 0xcbc3b0 // TONO.LOSA: el suelo de lo que el plano pinta como edificio, sin alzado
// lado máximo de cada cuadro de la huella: cada vértice toma su cota. El terreno cae unos 19 m a lo largo y hace lomo a
// lo ancho (unos 30 cm en el medio): con cuadros de 10 m de largo y todo el ancho, el suelo tapaba el centro de la pista
const PASO_M = 10

/** Un rectángulo del marco ([a0, a1] a lo largo del eje, [b0, b1] a su derecha) en cuadros de PASO_M o menos, en metros. */
function tramos([a0, a1], [b0, b1]) {
  const [n, m] = [a1 - a0, b1 - b0].map((l) => Math.max(1, Math.ceil(l / PASO_M)))
  const a = (i) => a0 + ((a1 - a0) * i) / n
  const b = (j) => b0 + ((b1 - b0) * j) / m
  return Array.from({ length: n * m }, (_, k) => {
    const [i, j] = [Math.floor(k / m), k % m]
    return [[a(i), b(j)], [a(i + 1), b(j)], [a(i + 1), b(j + 1)], [a(i), b(j + 1)]]
  })
}

/** De metros del marco de un hito a píxeles del mosaico. */
const aPixeles = ({ x, y, eje: [ux, uy] }) => ([a, b]) => [x + (a * ux - b * uy) / METRO, y + (a * uy + b * ux) / METRO]

// --- El Hipódromo (n.º 41): un rectángulo de doble línea con un cuerpo rosado en cada punta ---
/**
 * El centro es el de las cuatro esquinas leídas; el eje corre a lo largo, del extremo suroeste al noreste. Las
 * esquinas, en píxeles del mosaico: norte (12917, 6108), este (13019, 6178), sur (12643, 6681), oeste (12543, 6610).
 */
export const MARCO_HIPODROMO = Object.freeze({ x: 12780.5, y: 6394.3, eje: Object.freeze([0.598, -0.8015]) })
/** Largo y ancho totales, y el fondo de los dos cuerpos rosados de las puntas (m). */
export const MEDIDAS_HIPODROMO = Object.freeze({ largo: 313.5, ancho: 61.5, cuerpoNoreste: 24, cuerpoSuroeste: 30.5 })
const { largo: L, ancho: W, cuerpoNoreste: CNE, cuerpoSuroeste: CSO } = MEDIDAS_HIPODROMO
const recintoHipodromo = [rectanguloPx(MARCO_HIPODROMO, L, W)]
const anchoH = [-W / 2, W / 2]
/** Las tres franjas a lo largo: el cuerpo del suroeste, la pista y el cuerpo del noreste. */
export const FRANJAS_HIPODROMO = Object.freeze({
  suroeste: Object.freeze([-L / 2, -L / 2 + CSO]),
  pista: Object.freeze([-L / 2 + CSO, L / 2 - CNE]),
  noreste: Object.freeze([L / 2 - CNE, L / 2]),
})

export const hipodromo1889 = Object.freeze({
  // Nace en 1889 y muere en 1911: el plano de Mestre lo dibuja y lo rotula (41 «Hipódromo»); en el de Razetti ese
  // terreno ya es el damero de Sarría, con sus manzanas a lo largo del mismo eje.
  id: 'hipodromo-1889', nombre: 'Hipódromo', ...MARCO_HIPODROMO, nace: 3, muere: 4,
  // la huella se cruza a pie, como una plaza; reserva el rectángulo entero (casas y árboles)
  planta: recintoHipodromo, transitable: true, suprime: recintoHipodromo, sinArboles: recintoHipodromo,
  partes: [
    { tipo: 'prismas', poligonos: tramos(FRANJAS_HIPODROMO.pista, anchoH), alto: ALTO_HUELLA_M, color: TIERRA, sobreTerreno: true },
    { tipo: 'prismas', poligonos: [...tramos(FRANJAS_HIPODROMO.suroeste, anchoH), ...tramos(FRANJAS_HIPODROMO.noreste, anchoH)], alto: ALTO_HUELLA_M, color: LOSA, sobreTerreno: true },
  ],
  fuente: `${P89} (n.º 41 «Hipódromo» en la leyenda; un rectángulo de doble línea, de 313,5 × 61,5 m, con un cuerpo rosado de edificio en cada punta, al noreste de San Bernardino, con un camino que llega a su punta suroeste); ${P11} (el mismo terreno, rotulado «SARRIA», ya con manzanas a lo largo del mismo eje); ${PARROQUIA_ADENTRO} («en 1878, y de forma más organizada, ser construido el Hipódromo de Sarría, el cual contó con gradas para el público»); ${MACEDO} («Se ha dicho que hubo hipódromo en El Valle y en Sarría»)`,
  verificar: [
    'El nombre «de Sarría» es inferencia: el plano de 1889 solo dice «Hipódromo», y lo que lo ata a Sarría es que el plano de 1911 rotula «SARRIA» el mismo terreno. Parroquia adentro fecha en 1878 el Hipódromo de Sarría; Macedo (2015) dice que no tiene testimonio de él.',
    'Rectángulo y cuerpos leídos a ojo sobre el plano de 1889 calzado (0,5 m por píxel; calce con RMS de 7,81 m dejando uno fuera): 313,5 × 61,5 m, con cuerpos de 30,5 m en el suroeste y de 24 m en el noreste. No es mensura.',
    'No se levantan las tribunas ni las gradas: el plano pinta de rosado los dos cuerpos de las puntas, pero ninguna fuente da su altura ni su forma. Se dibuja su huella en color de losa; la pista, de tierra, es el espacio entre ellos que el plano deja en blanco.',
    'Fecha de cierre sin fuente: muere en 1911 porque el plano de Razetti ya pone ahí las manzanas de Sarría.',
    'La huella sigue el terreno de hoy (el DEM cae unos 19 m de punta a punta): una pista real estaría nivelada.',
  ],
})

// --- El Circo (n.º 28): un anillo con el ruedo al centro y un cuerpo que sale hacia la calle del norte ---
/** El centro del anillo; el eje corre a lo largo de la calle del norte (de Puente Nuevo a Maderero), hacia el este. */
export const MARCO_CIRCO = Object.freeze({ x: 7832.7, y: 8236, eje: Object.freeze([0.964, 0.265]) })
/** Radios del anillo (exterior) y del ruedo, y el cuerpo del norte: ancho a lo largo del eje, de b0 a b1 (m). */
export const MEDIDAS_CIRCO = Object.freeze({ radio: 22, ruedo: 10.5, cuerpo: Object.freeze({ a: -2, ancho: 23.5, b: Object.freeze([-24, -17]) }) })
const LADOS_CIRCO = 32
const circulo = (r) => Array.from({ length: LADOS_CIRCO }, (_, i) => [r * Math.cos((2 * Math.PI * i) / LADOS_CIRCO), r * Math.sin((2 * Math.PI * i) / LADOS_CIRCO)])
const [exterior, ruedo] = [circulo(MEDIDAS_CIRCO.radio), circulo(MEDIDAS_CIRCO.ruedo)]
const anillo = exterior.map((p, i) => [p, exterior[(i + 1) % LADOS_CIRCO], ruedo[(i + 1) % LADOS_CIRCO], ruedo[i]])
const { a: aCuerpo, ancho: anchoCuerpo, b: [b0Cuerpo, b1Cuerpo] } = MEDIDAS_CIRCO.cuerpo
const cuerpoNorte = [[aCuerpo - anchoCuerpo / 2, b0Cuerpo], [aCuerpo + anchoCuerpo / 2, b0Cuerpo], [aCuerpo + anchoCuerpo / 2, b1Cuerpo], [aCuerpo - anchoCuerpo / 2, b1Cuerpo]]
const recintoCirco = [exterior, cuerpoNorte].map((pol) => pol.map(aPixeles(MARCO_CIRCO)))

export const circoPuenteNuevo = Object.freeze({
  // Nace en 1889 y muere en 1911: inaugurado en 1880 (El Estímulo); el plano de Mestre lo dibuja (28 «Circo») y el
  // de Razetti ya no: en su lugar deja la cuadra sin el anillo.
  id: 'circo-puente-nuevo', nombre: 'Circo de Puente Nuevo', ...MARCO_CIRCO, nace: 3, muere: 4,
  planta: recintoCirco, transitable: true, suprime: recintoCirco, sinArboles: recintoCirco,
  partes: [
    { tipo: 'prismas', poligonos: [...anillo, cuerpoNorte], alto: ALTO_HUELLA_M, color: LOSA, sobreTerreno: true },
    { tipo: 'prismas', poligonos: [ruedo], alto: ALTO_HUELLA_M, color: TIERRA, sobreTerreno: true },
  ],
  fuente: `${P89} (n.º 28 «Circo» en la leyenda; un anillo rosado de unos 44 m de diámetro con el ruedo en blanco y un cuerpo que sale hacia la calle del norte, al este de la quebrada Caroata y al sur de la calle de Puente Nuevo a Maderero); ${P11} (la cuadra sin el anillo; el Circo Metropolitano, una cuadra al norte); ${P36} (la cuadra con un patio arbolado donde estuvo el anillo); ${ESTIMULO} («se construyó entre las esquinas de Puente Nuevo y Maderero el Circo Hipódromo, mejor conocido como el circo de Puente Nuevo, inaugurado el 19 de diciembre de 1880 por una sociedad privada»; el Metropolitano, «una cuadra más al norte del Circo Hipódromo que, con esta competencia, poco a poco comenzó su decadencia»); ${PARROQUIA_ADENTRO} («el Circo de Tablas de Maderero, en la actual esquina de Maderero»)`,
  verificar: [
    'Que el n.º 28 sea el circo de Puente Nuevo es inferencia: el plano solo dice «Circo», y lo identifica la coincidencia de esquinas con El Estímulo («entre las esquinas de Puente Nuevo y Maderero»).',
    'Anillo leído a ojo sobre el plano de 1889 calzado (RMS 7,81 m): 44 m de diámetro exterior y 21 m de ruedo; el cuerpo del norte, de 23,5 m sobre la calle. No es mensura.',
    'No se levanta el graderío: ninguna fuente consultada da su altura ni su número de tendidos. Parroquia adentro lo llama «Circo de Tablas»; El Estímulo publica una imagen rotulada «Circo Hipódromo de Maderero 1893», sin licencia declarada, que no se usó. Se dibuja la huella en color de losa y el ruedo, de tierra.',
    'Fecha de cierre sin fuente: El Estímulo dice que convivió «algunos años» con el Metropolitano (1896); muere en 1911 porque el plano de Razetti ya no lo dibuja.',
  ],
})

export const ocio1889 = Object.freeze([hipodromo1889, circoPuenteNuevo])
