/**
 * La ficha de cada tranvía (#735): lógica pura. Dice que el coche y el movimiento son ilustrativos (sin horario).
 * En 1889, tracción animal sin pértiga; en 1911, eléctrico con pértiga. Fuentes con enlace.
 */
import { letreroDe } from './tiro.js'
import { LINEAS_SERVICIO, AÑOS, servicio } from './servicio.js'
import { TRANVIAS } from './movimiento.js'

export const ID_FICHA_TRANVIA = 'tranvia:'

export const lineaDeFicha = (id) => (typeof id === 'string' && id.startsWith(ID_FICHA_TRANVIA)
  ? id.slice(ID_FICHA_TRANVIA.length) : null)

const congelar = (v) => (v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

export const FUENTES_TRANVIAS = congelar({
  css: {
    nombre: 'Allen Morrison, «Los tranvías de Caracas»',
    corto: 'Morrison',
    url: 'https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html',
  },
  cs: {
    nombre: 'Allen Morrison, «Los tranvías de Caracas» (índice y fotos)',
    corto: 'Morrison',
    url: 'https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/cs.html',
  },
  cilento: {
    nombre: 'Alfredo Cilento-Sarli, Caminos de hierro en Venezuela, siglos XIX–XX',
    corto: 'Cilento',
    url: 'https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5',
  },
  fac1908: {
    nombre: 'Fundación Arquitectura y Ciudad, electrificación El Valle–Plaza Bolívar (1908)',
    corto: 'FAC, 1908',
    url: 'https://fundaayc.com/2014/11/18/1908-electrificacion-de-la-linea-el-valle-plaza-bolivar/',
  },
  plano1889: {
    nombre: 'Plano de Mestre (1889)',
    corto: 'plano de 1889',
    url: 'https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg',
  },
  plano1911: {
    nombre: 'Plano de Razetti (1911)',
    corto: 'plano de 1911',
    url: 'https://maps.princeton.edu/catalog/princeton-05741v14j',
  },
  plano1936: {
    nombre: 'Plano de la DCN (1936)',
    corto: 'plano de 1936',
    url: 'https://archive.org/details/WCWdb_18053',
  },
  plano1946: {
    nombre: 'Plano de la DCN (1946)',
    corto: 'plano de 1946',
    url: 'https://archive.org/details/WCWdb_18051',
  },
})

const CERTEZA = { documentada: 'documentada', dudosa: 'dudosa', inferida: 'inferida' }
const cortos = (claves) => [...new Set(claves.map((c) => FUENTES_TRANVIAS[c]?.corto ?? c))].join(', ')
const punto = (t) => (/[.»]$/.test(t) ? t : `${t}.`)
const fecha = (cual, f) => `${cual}: ${f.año}, fecha ${CERTEZA[f.certeza] ?? f.certeza} (${cortos(f.fuentes)}). ${punto(f.dice)}`

function lineaDe(linea) {
  const l = LINEAS_SERVICIO.find((x) => x.linea === linea)
  if (!l) throw new Error(`fichas de tranvías: no hay línea «${linea}»`)
  return l
}

/** El coche es el de la línea, no el del año elegido: la ficha sigue abierta al cambiar de época. */
function parrafoDelCoche({ linea, traccion }, corre) {
  const sujeto = corre ? 'Lo que ves es' : 'En los años en que corre, lo que ves es'
  if (traccion === 'animal') {
    const rotulo = letreroDe(linea) ? 'aquí lleva el nombre de la empresa' : 'este va sin rótulo, porque no consta de qué empresa era la línea'
    return `${sujeto} un coche abierto de cuatro bancos, tirado por dos caballos o mulas, sin pértiga ni catenaria `
      + '(la electrificación es de 1906–1908). Las dos empresas compraron coches a John Stephenson, de Nueva York. La forma '
      + 'sigue una foto de uno del Tranvía Bolívar frente a la estación del Ferrocarril Central, que reproduce Morrison; el '
      + 'tiro y el arnés, otra de la Plaza Bolívar, algo posterior. Las medidas están estimadas de esas fotos. Los colores son '
      + `ilustrativos, el rótulo del costado no se alcanza a leer en la foto (${rotulo}) y la gente es inventada.`
  }
  return `${sujeto} un coche eléctrico abierto, de ocho bancos, con pértiga. La forma y el rótulo siguen la foto de `
    + 'fábrica del n.º 35, pedido a J. G. Brill en 1909 y publicado en Brill Magazine en febrero de 1910, que reproduce '
    + 'Morrison. Las medidas están estimadas de esa foto. Los colores son ilustrativos: el azul y la madera vienen de una '
    + 'postal coloreada a mano. La gente es inventada, con ropa como la de las fotos de la línea. El hilo solo se dibuja '
    + 'donde una postal lo muestra; el plano marca la vía, no los postes. Si caminas por la ciudad, acércate a la vía '
    + 'para pararlo y subirte.'
}

function parrafoDelMovimiento() {
  return 'El movimiento y las velocidades son ilustrativos: no hay horario ni frecuencias con fuente. '
    + 'El coche va y vuelve por los rieles que dibuja el plano y entra y sale de la escena donde el plano deja de '
    + 'dibujar la línea. En 1889 va al paso de un animal; en 1911, más despacio que los trenes del sitio.'
}

function enlacesDe(l, fila) {
  const claves = [...fila.fuentes, ...l.nace.fuentes, ...l.muere.fuentes, 'cs']
  const vistas = new Set()
  return claves.map((c) => FUENTES_TRANVIAS[c]).filter((f) => f && !vistas.has(f.url) && vistas.add(f.url))
    .map((f) => ({ texto: f.nombre, href: f.url }))
}

export function contenidoDeTranvia(linea, epoca) {
  const l = lineaDe(linea)
  const año = AÑOS[epoca]
  if (!Number.isInteger(epoca) || año === undefined) throw new Error(`fichas de tranvías: no hay época ${epoca}`)
  const fila = servicio(linea, epoca)
  let cuando = `En ${año} no corre`
  if (fila.corre) cuando = `Hacia ${año}`
  const parrafo = (rotulo, texto) => ({ rotulo, texto, rige: true })
  const parrafos = [
    ...(fila.corre ? [] : [parrafo(`En ${año}`, fila.motivo)]),
    parrafo('Apertura y cierre', `${fecha('Apertura', l.nace)} ${fecha('Cierre', l.muere)}`),
    parrafo('El coche', parrafoDelCoche(l, fila.corre)),
    parrafo('El movimiento', parrafoDelMovimiento()),
  ]
  void TRANVIAS // documenta la composición en tests de modelos
  return {
    id: `${ID_FICHA_TRANVIA}${linea}`, epoca, año, existe: fila.corre, propia: true,
    titulo: l.nombre, cuando, nombres: [], parrafos, hoy: '', dudas: '',
    fuente: '', fotos: [], hayDeEpoca: false, enlaces: enlacesDe(l, fila),
  }
}
