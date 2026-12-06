/**
 * Los complejos industriales: naves, patios y corrales, no casas. Las huellas salen de los planos de época
 * ya calzados al mosaico de 1936 (fuentes/derivados/<año>/calzado.tif, el mismo TPS que documenta
 * tools/geo/gcp/calce-*.json), leídas sobre el marco local de cada hito. Lo que el plano no dibuja —alturas,
 * cubiertas, vanos, chimeneas— no se inventa: se declara en `verificar`.
 */
import { EJE_DAMERO, rectanguloPx } from './marco.js'

const P89 = 'plano de Mestre de 1889 (BnF), n.º 34 «Matadero», calzado al mosaico de 1936 (RMS LOO 7,81 m)'
const P11 = 'plano de Razetti de 1911 (Princeton), n.º 45 «Antiguo Matadero.—E. 8, esquina San Martín» (RMS LOO 6,89 m)'

// Recinto del matadero viejo, leído sobre Mestre calzado: 126 × 124 m con el eje del damero, centrado donde
// el plano de 1936 dibuja el Nuevo Circo (el circo de 1919 ocupa el mismo solar; nunca conviven).
const sanMartin = { x: 10355, y: 8246, eje: EJE_DAMERO }
const SM = { ancho: 126, fondo: 124, ala: 14, alaNorte: 13 }
const entreAlas = SM.ancho - 2 * SM.ala          // lo que corre la crujía del sur entre las dos laterales
const ladoA = (SM.ancho - SM.ala) / 2            // centro de las crujías este y oeste
const ladoB = (SM.fondo - SM.ala) / 2            // centro de la crujía del sur
const bNorte = -(SM.fondo - SM.alaNorte) / 2     // centro de lo construido sobre el lado norte
const recintoSanMartin = rectanguloPx(sanMartin, SM.ancho, SM.fondo)
const alasSanMartin = [
  rectanguloPx(sanMartin, SM.ala, SM.fondo, -ladoA, 0),
  rectanguloPx(sanMartin, SM.ala, SM.fondo, ladoA, 0),
  rectanguloPx(sanMartin, entreAlas, SM.ala, 0, ladoB),
  rectanguloPx(sanMartin, 40, 8, -8, ladoB - SM.ala / 2 - 4),
]
// 1889: el lado norte solo tiene un cuerpo suelto de 46 m. 1911: Razetti dibuja el anillo cerrado.
const cuerpoNorte1889 = rectanguloPx(sanMartin, 46, SM.alaNorte, -1, bNorte)
const alaNorte1911 = rectanguloPx(sanMartin, entreAlas, SM.alaNorte, 0, bNorte)

export const mataderoSanMartin = Object.freeze({
  id: 'matadero-san-martin', nombre: 'Matadero de San Martín', ...sanMartin, nace: 3, muere: 5,
  // las tres crujías que no cambian van en `planta`; lo del lado norte, por etapa
  planta: alasSanMartin,
  plantaPorEpoca: [
    { nace: 3, muere: 4, poligonos: [cuerpoNorte1889] },
    { nace: 4, muere: 5, poligonos: [alaNorte1911] },
  ],
  suprime: [recintoSanMartin], sinArboles: [recintoSanMartin], solarCompleto: true,
  fuente: `${P89}; ${P11}; demolición en 1916 y solar entre las esquinas San Martín, San Roque, San Mateo y Urdaneta: https://fundaayc.com/2016/04/11/1916-demolicion-del-matadero-de-san-martin/; ver docs/industria-integracion.md`,
  verificar: [
    'Recinto nominal de 126 × 124 m leído del dibujo de Mestre, no mensura catastral: el calce de 1889 tiene RMS LOO 7,81 m y el de 1911, 6,89 m.',
    'Los dos planos no coinciden: el centro de la mancha roja de Razetti cae en (10.319 · 8.243), unos 18 m al oeste del recinto leído en Mestre. Se tomó el de Mestre (1:5.000) para las dos épocas; el de Razetti es 1:10.000.',
    'Crujías de 13–14 m de ancho: el grosor que dibuja Mestre. Razetti las pinta de 23–27 m, pero colorea los edificios públicos en masa.',
    'Alturas, cubiertas, vanos y materiales son interpretativos. Ningún plano dibuja chimeneas: no se modela ninguna.',
    'Solo las crujías son colisión; el patio no. En 1889 a pie se entra por el norte, a los lados del cuerpo suelto. En 1911 el anillo cerrado que dibuja Razetti lo encierra y a pie no se llega: ningún plano dibuja portones ni pasajes, y no se inventan.',
    'Fecha de construcción sin verificar. Fundación Arquitectura y Ciudad solo documenta una refacción por decreto del 25 de junio de 1893 y la demolición de 1916.',
    'La crónica de la Cámara de Caracas sitúa el Nuevo Circo «al norte del antiguo Matadero»; los dos planos y Fundación Arquitectura y Ciudad (el matadero de San Martín, «demolido para la construcción del Nuevo Circo de Caracas») lo ponen en el mismo solar. Se siguió a los planos.',
  ],
  partes: [
    { tipo: 'mataderoSanMartin', anio: 1889, nace: 3, muere: 4 },
    { tipo: 'mataderoSanMartin', anio: 1911, nace: 4, muere: 5 },
  ],
})

