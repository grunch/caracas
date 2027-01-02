/**
 * El tranvía eléctrico de cerca: las mallas de Blender (modelo/malla.js) en lugar del modelo sencillo de modelos.js. Cada
 * nivel baja la primera vez que un coche queda a esa distancia; si falla, se queda el sencillo y se vuelve a pedir al rato.
 */
import { Group, InstancedBufferAttribute, InstancedMesh, PlaneGeometry } from 'three'
import { cargarNivel, MALLAS } from './modelo/malla.js'
import { NUMEROS } from './modelo/datos.js'
import { crearMaterialCalle, crearMaterialDetalle } from './material-detalle.js'

/** Hasta cuántos metros se ve cada versión, con la lente de siempre. */
export const RADIOS = Object.freeze({ completo: Object.freeze({ cerca: 34, media: 190 }), liviano: Object.freeze({ cerca: 11, media: 80 }) })
const HOLGURA = 1.15
const LENTE = 35
const REINTENTO_MS = 15000
const CUPO = 24 // coches a la vez: los de una época y los que se van en el cambio
const CALLE_M = Object.freeze([17, 13])

export function nivelPara(metros, ahora, liviano) {
  const { cerca, media } = RADIOS[liviano ? 'liviano' : 'completo']
  if (metros < cerca * (ahora === 'cerca' ? HOLGURA : 1)) return 'cerca'
  return metros < media * (ahora ? HOLGURA : 1) ? 'media' : null
}

const tangente = (grados) => Math.tan((grados * Math.PI) / 360)
/** Los metros que equivalen a esa distancia con la lente de la ciudad. */
export const metrosVistos = (camara, p) => (Math.hypot(camara.position.x - p.x, camara.position.y - p.y, camara.position.z - p.z) * tangente(camara.fov)) / (camara.zoom * tangente(LENTE))

export function crearDetalle({ U = {}, liviano = false, pedirCuadro = () => {}, cargar = cargarNivel }) {
  const grupo = new Group()
  grupo.name = 'tranvias-detalle'
  const niveles = new Map() // nivel → 'bajando' (o a la espera de reintentar) o { nombre: malla }
  const pedidos = new Map() // ruta → el nivel que pidió
  let material = null
  let calle = null

  function instanciar(geometria, mat, nombre) {
    geometria.setAttribute('aTren', new InstancedBufferAttribute(new Float32Array(CUPO * 3), 3))
    const malla = new InstancedMesh(geometria, mat, CUPO)
    Object.assign(malla, { name: `tranvía ${nombre}`, count: 0, visible: false, frustumCulled: false })
    grupo.add(malla)
    return malla
  }

  function pedir(nivel) {
    if (niveles.has(nivel)) return
    niveles.set(nivel, 'bajando')
    cargar(nivel).then((geometrias) => {
      material ??= crearMaterialDetalle(U)
      calle ??= instanciar(new PlaneGeometry(...CALLE_M).rotateX(-Math.PI / 2).translate(0, 0.05, 0), crearMaterialCalle(U), 'sombra')
      niveles.set(nivel, Object.fromEntries(Object.entries(geometrias).map(([n, g]) => [n, instanciar(g, material, `${nivel} ${n}`)])))
      pedirCuadro(2)
    }).catch((e) => {
      console.warn(`tranvía de cerca: ${e.message}`)
      setTimeout(() => niveles.delete(nivel), REINTENTO_MS)
    })
  }
  const lista = (nivel) => (typeof niveles.get(nivel) === 'object' ? nivel : null)
  const mallas = () => [calle, ...[...niveles.values()].flatMap((n) => (typeof n === 'object' ? Object.values(n) : []))].filter(Boolean)

  function agregar(malla, matriz, opacidad, plaza, andado) {
    if (malla.count >= CUPO || opacidad <= 0) return
    malla.setMatrixAt(malla.count, matriz)
    malla.geometry.attributes.aTren.setXYZ(malla.count, opacidad, plaza, andado)
    malla.count++
  }

  function empezar() {
    for (const m of mallas()) m.count = 0
  }

  /**
   * Un coche de este cuadro. `opacidad`: la del coche; `frente`: la de lo que se invierte en los extremos. Devuelve qué
   * versión se dibuja, o null si sigue la sencilla.
   */
  function poner({ ruta, numero, matriz, metros, opacidad, frente, plaza, andado }) {
    const quiere = nivelPara(metros, pedidos.get(ruta), liviano)
    pedidos.set(ruta, quiere)
    if (!quiere) return null
    pedir('media') // primero la que pesa poco
    if (quiere === 'cerca') pedir('cerca')
    const nivel = quiere === 'cerca' ? lista('cerca') ?? lista('media') : lista('media') ?? lista('cerca')
    if (!nivel) return null
    const de = niveles.get(nivel)
    agregar(de[MALLAS[0]], matriz, opacidad, plaza, andado)
    agregar(de[MALLAS[1]], matriz, frente, plaza, andado)
    const n = de[`N${NUMEROS[numero % NUMEROS.length]}`]
    if (n) agregar(n, matriz, opacidad, plaza, andado)
    agregar(calle, matriz, opacidad, plaza, andado)
    return nivel
  }

  function terminar() {
    for (const m of mallas()) {
      m.visible = m.count > 0
      if (!m.visible) continue
      m.instanceMatrix.needsUpdate = true
      m.geometry.attributes.aTren.needsUpdate = true
    }
  }

  /** Si ya hay un coche con asientos que mostrar; si no, lo pide. */
  function listo() {
    if (lista('media') || lista('cerca')) return true
    pedir('media')
    return false
  }

  return { grupo, empezar, poner, terminar, listo }
}
