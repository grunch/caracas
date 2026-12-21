/**
 * Los triángulos de techo de una época, como los dibuja el visor (fase 6 de specs/08, T33j.6a). Reproduce en CPU lo
 * que hace el shader con la geometría de src/ciudad.js (extruirTechos): las casas en pie en la época, la altura con
 * los pisos de esa época (aHistoria) y el terreno del ancla de la casa; sin los aleros que la fachada de pretil
 * esconde. Es el método de T33j.1l (specs/auditoria-1772/cruces-cubiertas-3d.md), hecho módulo. No lee el GPU.
 */
import { createHash } from 'node:crypto'
import { extruirTechos, historiaEnEpoca } from '../src/ciudad.js'
import { CUBIERTA } from '../src/techos.js'
import { AÑOS_DE_EPOCA } from '../src/fichas.js'
import { epocasEnPie } from '../src/vida.js'

const DE_TECHO = [CUBIERTA.TEJA, CUBIERTA.AZOTEA, CUBIERTA.ZINC, CUBIERTA.ALERO]
const DE_PRETIL = [1, 2, 3]   // republicano, guzmancista, ecléctico: el shader quita el alero (conPretil)
const CUMBRE_M = 1e-3          // aTecho.t a menos de esto: el vértice está en la cumbrera

const clave = (x, z) => `${Math.fround(x)},${Math.fround(z)}`

/**
 * {ancla → [{techo, enPie}]}: el centroide de la huella en metros, como leerCasas en src/ciudad.js, y las casas que
 * lo tienen con la máscara de las épocas en que están en pie (epocasEnPie).
 *
 * Un ancla puede ser de más de una casa si sus vidas no se solapan: un hito grande retira su manzana solo en las
 * épocas en que la pisa (specs/13, R13), y si en una época posterior ya no la pisa, la manzana vuelve y sus casas,
 * generadas con la misma semilla, salen idénticas (V1772-36861-0-0, que el cementerio Británico retira en 1843 y
 * no en 1889). El formato de la vida (un tramo [nace, muere)) no tiene hueco, así que van como dos techos. Dos
 * casas con el mismo ancla en pie en una misma época sí son un error.
 */
function techosPorAncla({ vertices, techos, vida }, coords) {
  const ids = new Map()
  for (let t = 0; t < techos.length; t += 4) {
    const [inicio, n] = [techos[t], techos[t + 1]]
    let x = 0, z = 0
    for (let k = 0; k < n; k++) {
      const p = coords.aMundo(vertices[(inicio + k) * 2], vertices[(inicio + k) * 2 + 1])
      x += p.x / n
      z += p.z / n
    }
    const k = clave(x, z)
    const casa = { techo: t / 4, enPie: epocasEnPie(vida[t / 4]) }
    const otra = ids.get(k)?.find((o) => o.enPie & casa.enPie)
    if (otra) throw new Error(`cubiertas: dos casas con el mismo ancla (techos ${otra.techo} y ${casa.techo})`)
    ids.set(k, [...(ids.get(k) ?? []), casa])
  }
  return ids
}

/** El techo de ese ancla en pie en la época, o undefined. */
const techoEn = (casas, epoca) => casas?.find((c) => (c.enPie >> epoca) & 1)?.techo

/**
 * La geometría de techos de toda la ciudad (extruirTechos) y el id de casa de cada ancla: no depende de la época, así
 * que para sacar varias épocas se prepara una vez y se pasa como `preparada`.
 */
export function prepararCubiertas(datos, coords) {
  return { ids: techosPorAncla(datos, coords), g: extruirTechos(datos, coords) }
}

/**
 * {triangulos: [{techo, tipo, cumbre: [bool × 3], puntos: [[px, py, y] × 3]}]} de la época `epoca`: x y z del mundo
 * llevados a píxeles del plano (coords.aPixel), y en metros sobre la referencia del relieve (`altura(x, z)`).
 */
