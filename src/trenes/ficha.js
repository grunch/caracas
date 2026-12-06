/**
 * La ficha de cada tren (#554, T82.TREN.5): lógica pura. Con la línea y la época arma lo que muestra el panel de las
 * fichas (src/ficha-panel.js, `abrirPropia`), con la misma forma que `contenidoDeFicha` de src/fichas.js más
 * `rotulo` en cada párrafo y `enlaces` (las fuentes).
 *
 * Lo que dice sale de la tabla de servicio (src/trenes/servicio.js, copiada de docs/evidencias/rieles.json): la
 * apertura y el cierre con su certeza, por qué corre o no corre en la época y las contradicciones sin resolver. El
 * tren y su movimiento se dicen ilustrativos: un tren estándar de su época (src/trenes/modelos.js), no una máquina
 * concreta, y sin horario. Los enlaces de FUENTES_TRENES son los de rieles.json (tests/unit/trenes-ficha.test.js).
 *
 * Llega con la capa de los trenes, que viene con un import(): no entra en el JS de entrada.
 */
import { LINEAS_SERVICIO, AÑOS, servicio } from './servicio.js'
import { ELECTRIFICACION, traccion } from './modelos.js'
import { TRENES } from './movimiento.js'

/** El prefijo del id de la ficha de un tren: «tren:central». */
export const ID_FICHA_TREN = 'tren:'

/** La línea de un id de ficha de tren, o null si no es de un tren. */
export const lineaDeFicha = (id) => (typeof id === 'string' && id.startsWith(ID_FICHA_TREN) ? id.slice(ID_FICHA_TREN.length) : null)

