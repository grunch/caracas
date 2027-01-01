/**
 * Los hitos en la escena, con los arrays que llegan del worker (src/hitos-pedido.js), sin cargar sus
 * constructores geométricos: un grupo con una malla por baldosa (src/hitos/baldosas-hitos.js). Todas leen los
 * mismos atributos (se suben a la GPU una sola vez) y por defecto cada una trae sus índices; three.js saltea las que quedan
 * fuera de la vista, también en el mapa de sombras, y de cada una se dibujan solo los tramos que viven en la
 * época que se mira, como las casas (src/casas.js).
 *
 * Las épocas se leen de los uniforms de la ciudad justo antes de dibujar (en `updateMatrixWorld`, que three.js
 * llama al empezar cada render, antes de decidir qué se dibuja): así sigue a quien las cambie, la línea de
 * tiempo o un test que pone los uniforms a mano y dibuja la escena.
 *
 * `hitos.geometry` sigue siendo la malla entera (los mismos atributos, y los índices en el orden de los hitos,
 * el de `userData.rangos`) para quien quiera leer o dibujar un hito suelto; no se dibuja. Con `soltar`, los
 * arreglos se sueltan al subirlos a la GPU salvo los de `conservar`, y esa geometría entera queda sin índices.
 */
import { BufferAttribute, BufferGeometry, Frustum, Group, Matrix4, Mesh, Sphere, Vector3 } from 'three'
import { crearMaterialHitos, crearMaterialSombraHitos } from './material.js'
import { rangosVivos, esferaSobreRelieve, alturasBajo } from '../baldosas.js'
import { soltarArreglosAlSubir } from '../ciudad-geometria.js'
import { crearSubidor } from '../subir-geometria.js'

const MARGEN_RELIEVE_M = 15 // lo que el terreno puede pasarse entre las muestras con que se mide una baldosa (src/casas.js)

/**
 * Entre qué épocas se mira una baldosa cuyos hitos están entre `distMin` y `distMax` metros de la plaza: espejo
 * de epocaAqui() del shader (src/shader/epocas.js). Mientras la ola de una época a otra pasa por la baldosa, las
 * dos; antes de que llegue, la de partida; ya pasada, la de llegada.
 */
export function epocasDeBaldosa({ de, a, ola, ancho }, distMin, distMax) {
  if (ola - distMax >= ancho) return [a, a]
  if (ola - distMin <= 0) return [de, de]
  return [de, a]
}

function atributosHitos({ posiciones, normales, colores, hitos, vidas, anclas, uvs }) {
  return {
    position: new BufferAttribute(posiciones, 3),
    // (compactos, src/hitos/compactar.js: la normal en bytes va normalizada; vida y aHito, enteros tal cual)
    normal: new BufferAttribute(normales, 3, normales instanceof Int8Array),
    aColor: new BufferAttribute(colores, 3),
    aHito: new BufferAttribute(hitos, 4),
    aVida: new BufferAttribute(vidas, 2),
    aAncla: new BufferAttribute(anclas, 4),
    aUv: new BufferAttribute(uvs, 2),
  }
}

function geometriaCon(atributos, indices) {
  const g = new BufferGeometry()
  for (const [nombre, a] of Object.entries(atributos)) g.setAttribute(nombre, a)
  if (indices) g.setIndex(new BufferAttribute(indices, 1))
  return g
}

/** La esfera de una baldosa apoyada en el relieve: el terreno bajo su cuadrado y en las anclas que caen fuera. */
function apoyar({ malla, esfera, anclas }, alturaEn) {
  let [yMin, yMax, margen] = [0, 0, 0]
  if (alturaEn) {
    ({ yMin, yMax } = alturasBajo(esfera, alturaEn))
    for (const [x, z] of anclas) {
      const y = alturaEn(x, z)
      if (y < yMin) yMin = y
      if (y > yMax) yMax = y
    }
    margen = MARGEN_RELIEVE_M
  }
  const e = esferaSobreRelieve(esfera, yMin, yMax, margen)
  malla.geometry.boundingSphere = new Sphere(new Vector3(...e.centro), e.radio)
}

/** Los hitos: un grupo de mallas por baldosa; `geometry` y `material`, los de la malla entera. */
class HitosEnBaldosas extends Group {
  constructor({ U, geometria, material, baldosas }) {
    super()
    this.U = U
    this.geometry = geometria
    this.material = material
    this.baldosas = baldosas
    this.firmaDeEpocas = ''
  }

  /** three.js lo llama al empezar cada render: primero, los tramos de la época de los uniforms. */
  updateMatrixWorld(forzar) {
    this.ponerEpocas()
    super.updateMatrixWorld(forzar)
  }

  /** Los tramos que viven en la época de los uniforms, en cada baldosa; false si no cambió nada. */
  ponerEpocas() {
    const { uEpocaDe, uEpocaA, uOlaEpoca, uAnchoOla } = this.U
    const ola = { de: uEpocaDe.value, a: uEpocaA.value, ola: uOlaEpoca.value, ancho: uAnchoOla.value }
    const firma = `${ola.de},${ola.a},${ola.ola},${ola.ancho}`
    if (firma === this.firmaDeEpocas) return false
    this.firmaDeEpocas = firma
    if (this.lote) this.lote.visible = false
    for (const { malla, tramos, distancias, inicio } of this.baldosas) {
      const rangos = rangosVivos(tramos, ...epocasDeBaldosa(ola, ...distancias))
      malla.geometry.clearGroups()
      for (const r of rangos) malla.geometry.addGroup(inicio + r.desde, r.cuantos, 0)
      // (fueraDeNivel: de esta baldosa se dibuja el otro juego de detalle, src/hitos/detalle.js)
      malla.visible = rangos.length > 0 && !malla.userData.fueraDeNivel
    }
    return true
  }