// --- Matadero Público de El Empedrado (#362) --------------------------------------------------------
// Razetti 1911, n.º 42 «Matadero Público.—Empedrado.—S. 8», leído sobre el plano calzado: un recinto de puntos
// de 370 × 180 m con su eje a lo largo del ferrocarril, y adentro cinco manchas rojas: una nave larga, un
// cuerpo en L y tres cuerpos chicos. El origen es el centro del recinto.
const P11E = 'plano de Razetti de 1911 (Princeton), n.º 42 «Matadero Público.—Empedrado.—S. 8», calzado al mosaico de 1936 (RMS LOO 6,89 m)'
const FAC_EMPEDRADO = 'https://fundaayc.com/2016/02/29/1902-nuevo-matadero-de-caracas/'
const empedrado = { x: 3755, y: 8875.5, eje: [0.852, -0.524] }
/** Los cuerpos rojos de Razetti en el marco del recinto: [a, b, largo sobre el eje, ancho] en metros. */
export const CUERPOS_EMPEDRADO = Object.freeze({
  naveLarga: [-29, -12, 110, 33],
  pataL: [-132.5, 23, 51, 96],
  pieL: [-88.5, 59.5, 37, 23],
  cuerpoNorte: [109, -4.5, 16, 23],
  cuerpoSur: [115.5, 56, 21, 20],
  caseta: [-45, 30.5, 9, 9],
})
const plantaEmpedrado = Object.values(CUERPOS_EMPEDRADO).map(([a, b, largo, ancho]) => rectanguloPx(empedrado, largo, ancho, a, b))
const recintoEmpedrado = rectanguloPx(empedrado, 370, 180)

export const mataderoEmpedrado = Object.freeze({
  id: 'matadero-empedrado', nombre: 'Matadero Público de El Empedrado', ...empedrado, nace: 4, muere: 5,
  planta: plantaEmpedrado,
  suprime: [recintoEmpedrado], sinArboles: plantaEmpedrado,
  fuente: `${P11E}; en funcionamiento a mediados de 1902, proyecto de M. Castner y construcción de Carlos Johae: ${FAC_EMPEDRADO}; ver docs/industria-integracion.md`,
  verificar: [
    'Las seis piezas son las manchas rojas de Razetti, a escala 1:10.000: un error de dibujo de 1 mm son 10 m. El calce de 1911 tiene RMS LOO 6,89 m, pero en el borde oeste del plano tiene menos puntos de apoyo.',
    'El plano DCN de 1936 rotula «ANTIGUO MATADERO» un conjunto de naves rayadas unos 30 a 40 m al suroeste de lo que da el calce de 1911, más que el RMS del calce: no se corrige, porque en 1911 manda el plano de 1911.',
    'Fundación Arquitectura y Ciudad enumera siete edificios (mataderos de ganado mayor y de cerdos, talleres y administración, depósito clarificador, oficinas y habitaciones, sanitarios, plataformas y corrales). Razetti dibuja seis cuerpos: no se asigna un uso a cada uno.',
    'Alturas, cubiertas, vanos y materiales son interpretativos; el proyecto alemán era de una compañía de hormigón (Actien Gesellschaft für Beton und Monierbau), pero ninguna fuente describe las fachadas.',
    'Desde 1936 no se modela: el plano DCN dibuja las naves y el mapa de 1936 sale de ese plano. Ya cerrado, sus instalaciones fueron sede de la Administración de las Aguas de Caracas (sin fecha).',
  ],
  partes: [{ tipo: 'mataderoEmpedrado', cuerpos: CUERPOS_EMPEDRADO }],
})

// --- Cervecería Nacional (#363) ------------------------------------------------------------------------
// Razetti 1911, n.º 53 «Cervecería Nacional.—Av. E.—Puente Anauco á Paradero»: una mancha roja angosta al sur
// de la avenida Este, con el frente sobre la avenida, en la esquina que el plano de 1936 rotula «Cervecería».
const P11C = 'plano de Razetti de 1911 (Princeton), n.º 53 «Cervecería Nacional.—Av. E.—Puente Anauco á Paradero», calzado al mosaico de 1936 (RMS LOO 6,89 m)'
const cerveceria = { x: 12104, y: 7328.5, eje: [0.938, 0.347] }
export const CERVECERIA = Object.freeze({ frente: 24, fondo: 48 })
const plantaCerveceria = rectanguloPx(cerveceria, CERVECERIA.frente, CERVECERIA.fondo)

export const cerveceriaNacional = Object.freeze({
  id: 'cerveceria-nacional', nombre: 'Cervecería Nacional', ...cerveceria, nace: 4, muere: 5,
  planta: [plantaCerveceria], suprime: [plantaCerveceria], sinArboles: [plantaCerveceria],
  fuente: `${P11C}; fundada en 1893, Cervecería Caracas desde abril de 1925: https://bibliofep.fundacionempresaspolar.org/_custom/static/cronologia_hv/zoom/s19/1893-2.html; ver docs/industria-integracion.md`,
  verificar: [
    'La planta es la mancha roja n.º 53 de Razetti, de 24 × 48 m, a escala 1:10.000. El mismo plano pinta de rojo, sin número, un cuerpo al norte de la avenida: no es de la cervecería, sino la cochera de los Tranvías Eléctricos (tranvias-electricos-cochera, #570).',
    'Desde 1936 no se modela: la fábrica siguió en La Candelaria hasta 1965, pero el plano DCN no la rotula (el «Cervecería» de 1936 es el nombre de la esquina) y ninguna fuente fija qué edificios eran suyos cuando «llegó a ocupar toda la manzana».',
    'Alturas, cubiertas y vanos son interpretativos: las únicas vistas citadas (patio de la cisterna y salón de máquinas, 1894) no tienen licencia identificada.',
  ],
  partes: [{ tipo: 'cerveceriaNacional', ...CERVECERIA }],
})

export const industria = Object.freeze([mataderoSanMartin, mataderoEmpedrado, cerveceriaNacional])
