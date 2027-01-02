/**
 * Los tranvías de cerca: las mallas de Blender (modelo/malla.js, malla-1889.js) en lugar del modelo sencillo de modelos.js. Cada
 * nivel baja la primera vez que un coche queda a esa distancia; si falla, se queda el sencillo y se vuelve a pedir al rato.
 */
import { Group, InstancedBufferAttribute, InstancedMesh, PlaneGeometry } from 'three'
import { cargarNivel, MALLAS } from './modelo/malla.js'
import { NUMEROS } from './modelo/datos.js'
import { cargarNivel1889, texturaDeHuesos } from './modelo/malla-1889.js'
import { crearMaterialCalle, crearMaterialDetalle } from './material-detalle.js'
import { DE_CABALLOS, ELECTRICO, TIRO } from './formas.js'

/** Hasta cuántos metros se ve cada versión, con la lente de siempre. */
export const RADIOS = Object.freeze({ completo: Object.freeze({ cerca: 34, media: 190 }), liviano: Object.freeze({ cerca: 11, media: 80 }) })
const HOLGURA = 1.15
const LENTE = 35
const REINTENTO_MS = 15000
const CUPO = 24 // coches a la vez: los de una época y los que se van en el cambio
const CALLE_M = Object.freeze([17, 13])

/** Lo propio de cada tracción: su descarga, sus medidas y el rótulo de cada coche. */
const MODELOS = Object.freeze({
  electrico: { nombre: 'tranvía', cargar: cargarNivel, forma: ELECTRICO, rotulo: (n) => `N${NUMEROS[n % NUMEROS.length]}` },
  animal: { nombre: 'tranvía de caballos', cargar: cargarNivel1889, forma: DE_CABALLOS, rotulo: (n) => `N${n}` },
})

export function nivelPara(metros, ahora, liviano) {
  const { cerca, media } = RADIOS[liviano ? 'liviano' : 'completo']
  if (metros < cerca * (ahora === 'cerca' ? HOLGURA : 1)) return 'cerca'
  return metros < media * (ahora ? HOLGURA : 1) ? 'media' : null
}

const tangente = (grados) => Math.tan((grados * Math.PI) / 360)
/** Los metros que equivalen a esa distancia con la lente de la ciudad. */
export const metrosVistos = (camara, p) => (Math.hypot(camara.position.x - p.x, camara.position.y - p.y, camara.position.z - p.z) * tangente(camara.fov)) / (camara.zoom * tangente(LENTE))

export function crearDetalle({ U = {}, liviano = false, pedirCuadro = () => {}, cargar = (nivel, modelo) => MODELOS[modelo].cargar(nivel) }) {
  const grupo = new Group()
  grupo.name = 'tranvias-detalle'
  const niveles = new Map() // modelo y nivel → 'bajando' (o a la espera de reintentar) o { nombre: malla }
  const pedidos = new Map() // ruta → el nivel que pidió
  const comunes = new Map() // modelo → lo que comparten sus niveles: los materiales y la sombra en la calle

  function instanciar(geometria, mat, nombre) {
    geometria.setAttribute('aTren', new InstancedBufferAttribute(new Float32Array(CUPO * 4), 4))
    const malla = new InstancedMesh(geometria, mat, CUPO)
    Object.assign(malla, { name: nombre, count: 0, visible: false, frustumCulled: false })
    grupo.add(malla)
    return malla
  }
  const sombra = (forma, nombre) => instanciar(new PlaneGeometry(...CALLE_M).rotateX(-Math.PI / 2).translate(0, 0.05, 0), crearMaterialCalle(U, forma), nombre)

  function comunesDe(modelo, tiro) {
    if (!comunes.has(modelo)) {
      const { nombre, forma } = MODELOS[modelo]
      const delTiro = tiro && { materialTiro: crearMaterialDetalle(U, TIRO, texturaDeHuesos(tiro.userData.huesos)), calleTiro: sombra(TIRO, `${nombre} sombra del tiro`) }
      comunes.set(modelo, { material: crearMaterialDetalle(U, forma), calle: sombra(forma, `${nombre} sombra`), ...delTiro })
    }
    return comunes.get(modelo)
  }

  function pedir(nivel, modelo) {
    const clave = `${modelo} ${nivel}`
    if (niveles.has(clave)) return
    niveles.set(clave, 'bajando')
    cargar(nivel, modelo).then((geometrias) => {
      const { material, materialTiro } = comunesDe(modelo, geometrias.Tiro)
      niveles.set(clave, Object.fromEntries(Object.entries(geometrias)
        .map(([n, g]) => [n, instanciar(g, n === 'Tiro' ? materialTiro : material, `${MODELOS[modelo].nombre} ${nivel} ${n}`)])))
      pedirCuadro(2)
    }).catch((e) => {
      console.warn(`tranvía de cerca: ${e.message}`)
      setTimeout(() => niveles.delete(clave), REINTENTO_MS)
    })
  }
  const lista = (nivel, modelo) => (typeof niveles.get(`${modelo} ${nivel}`) === 'object' ? niveles.get(`${modelo} ${nivel}`) : null)
  const mallas = () => [
    ...[...comunes.values()].flatMap(({ calle, calleTiro }) => [calle, calleTiro]),
    ...[...niveles.values()].flatMap((n) => (typeof n === 'object' ? Object.values(n) : [])),
  ].filter(Boolean)

  function agregar(malla, matriz, opacidad, plaza, andado, marcha = 1) {
    if (malla.count >= CUPO || opacidad <= 0) return
    malla.setMatrixAt(malla.count, matriz)
    malla.geometry.attributes.aTren.setXYZW(malla.count, opacidad, plaza, andado, marcha)
    malla.count++
  }

  function empezar() {
    for (const m of mallas()) m.count = 0
  }

  /**
   * Un coche de este cuadro. `opacidad`: la del coche; `frente`: la de lo que se invierte en los extremos; `tiro`: los
   * caballos, { matriz, andado, marcha }, con el letrero en `numero`. Devuelve qué versión se dibuja, o null si sigue la
   * sencilla.
   */
  function poner({ modelo = 'electrico', ruta, numero, matriz, metros, opacidad, frente, plaza, andado, tiro = null }) {
    const quiere = nivelPara(metros, pedidos.get(ruta), liviano)
    pedidos.set(ruta, quiere)
    if (!quiere) return null
    pedir('media', modelo) // primero la que pesa poco
    if (quiere === 'cerca') pedir('cerca', modelo)
    const nivel = [quiere, quiere === 'cerca' ? 'media' : 'cerca'].find((n) => lista(n, modelo))
    if (!nivel) return null
    const de = lista(nivel, modelo)
    const { calle, calleTiro } = comunes.get(modelo)
    agregar(de[MALLAS[0]], matriz, opacidad, plaza, andado)
    agregar(de[MALLAS[1]], matriz, frente, plaza, andado)
    const n = de[MODELOS[modelo].rotulo(numero)]
    if (n) agregar(n, matriz, opacidad, plaza, andado)
    agregar(calle, matriz, opacidad, plaza, andado)
    if (tiro) {
      agregar(de.Tiro, tiro.matriz, frente, plaza, tiro.andado, tiro.marcha)
      agregar(calleTiro, tiro.matriz, frente, plaza, tiro.andado, tiro.marcha)
    }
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

  /** Si ya hay un coche eléctrico con asientos que mostrar; si no, lo pide. */
  function listo() {
    if (lista('media', 'electrico') || lista('cerca', 'electrico')) return true
    pedir('media', 'electrico')
    return false
  }

  return { grupo, empezar, poner, terminar, listo }
}
