/**
 * El nivel de detalle de los hitos densos (#614, fase 1.3). El Silencio son 447 mil triángulos de columnas,
 * arcos, marcos, balcones y barrotes que a más de un kilómetro miden menos de un píxel, y se dibujaban siempre
 * (y otra vez en el pase de sombras). Hay dos juegos de la misma malla por baldosas (src/hitos/malla.js): el
 * entero y el reducido (`nivel: 'lejos'` en construirHitos; lo reduce quien sabe hacerlo, src/hitos/el-silencio.js).
 * De cada baldosa se dibuja uno solo, según lo lejos que quede de la cámara, con histéresis para que no parpadee.
 * Los volúmenes son los mismos en los dos juegos, así que una baldosa entera junto a una reducida no deja huecos.
 */
import { Frustum, Matrix4, Mesh, Sphere, Vector3 } from 'three'
import { LADO_BALDOSA_M } from '../baldosas.js'
import { DETALLE } from '../calidad.js'

/**
 * Metros de la cámara al borde de la baldosa: hasta `cerca`, el juego entero; desde `lejos`, el reducido; en
 * medio, el que estaba. Los metros de cada nivel están en la tabla DETALLE de src/calidad.js, con los demás umbrales
 * de detalle.
 */
export const DETALLE_HITOS = Object.freeze(Object.fromEntries(Object.entries(DETALLE).map(
  ([nivel, { hitosEnterosM, hitosReducidosM }]) => [nivel, Object.freeze({ cerca: hitosEnterosM, lejos: hitosReducidosM })],
)))

/** 'cerca' o 'lejos' para una baldosa a `dist` metros que estaba en `anterior` (null: recién llega). */
export function nivelDeBaldosa(dist, anterior, { cerca, lejos }) {
  if (dist < cerca) return 'cerca'
  if (dist > lejos) return 'lejos'
  return anterior ?? 'lejos'
}

/** El centro [x, z] de la baldosa «i,j»: la rejilla de los hitos va corrida media baldosa (baldosas-hitos.js). */
export function centroDeBaldosa(id) {
  const [i, j] = id.split(',').map(Number)
  return [i * LADO_BALDOSA_M, j * LADO_BALDOSA_M]
}

const RADIO_M = LADO_BALDOSA_M * Math.SQRT1_2 // del centro de una baldosa a su esquina

/**
 * Reparte las baldosas entre dos mallas de hitos, `cerca` (entera) y `lejos` (reducida), las dos de
 * crearMallaHitos. Devuelve `{ actualizar(camara) }`, que prende de cada baldosa la malla que toca y contesta si
 * cambió alguna (hay que rehacer las sombras y pedir un cuadro). Una baldosa que está en un solo juego se
 * dibuja siempre con ese.
 */
export function crearDetalleDeHitos({ cerca, lejos, liviano = false }) {
  const umbral = liviano ? DETALLE_HITOS.liviano : DETALLE_HITOS.completo
  const [deCerca, deLejos] = [cerca, lejos].map((g) => new Map(g.baldosas.map((b) => [b.id, b])))
  const pares = [...new Set([...deCerca.keys(), ...deLejos.keys()])].map((id) => ({
    id, centro: centroDeBaldosa(id), entera: deCerca.get(id) ?? null, reducida: deLejos.get(id) ?? null, nivel: null,
  }))
  const ojo = new Vector3()
  // (malla.js mira `fueraDeNivel` al cambiar de época: sin eso volvería a prender la que no toca)
  const poner = (baldosa, fuera) => {
    if (!baldosa) return
    baldosa.malla.userData.fueraDeNivel = fuera
    baldosa.malla.visible = !fuera && baldosa.malla.geometry.groups.length > 0
  }
  return {
    /**
     * Para `scene.onBeforeRender`: pone el detalle justo antes de cada dibujo hecho con `principal`, así quien
     * dibuja la escena a mano, sin pasar por el bucle (un test, una captura), ve el juego que toca. Los dibujos
     * con otra cámara (la del sol) no lo cambian.
     */
    antesDeDibujar(principal) {
      return (_renderer, _escena, camara) => { if (camara === principal) this.actualizar(camara) }
    },
    actualizar(camara) {
      ojo.setFromMatrixPosition(camara.matrixWorld)
      let cambio = false
      for (const par of pares) {
        const { centro: [x, z], entera, reducida } = par
        const y = (entera ?? reducida).malla.geometry.boundingSphere?.center.y ?? 0
        const dist = Math.max(0, Math.hypot(ojo.x - x, ojo.y - y, ojo.z - z) - RADIO_M)
        const nivel = !reducida ? 'cerca' : !entera ? 'lejos' : nivelDeBaldosa(dist, par.nivel, umbral)
        if (nivel === par.nivel) continue
        par.nivel = nivel
        poner(entera, nivel !== 'cerca')
        poner(reducida, nivel !== 'lejos')
        cambio = true
      }
      return lejos.actualizarLote?.(camara) || cambio
    },
  }
}

// Solo para el juego reducido de 1946. Un índice común permite dibujar la panorámica
// en una llamada por pasada. Al acercarse se vuelven a dibujar los tramos de cada baldosa.
export function prepararLote(grupo, geometria) {
  const { baldosas, material } = grupo
  const indice = geometria.index
  geometria.addGroup(0, indice.count, 0)
  const lote = new Mesh(geometria, [material])
  lote.name = 'hitos de 1946 en conjunto'
  lote.castShadow = true
  lote.customDepthMaterial = grupo.customDepthMaterial
  lote.envolver = () => {
    const esfera = geometria.boundingSphere ??= new Sphere()
    esfera.makeEmpty()
    for (const b of baldosas) esfera.union(b.malla.geometry.boundingSphere)
  }
  lote.envolver()
  lote.visible = false
  grupo.lote = lote
  grupo.add(lote)
  const subido = () => {
    if (baldosas[0].subida) return
    for (const b of baldosas) b.subida = true
  }
  grupo.marcarSubidas = subido
  lote.onAfterRender = subido
  for (const b of baldosas) b.malla.onAfterRender = subido
  const vista = new Frustum(), proyeccion = new Matrix4()
  function convieneAgrupar(camara) {
    for (const { malla, cuantos } of baldosas) {
      const tramos = malla.geometry.groups
      if (malla.userData.fueraDeNivel || tramos.length !== 1 || tramos[0].count !== cuantos) return false
    }
    vista.setFromProjectionMatrix(proyeccion.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse))
    // Mantener el descarte por baldosa si más de un 1 % queda fuera de la vista.
    let fuera = 0
    for (const { malla, cuantos } of baldosas) {
      if (!vista.intersectsObject(malla)) fuera += cuantos
      if (fuera * 100 > indice.count) return false
    }
    return true
  }
  grupo.actualizarLote = camara => {
    const completo = convieneAgrupar(camara)
    if (lote.visible === completo) return false
    lote.visible = completo
    for (const { malla } of baldosas) {
      malla.visible = !completo && !malla.userData.fueraDeNivel && malla.geometry.groups.length > 0
    }
    return true
  }
}