  /** `alturaEn(x, z)`: la altura a la que el shader sube lo que está en ese punto (null: la hoja lisa). */
  ponerRelieve(alturaEn) {
    for (const b of this.baldosas) apoyar(b, alturaEn)
    if (this.lote) envolver(this.lote, this.baldosas)
  }

  /**
   * Sube a la GPU los índices de una baldosa que todavía no se dibujó nunca; false si no queda ninguna. Como en
   * las casas (src/casas.js): para llamar mientras no hay cuadros pedidos, así ni el cambio de época o de vista
   * da un tirón ni los índices que no se ven quedan en JS.
   */
  subirUna(renderer) {
    const baldosa = this.baldosas.find((b) => !b.subida)
    if (!baldosa) return false
    this.subir ??= crearSubidor()
    this.subir(renderer, baldosa.malla.geometry)
    if (this.lote) this.marcarSubidas()
    else baldosa.subida = true
    return true
  }

  /** Cuántos índices hay, y cuántos se mandan a dibujar en la época de ahora. */
  get cuenta() {
    let indices = 0, vivos = 0
    for (const { malla, cuantos } of this.baldosas) {
      indices += cuantos
      if (malla.visible) for (const g of malla.geometry.groups) vivos += g.count
    }
    if (this.lote?.visible) vivos = indices
    return { baldosas: this.baldosas.length, indices, vivos }
  }
}

/**
 * Lo que anota que una baldosa ya se dibujó (sus índices ya están en la GPU). Va aparte de crearMallaHitos a
 * propósito: una función creada ahí dentro guarda el ámbito entero, con `datos` y todos sus arreglos, y la
 * geometría nunca se soltaba de JS (eran más de 200 MB en 1946).
 */
function alDibujarse(baldosa) {
  return () => { baldosa.subida = true }
}

/**
 * El grupo de los hitos. `datos`: los arrays de construirHitos con sus baldosas (repartirHitosEnBaldosas, en
 * `baldosas` e `indicesPorBaldosa`); `U`: los uniforms de la ciudad, compartidos; `alturaEn`: el relieve, si ya
 * llegó. `agrupar` comparte los índices del juego reducido para dibujarlo junto en la panorámica.
 * `soltar`: que los arreglos de JS se suelten al subirlos a la GPU, salvo los atributos de `conservar`.
 */
export function crearMallaHitos({ datos, U, agrupar = false, alturaEn = null, soltar = false, conservar = [] }) {
  const material = crearMaterialHitos({ U })
  const sombra = crearMaterialSombraHitos(material)
  const atributos = atributosHitos(datos)
  const entera = geometriaCon(atributos, soltar ? null : datos.indices)
  const compartido = agrupar && datos.baldosas.length > 1 ? new BufferAttribute(datos.indicesPorBaldosa, 1) : null
  const baldosas = datos.baldosas.map(({ id, desde, cuantos, tramos, esfera, anclas, distancias }) => {
    const g = geometriaCon(atributos, compartido ? null : datos.indicesPorBaldosa.subarray(desde, desde + cuantos))
    if (compartido) g.setIndex(compartido)
    if (soltar) soltarArreglosAlSubir(g, { conservar })
    // el material en un array: three.js dibuja los grupos de la geometría (los tramos vivos), no todo
    const malla = new Mesh(g, [material])
    malla.name = `hitos ${id}`
    malla.customDepthMaterial = sombra
    malla.castShadow = true
    const baldosa = { id, malla, tramos, esfera, anclas, distancias, inicio: compartido ? desde : 0, cuantos, subida: false }
    malla.onAfterRender = alDibujarse(baldosa)
    apoyar(baldosa, alturaEn)
    return baldosa
  })
  const grupo = new HitosEnBaldosas({ U, geometria: entera, material, baldosas })
  for (const { malla } of baldosas) grupo.add(malla)
  grupo.name = 'hitos'
  // el grupo tira sombra con sus baldosas: lo dice igual que una malla (three.js solo lo mira en ellas)
  grupo.castShadow = true
  grupo.customDepthMaterial = sombra
  grupo.userData.rangos = datos.rangos
  if (compartido) prepararLote(grupo, compartido, atributos)
  grupo.ponerEpocas()
  return grupo
}

function envolver(lote, baldosas) {
  const esfera = lote.geometry.boundingSphere ??= new Sphere()
  esfera.makeEmpty()
  for (const b of baldosas) esfera.union(b.malla.geometry.boundingSphere)
}

// Solo para el juego reducido de 1946. Un índice común permite dibujar la panorámica
// en una llamada por pasada. Al acercarse se vuelven a dibujar los tramos de cada baldosa.
function prepararLote(grupo, indice, atributos) {
  const { baldosas, material } = grupo
  const geometria = geometriaCon(atributos).setIndex(indice)
  geometria.addGroup(0, indice.count, 0)
  const lote = new Mesh(geometria, [material])
  lote.name = 'hitos de 1946 en conjunto'
  lote.castShadow = true
  lote.customDepthMaterial = grupo.customDepthMaterial
  envolver(lote, baldosas)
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
