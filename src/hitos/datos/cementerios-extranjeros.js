/**
 * Los cementerios Británico (1834) y Alemán (1853) de Quinta Crespo (#568): los dos camposantos de los no católicos,
 * uno frente al otro a los lados de la calle Oeste 18, al sur de la ciudad, cerca del Guaire.
 *
 * Cada uno es lo que dibujan los planos y nada más: un muro perimetral bajo y el suelo de césped que encierra, sin
 * tumbas, capilla ni portón, que ningún plano trae con medidas. Las lecturas de cada plano, con sus píxeles y sus
 * áreas, están en docs/cementerios-extranjeros-georreferencia.json:
 *
 * - El británico, en 1843, es el recinto que dibuja Jesurún alrededor de su q; en 1889 y 1911, el r de Razetti. En
 *   1936 el plano ya trae manzana edificada en su lugar, y no se dibuja.
 * - El alemán es el solar que el plano de 1936 deja libre al norte de la Oeste 18, con la muesca del muro norte que
 *   dibuja también Mestre en su b «Alemán». Va de 1889 a 1936; en 1946 ya no está (se demolió en 1941).
 *
 * Razetti cruza las letras (q «Ingleses» al norte, r «Alemanes» al sur). Se sigue a Mestre, a Jesurún, a la muesca
 * de 1936 y a la demolición de 1941: el dossier trae las razones.
 *
 * El marco: el eje es la Oeste 18 entre los dos recintos (6° al sur del este); a = metros sobre el eje, b = metros
 * a su derecha (el sur).
 */
import { aMetrosDelMarco, sueloDeCapa, CESPED, MAT_JARDIN } from './trazado-suelo.js'
import { METRO } from './marco.js'

const EJE = Object.freeze([0.9945, 0.1045])

/** El solar libre del norte de la Oeste 18 en el plano de 1936: el cementerio alemán. */
export const SOLAR_ALEMAN_PX = Object.freeze([[7908, 8919], [7964, 8932], [7963, 8943], [7992, 8948], [7994, 8937], [8029, 8943], [8008, 9025], [7998, 9027], [7990, 9050], [7884, 9040]])
/** El recinto de trazo grueso alrededor de la q de Jesurún, en 1843. */
export const RECINTO_BRITANICO_1843_PX = Object.freeze([[7895, 9063], [8105, 9100], [8060, 9425], [7840, 9390]])
/** El r de Razetti, al sur de la Oeste 18, con el escalón de su esquina noroeste. */
export const RECINTO_BRITANICO_1911_PX = Object.freeze([[7923, 9072], [8025, 9082], [8020, 9252], [7933, 9240], [7933, 9105], [7923, 9105]])

export const ALTO_MURO_M = 2.2 // estimado: una tapia de camposanto; ningún plano ni texto da la altura
export const ESPESOR_MURO_M = 0.5 // estimado: una tapia de mampostería o tierra pisada

/** Del sentido de giro del polígono: +1 si gira como las agujas del reloj en pantalla (y hacia abajo). */
const giro = (p) => Math.sign(p.reduce((s, [x, y], i) => { const [x1, y1] = p[(i + 1) % p.length]; return s + x * y1 - x1 * y }, 0))

/**
 * Los muros de un recinto: un trapecio por lado, en píxeles, entre el lado y su paralela a ESPESOR_MURO_M hacia
 * adentro. Las paralelas de dos lados vecinos se cortan en un vértice común (inglete): los muros se tocan sin
 * hueco y ninguno asoma fuera del recinto.
 */
export function murosDe(recinto) {
  const e = ESPESOR_MURO_M / METRO
  const s = giro(recinto)
  const n = recinto.length
  // la normal hacia adentro: con giro horario en pantalla (y hacia abajo), queda a la derecha del lado
  const normal = (a, b) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy); return [(-dy / l) * s, (dx / l) * s] }
  const interior = recinto.map((v, i) => {
    const [antes, despues] = [recinto[(i - 1 + n) % n], recinto[(i + 1) % n]]
    const [n0, n1] = [normal(antes, v), normal(v, despues)]
    // la bisectriz de las dos normales, alargada para que quede a `e` de los dos lados
    const [bx, by] = [n0[0] + n1[0], n0[1] + n1[1]]
    const k = e / (bx * n1[0] + by * n1[1])
    return [v[0] + bx * k, v[1] + by * k]
  })
  return recinto.map((a, i) => [a, recinto[(i + 1) % n], interior[(i + 1) % n], interior[i]])
}

