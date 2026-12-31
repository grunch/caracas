/**
 * La estatua de Bolívar de cerca (specs/19-estatua-bolivar.md). De lejos se ve la silueta que va con los hitos
 * (src/hitos/estatua-bolivar.js); al acercarse baja una versión media y, más cerca, la detallada. La silueta se esconde
 * (`U.uEstatua`) en el mismo cuadro en que aparece la otra, y si una descarga falla, se queda.
 *
 * Llega con un import() desde src/main.js: no entra en el JS de entrada. En calidad mínima no se pide.
 */
import { Group, Matrix3, Mesh } from 'three'
import { matrizDeMarco } from '../hitos/lienzo.js'
import { cargarNivel, PIEZAS } from './malla.js'
import { crearMaterialEstatua, crearMaterialSombraEstatua } from './material.js'

/** Hasta cuántos metros se ve cada versión, con la lente de siempre. */
export const RADIOS = Object.freeze({ completo: Object.freeze({ cerca: 75, media: 340 }), liviano: Object.freeze({ cerca: 32, media: 190 }) })
const HOLGURA = 1.15 // para volver a una más simple hay que alejarse este tanto más: en el borde no titila
const LENTE = 35 // grados: el campo de la cámara de la ciudad
const NACE = 3 // la época de 1889 (se inauguró en 1874)

/** Qué versión toca a esa distancia: 'cerca', 'media' o null (la silueta de los hitos). `ahora`: la que se ve. */
export function nivelPara(metros, ahora, liviano) {
  const { cerca, media } = RADIOS[liviano ? 'liviano' : 'completo']
  if (metros < cerca * (ahora === 'cerca' ? HOLGURA : 1)) return 'cerca'
  return metros < media * (ahora ? HOLGURA : 1) ? 'media' : null
}

const tangente = (grados) => Math.tan((grados * Math.PI) / 360)

/** `centro` y `eje`: el marco del monumento en el mundo; `cargar(nivel)`: cómo se baja una versión. */
export function crearCapaEstatua({ U, centro, eje, liviano = false, pedirCuadro = () => {}, cargar = (nivel) => cargarNivel(nivel, { anisotropia: liviano ? 2 : 4 }) }) {
  const matriz = matrizDeMarco(centro, eje), giro = new Matrix3().setFromMatrix4(matriz)
  const grupo = new Group()
  grupo.name = 'estatua'
  const niveles = new Map() // nivel → 'bajando', 'falló' o sus mallas
  let nivel = null, pedido = null

  function armar({ geometrias, normales }) {
    const material = { Estatua: crearMaterialEstatua({ U, centro, normales, giro }), Pedestal: crearMaterialEstatua({ U, centro }) }
    return PIEZAS.map((pieza) => {
      const malla = new Mesh(geometrias[pieza], material[pieza])
      Object.assign(malla, { name: `estatua ${pieza}`, castShadow: true, customDepthMaterial: crearMaterialSombraEstatua(material[pieza]), visible: false, matrixAutoUpdate: false, frustumCulled: false })
      malla.matrix.copy(matriz)
      grupo.add(malla)
      return malla
    })
  }

  function pedir(cual) {
    if (niveles.has(cual)) return
    niveles.set(cual, 'bajando')
    cargar(cual).then((recursos) => { niveles.set(cual, armar(recursos)); pedirCuadro(2) })
      .catch((e) => { niveles.set(cual, 'falló'); console.warn(`estatua: ${e.message}`) })
  }

  const lista = (cual) => (Array.isArray(niveles.get(cual)) ? cual : null)

  /**
   * Un cuadro del bucle. `de`, `a`: las épocas entre las que va la vista; `estable`: si el cambio terminó;
   * `levantada`: si la ciudad está en pie (acostada, solo queda la silueta, que se aplana con ella). Devuelve true si
   * cambió la versión que se ve.
   */
  function actualizar({ posicion, fov, zoom, de, a, estable, levantada }) {
    const existe = levantada && a >= NACE && (estable || de >= NACE)
    const metros = (Math.hypot(posicion.x - centro.x, posicion.y - (centro.y ?? 0), posicion.z - centro.z) * tangente(fov)) / (zoom * tangente(LENTE))
    pedido = existe ? nivelPara(metros, pedido, liviano) : null
    if (pedido) pedir('media') // primero la que pesa poco
    if (pedido === 'cerca') pedir('cerca')
    const nuevo = pedido === 'cerca' ? lista('cerca') ?? lista('media') : pedido && (lista('media') ?? lista('cerca'))
    if (nuevo === nivel) return false
    for (const [cual, mallas] of niveles) if (Array.isArray(mallas)) for (const m of mallas) m.visible = cual === nuevo
    nivel = nuevo
    U.uEstatua.value = nivel ? 1 : 0
    return true
  }

  return { grupo, actualizar, get nivel() { return nivel } }
}