const congelar = (v) => (v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/**
 * Las fuentes que usa la tabla de servicio, con el nombre con que las muestra la ficha y su forma corta (para las
 * contradicciones). La clave y el enlace son los de docs/evidencias/rieles.json.
 */
export const FUENTES_TRENES = congelar({
  css: { nombre: 'Allen Morrison, «Los tranvías de Caracas» (trata también el Central y el Gran Ferrocarril)', corto: 'Morrison', url: 'https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html' },
  lcs: { nombre: 'Allen Morrison, «El ferrocarril La Guaira–Caracas»', corto: 'Morrison', url: 'https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html' },
  dhv: { nombre: 'Diccionario de Historia de Venezuela (Fundación Empresas Polar), «Ferrocarriles»', corto: 'Diccionario de Historia de Venezuela', url: 'https://bibliofep.fundacionempresaspolar.org/dhv/entradas/f/ferrocarriles/' },
  cil: { nombre: 'Alfredo Cilento Sarli, Infraestructura petrolera y comunicaciones, siglos XIX y XX', corto: 'Cilento', url: 'https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf' },
  cil21: { nombre: 'Alfredo Cilento, Tribuna del Investigador (2021)', corto: 'Cilento, 2021', url: 'https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5' },
  f46: { nombre: 'Fundación Arquitectura y Ciudad (2020)', corto: 'Fundación Arquitectura y Ciudad, 2020', url: 'https://fundaayc.com/2020/10/page/5/' },
  fsr: { nombre: 'Fundación Arquitectura y Ciudad, sobre la estación Santa Rosa (2018)', corto: 'Fundación Arquitectura y Ciudad, 2018', url: 'https://fundaayc.com/2018/04/15/1959-se-demuele-la-estacion-santa-rosa/' },
  stiles49: { nombre: 'J. A. Stiles, informe fechado en Caracas en enero de 1949 (p. 780)', corto: 'Stiles, 1949', url: 'https://publications.gc.ca/collections/collection_2026/isde-ised/c12-54/C12-54-5-119-eng.pdf#page=28' },
  wen: { nombre: 'Wikipedia en inglés, «Great Venezuela Railway»', corto: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Venezuela_Railway' },
  wes: { nombre: 'Wikipedia en español, «Gran Ferrocarril de Venezuela»', corto: 'Wikipedia', url: 'https://es.wikipedia.org/wiki/Gran_Ferrocarril_de_Venezuela' },
  plano1889: { nombre: 'Plano de Mestre (1889)', corto: 'plano de 1889', url: 'https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg' },
  plano1911: { nombre: 'Plano de Razetti (1911)', corto: 'plano de 1911', url: 'https://maps.princeton.edu/catalog/princeton-05741v14j' },
  plano1936: { nombre: 'Plano de la DCN (1936)', corto: 'plano de 1936', url: 'https://archive.org/details/WCWdb_18053' },
  plano1946: { nombre: 'Plano de la DCN (1946)', corto: 'plano de 1946', url: 'https://archive.org/details/WCWdb_18051' },
  gfv1891: { nombre: 'Informe del Gran Ferrocarril de Venezuela al MOP, 15 de mayo de 1891 (Estadística del Estado Miranda, pp. 268–272; no cotejado)', corto: 'informe de 1891', url: 'https://es.scribd.com/document/844582373/Estadistica-del-estado-Miranda' },
  eng1909: { nombre: '«The Railways of Venezuela», The Engineer, 26 de noviembre de 1909, pp. 545–546', corto: 'The Engineer, 1909', url: 'https://graces-guide-s3-live.s3.amazonaws.com/gracesguide/a/a1/Er19091126.pdf#page=2' },
  bpau1913: { nombre: 'Bulletin of the Pan American Union, septiembre de 1913, pp. 391–392', corto: 'Bulletin of the Pan American Union, 1913', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Bulletin_of_the_Pan_American_Union_1913-09-_Vol_37_Iss_3_%28IA_sim_bulletin-of-the-pan-american-union_1913-09_37_3%29.pdf#page=85' },
  perri04: { nombre: 'Gianfranco Perri, «Historia y actualidad de los túneles en Venezuela» (2004), p. 3', corto: 'Perri, 2004', url: 'https://gianfrancoperri.com/wp-content/uploads/2025/06/82-2004-historia-y-actualidad-de-los-tuneles-en-venezuela.pdf#page=3' },
})

/** Cómo se ve cada tren: estándar de su época (src/trenes/modelos.js), sin la cuenta de coches (sale de TRENES). */
const ASPECTO = congelar({
  'la-guaira': {
    vapor: 'una locomotora tanque de vapor chica, inglesa, de los años 1880, sin ténder, con chimenea alta y cabina abierta',
    electrica: 'una locomotora eléctrica genérica, de caja alargada con pantógrafo y sin chimenea',
    coches: 'coches cortos de madera con techo curvo',
  },
  central: {
    vapor: 'una locomotora tanque de vapor chica, con el tanque sobre la caldera y de otro color que la de La Guaira',
    coches: 'coches cortos',
  },
  'gran-ferrocarril': {
    vapor: 'una locomotora de vapor alemana de los años 1890, con ténder, caldera larga y cabina cerrada',
    coches: 'coches largos de costados rectos sobre bogies',
  },
})

const NUMEROS = ['ningún', 'un', 'dos', 'tres', 'cuatro', 'cinco']
const CERTEZA = { documentada: 'documentada', dudosa: 'dudosa', inferida: 'inferida' }

const cortos = (claves) => [...new Set(claves.map((c) => FUENTES_TRENES[c]?.corto ?? c))].join(', ')
const punto = (t) => (/[.»]$/.test(t) ? t : `${t}.`)
const fecha = (cual, f) => `${cual}: ${f.año}, fecha ${CERTEZA[f.certeza] ?? f.certeza} (${cortos(f.fuentes)}). ${punto(f.dice)}`

function lineaDe(linea) {
  const l = LINEAS_SERVICIO.find((x) => x.linea === linea)
  if (!l) throw new Error(`fichas de trenes: no hay línea «${linea}»`)
  return l
}

/** Qué tren se ve y que es ilustrativo; en La Guaira, además, la electrificación de 1928 con su fuente. */
function parrafoDelTren(linea, año, corre) {
  const aspecto = ASPECTO[linea]
  const motor = aspecto[traccion(linea, año)] ?? aspecto.vapor
  const coches = TRENES[linea].vehiculos.filter((v) => v.tipo === 'coche').length
  const sujeto = corre ? 'Lo que ves es' : 'En los años en que corre, lo que ves es'
  let texto = `${sujeto} ${motor}, con ${NUMEROS[coches] ?? coches} ${aspecto.coches}. Es ilustrativo: un tren estándar de su época, `
    + 'no una máquina concreta; las medidas, las proporciones y los colores no tienen fuente.'
  const electrica = ELECTRIFICACION[linea]
  if (electrica) {
    texto += año >= electrica.año
      ? ` La línea va electrificada desde ${electrica.año}: «El servicio eléctrico en la línea comenzó a operar el 9 abril 1928 y fue oficialmente inaugurado el 1 de mayo» (Allen Morrison). La eléctrica no copia ninguna máquina: solo sigue las proporciones de las de su época.`
      : ` La línea se electrificó en ${electrica.año} (Allen Morrison): desde 1936 ves una locomotora eléctrica.`
  }
  return texto
}

function parrafoDelMovimiento(linea, año) {
  const paradas = linea === 'gran-ferrocarril' && año >= 1911 ? 'para en su estación y en Palo Grande' : 'para en su estación'
  const tunel = linea === 'gran-ferrocarril' && año >= 1911 ? ' Bajo El Calvario va por el túnel, que no se ve.' : ''
  return 'El movimiento, las paradas y las velocidades son ilustrativos: no hay horario ni frecuencias con fuente. '
    + `El tren va y viene por la vía que dibuja el plano, ${paradas} y entra y sale de la escena donde el plano deja de `
    + `dibujar la vía.${tunel}`
}

/** Las fuentes de la ficha, sin repetir, en el orden en que aparecen. */
function enlacesDe(l, fila) {
  const claves = [
    ...fila.fuentes, ...l.nace.fuentes, ...l.muere.fuentes,
    ...l.contradicciones.flatMap((c) => c.afirmaciones.map((a) => a.fuente)),
  ]
  const urls = claves.filter((c) => FUENTES_TRENES[c]).map((c) => FUENTES_TRENES[c])
  const electrica = ELECTRIFICACION[l.linea]
  const todas = electrica ? [...urls, { nombre: FUENTES_TRENES.lcs.nombre, url: electrica.fuente }] : urls
  const vistas = new Set()
  return todas.filter((f) => !vistas.has(f.url) && vistas.add(f.url)).map((f) => ({ texto: f.nombre, href: f.url }))
}

/**
 * La ficha del tren de `linea` en la época `epoca` (índice de AÑOS). Devuelve
 *   { id, epoca, año, existe, propia, titulo, cuando, nombres, parrafos: [{ rotulo, texto, rige }], hoy, dudas,
 *     fuente, fotos, hayDeEpoca, enlaces: [{ texto, href }] }
 */
export function contenidoDeTren(linea, epoca) {
  const l = lineaDe(linea)
  const año = AÑOS[epoca]
  if (!Number.isInteger(epoca) || año === undefined) throw new Error(`fichas de trenes: no hay época ${epoca}`)
  const fila = servicio(linea, epoca)
  let cuando = `En ${año} no corre`
  if (fila.corre) cuando = fila.probable ? `En ${año}: reconstrucción probable` : `Hacia ${año}`
  const parrafo = (rotulo, texto) => ({ rotulo, texto, rige: true })
  const parrafos = [
    ...(fila.corre && !fila.probable ? [] : [parrafo(`En ${año}`, fila.motivo)]),
    parrafo('Apertura y cierre', `${fecha('Apertura', l.nace)} ${fecha('Cierre', l.muere)}`),
    parrafo('El tren', parrafoDelTren(linea, año, fila.corre)),
    parrafo('El movimiento', parrafoDelMovimiento(linea, año)),
  ]
  const dudas = l.contradicciones.map((c) => `${c.asunto} — ${c.afirmaciones.map((a) => `${a.dice} (${cortos([a.fuente])})`).join(' · ')}.`)
  return {
    id: `${ID_FICHA_TREN}${linea}`, epoca, año, existe: fila.corre, propia: true,
    titulo: l.nombre, cuando, nombres: [], parrafos, hoy: '',
    dudas: dudas.length ? `Sin resolver. ${dudas.join(' ')}` : '',
    fuente: '', fotos: [], hayDeEpoca: false, enlaces: enlacesDe(l, fila),
  }
}