/** Muros (prismas) y suelo de césped de un recinto, con la vida de su etapa. */
function partesDe(marco, recinto, vida = {}) {
  const aMetros = aMetrosDelMarco(marco)
  return [
    { tipo: 'prismas', ...vida, sobreTerreno: true, alto: ALTO_MURO_M, poligonos: murosDe(recinto).map((m) => m.map(aMetros)) },
    sueloDeCapa(marco, [[recinto.flat()]], { ...vida, color: CESPED, mat: MAT_JARDIN }),
  ]
}

const P43 = 'plano de Jesurún de 1843, facsímil de Müller i Stapler (NYPL, dominio público), leyenda q «Cementerio Britanico» (specs/auditoria-1843/leyenda.json), calzado al mosaico de 1936 (RMS LOO 12,41 m)'
const P89 = 'plano de Mestre de 1889 (BnF), b «Alemán» y c «Británico», calzado al mosaico de 1936 (RMS LOO 7,81 m)'
const P11 = 'plano de Razetti de 1911 (Princeton), leyenda «Cementerios»: q «Ingleses — O 18» y r «Alemanes — O 18», calzado al mosaico de 1936 (RMS LOO 6,89 m)'
const P36 = 'plano DCN de 1936 (el mosaico base): el solar libre con árboles rotulado «Quinta Crespo»'
const P46 = 'plano DCN de 1946 (archive.org, WCWdb_18051)'
const MANONGO = 'Yuleima Rodríguez, «Cementerio General del Sur: aproximación histórica…», Revista Mañongo 36 (Universidad de Carabobo, 2011), p. 185 («los primeros cementerios extranjeros en la ciudad, tal es el caso del camposanto inglés (1834) y el alemán (1853). Ambos se encontraban ubicados en los terrenos de lo que es actualmente Quinta Crespo»): https://servicio.bc.uc.edu.ve/postgrado/manongo36/art07.pdf'
const FAC = 'Fundación Arquitectura y Ciudad, «1941• Se demuele el Cementerio de los Alemanes, ubicado en Quinta Crespo» (14-5-2026) («construido en 1853 por una asociación de comerciantes alemanes», en «un terreno al sur de la ciudad, cercano al río Guaire, frente al cementerio inglés»; «en servicio hasta el 10 de julio de 1876»; demolido en 1941 por «el crecimiento de la ciudad hacia el sur y la afectación de los planes viales»): https://fundaayc.com/2026/05/14/1941-se-demuele-el-cementerio-de-los-alemanes-ubicado-en-quinta-crespo/'
const SATURDAY = '«New Chapel and Burial-Ground of the British Protestant Residents at Caracas», The Saturday Magazine n.º 147, 18-10-1834 (firmado «A Spectator», atribuido a Jane Porter), ficha del catálogo: https://ourheritage.ac.nz/items/show/10805'
const ATYR = 'All the Year Round, vol. XIV (1865–1866), p. 419 («The English burial-ground and the German are on the southern outskirts of the city»; «There is a chapel…»): https://djo.org.uk/all-the-year-round/volume-xiv/page-419.html'
const DOSSIER = 'lecturas en docs/cementerios-extranjeros-georreferencia.json'

const MURO = `Muro de ${ALTO_MURO_M} m de alto y ${ESPESOR_MURO_M} m de espesor, estimados: ningún plano ni texto los da. Sin portón: ningún plano dibuja la entrada, y no se inventa.`
const LETRAS = 'Razetti (1911) cruza las letras de Mestre (1889): pone los Ingleses al norte de la Oeste 18 y los Alemanes al sur. Se sigue a Mestre, a Jesurún (el británico de 1843 está al sur), a la muesca del muro norte que el plano de 1936 dibuja igual que Mestre en su b «Alemán» y a la demolición del alemán en 1941 (en 1936 seguía en pie, y el único recinto libre de ese plano es el del norte). Ninguna fuente escrita dice de qué lado de la calle estaba cada uno.'

const MARCO_ALEMAN = Object.freeze({ x: 7953, y: 8988, eje: EJE })
const solarAleman = [SOLAR_ALEMAN_PX.map((p) => [...p])]