export function cubiertasDeEpoca(datos, coords, { epoca, altura, preparada = prepararCubiertas(datos, coords) }) {
  const { ids, g } = preparada
  const triangulos = []
  for (let j = 0; j < g.indices.length; j += 3) {
    const vs = [g.indices[j], g.indices[j + 1], g.indices[j + 2]]
    const v = vs[0]
    const [nace, muere, tipo] = [g.vidas[v * 2], g.vidas[v * 2 + 1], g.cubiertas[v * 4 + 3]]
    if (nace > epoca || (muere && muere <= epoca) || !DE_TECHO.includes(tipo % 8)) continue
    const h = historiaEnEpoca([g.historias[v * 2], g.historias[v * 2 + 1], g.info[v * 4 + 3] >> 8], epoca)
    if ((tipo === CUBIERTA.ALERO || tipo >= CUBIERTA.VOLADA) && DE_PRETIL.includes(h.estilo)) continue
    const [ax, az] = [g.anclas[v * 2], g.anclas[v * 2 + 1]]
    const techo = techoEn(ids.get(clave(ax, az)), epoca)
    if (techo === undefined) throw new Error('cubiertas: un vértice con un ancla que no es de ninguna casa')
    const suelo = altura(ax, az)
    const puntos = vs.map((i) => {
      const { px, py } = coords.aPixel(g.posiciones[i * 3], g.posiciones[i * 3 + 2])
      const y = (g.posiciones[i * 3 + 1] * h.pisos) / (g.info[i * 4 + 3] & 255) + suelo
      return [px, py, y]
    })
    triangulos.push({ techo, tipo, cumbre: vs.map((i) => Math.abs(g.cubiertas[i * 4 + 1]) < CUMBRE_M), puntos })
  }
  return { triangulos }
}

/**
 * La procedencia de las huellas: sha256 de los vértices (Float32) y de [primer vértice, cuántos] de cada techo (Uint32,
 * little endian), lo mismo que tools/geo/cierre_fase6.py (huellas_sha256) calcula sobre la ciudad que mide.
 */
export function huellasSha256({ vertices, techos }) {
  const inicios = new Uint32Array(techos.length / 2)
  for (let t = 0; t < techos.length / 4; t++) [inicios[t * 2], inicios[t * 2 + 1]] = [techos[t * 4], techos[t * 4 + 1]]
  const vista = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)
  return createHash('sha256').update(vista(Float32Array.from(vertices))).update(vista(inicios)).digest('hex')
}

const CARPETA = 'fuentes/derivados/epocas'
const EPOCA_POR_OMISION = 1772   // la de la puerta de la fase 6 de specs/08, que llama sin --epoca
const salidaDe = (año) => `${CARPETA}/cubiertas-${año}.json`
// El paquete incorpora las casas nuevas de1946; historiaEnEpoca conserva el último estilo.
const ULTIMA_COMPLETA = 1946
const pedido = (año, salida = salidaDe(año)) => ({ epoca: AÑOS_DE_EPOCA.indexOf(año), año, salida })

/**
 * Qué épocas saca tools/cubiertas.mjs y adónde, de sus argumentos: [{epoca (índice), año, salida}].
 * Sin `--epoca` es 1772, como siempre; `--epoca <año> [salida]` una época; `--todas`, cada una en su ruta por año.
 */
export function pedidoDeCubiertas(args) {
  let año = null, todas = false
  const rutas = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--todas') todas = true
    else if (a === '--epoca' || a.startsWith('--epoca=')) {
      const valor = a === '--epoca' ? args[++i] : a.slice('--epoca='.length)
      if (!valor) throw new Error('cubiertas: --epoca necesita un año')
      año = Number(valor)
      if (!AÑOS_DE_EPOCA.includes(año)) throw new Error(`cubiertas: ${valor} no es una época (${AÑOS_DE_EPOCA.join(', ')})`)
      if (año > ULTIMA_COMPLETA) throw new Error(`cubiertas: ${valor} es una vista parcial sobre ${ULTIMA_COMPLETA}: sus cubiertas son las de ${ULTIMA_COMPLETA}`)
    } else if (a.startsWith('--')) throw new Error(`cubiertas: no conozco ${a}`)
    else rutas.push(a)
  }
  if (rutas.length > 1) throw new Error(`cubiertas: argumentos de más (${rutas.join(' ')}): una sola salida`)
  if (todas) {
    if (rutas.length || año !== null) throw new Error('cubiertas: --todas escribe cada época en su ruta por año; sin --epoca ni salida')
    return AÑOS_DE_EPOCA.filter((a) => a <= ULTIMA_COMPLETA).map((a) => pedido(a))
  }
  return [pedido(año ?? EPOCA_POR_OMISION, rutas[0])]
}