export const cementerioAleman = Object.freeze({
  // Nace en 1889 (comprado en 1853; Mestre es el primer plano posterior) y muere en 1946 (demolido en 1941).
  id: 'cementerio-aleman', nombre: 'Cementerio Alemán', ...MARCO_ALEMAN, nace: 3, muere: 6,
  planta: murosDe(SOLAR_ALEMAN_PX), suprime: solarAleman, sueloPropio: solarAleman, sinArboles: solarAleman, solarCompleto: true,
  poligonoConcavo: true,
  partes: partesDe(MARCO_ALEMAN, SOLAR_ALEMAN_PX),
  fuente: `${P36}; ${P89}; ${P11}; ${P46} (el solar ya sin árboles); ${MANONGO}; ${FAC}; ${ATYR}; ${DOSSIER}`,
  verificar: [
    'La huella es el solar libre del plano de 1936 (3.350 m²), que es el plano base, llevada a 1889 y 1911. Mestre dibuja el b con la misma muesca en el muro norte (4.094 m²) y Razetti el q como un rectángulo (2.839 m², con el centro a 9,2 m del del solar). El calce de 1889 corre aquí todo unos 62 m al norte: su posición no se usa.',
    LETRAS,
    'Que el solar libre de 1936 sea todavía el cementerio es una inferencia: el plano no lo rotula (el «Quinta Crespo» es el nombre del sector), pero coincide con el b de Mestre y el q de Razetti, y el cementerio se demolió en 1941.',
    MURO,
    'Los cuatro árboles que el plano de 1936 dibuja en el solar no se levantan como tales: el modelo quita los árboles genéricos del recinto y deja el césped.',
  ],
})

const MARCO_BRITANICO = Object.freeze({ x: 7977, y: 9160, eje: EJE })
const recinto1843 = RECINTO_BRITANICO_1843_PX.map((p) => [...p])
const recinto1911 = RECINTO_BRITANICO_1911_PX.map((p) => [...p])
const ETAPAS_BRITANICO = Object.freeze([
  { nace: 2, muere: 3, recinto: recinto1843 },
  { nace: 3, muere: 5, recinto: recinto1911 },
])
const porEtapa = ETAPAS_BRITANICO.map(({ nace, muere, recinto }) => Object.freeze({ nace, muere, poligono: recinto }))

export const cementerioBritanico = Object.freeze({
  // Nace en 1843 (abierto en 1834; Jesurún lo rotula). Muere en 1936: el plano de 1936 ya trae manzana en su lugar.
  id: 'cementerio-britanico', nombre: 'Cementerio Británico', ...MARCO_BRITANICO, nace: 2, muere: 5,
  planta: [], // los muros van por etapa: el recinto de 1843 no es el de 1889
  plantaPorEpoca: ETAPAS_BRITANICO.map(({ nace, muere, recinto }) => ({ nace, muere, poligonos: murosDe(recinto), suprime: [recinto] })),
  suprimePorEpoca: porEtapa, sueloPropioPorEpoca: porEtapa, sinArbolesPorEpoca: porEtapa, solarCompleto: true,
  partes: ETAPAS_BRITANICO.flatMap(({ nace, muere, recinto }) => partesDe(MARCO_BRITANICO, recinto, { nace, muere })),
  fuente: `${P43}; ${P89}; ${P11}; ${P36} (en el lugar del r, manzana edificada); ${MANONGO}; ${SATURDAY}; ${ATYR}; ${FAC} (el alemán, «frente al cementerio inglés»); ${DOSSIER}`,
  verificar: [
    'En 1843 va el recinto de trazo grueso que Jesurún dibuja alrededor de la q (17.973 m², 132,5 × 181 m de caja), y en 1889 y 1911 el r de Razetti (3.858 m²). No se sabe si el recinto de 1843 era todo cementerio o un terreno cercado que lo contenía. El c de Mestre mide 2.233 m², pero el calce de 1889 lo corre unos 62 m al norte y no se puede poner en su lugar.',
    LETRAS,
    'El cuerpo rayado de unos 32 × 34 m que Jesurún pega al muro norte sería la capilla de 1834 que nombran The Saturday Magazine y All the Year Round, pero es grande para una capilla y ningún plano posterior la dibuja: no se levanta.',
    MURO,
    'Cuándo desapareció: el decreto del 10 de julio de 1876 prohíbe enterrar en él, Razetti lo dibuja todavía en 1911 y el plano de 1936 ya no. No se halló la fecha ni qué se hizo con las tumbas.',
  ],
})

export const CEMENTERIOS_EXTRANJEROS = Object.freeze([cementerioBritanico, cementerioAleman])
