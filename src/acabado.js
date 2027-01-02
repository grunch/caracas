/**
 * La luz y el acabado del cuadro (specs/04): antes de dibujar, el **mapa de sombras** desde el sol; después,
 * una pasada a pantalla completa con el **contorno a tinta** (de la profundidad), la **bruma** y el
 * **grano de papel** (src/shader/acabado.js). `dibujar()` reemplaza a `renderer.render(scene, camera)`
 * en el render bajo demanda: el cuadro se hace solo cuando alguien lo pide.
 *
 * - Las sombras: una cámara ortográfica en la dirección del sol, ajustada en cada cuadro a lo que la vista
 *   corta en el suelo (src/luz.js). Tiran sombra las mallas (sueltas o en un grupo) con `castShadow` y `customDepthMaterial` (el
 *   mismo vértice que su material: la ola, las épocas, el relieve); el suelo solo la recibe. Los materiales
 *   la leen con los uniforms de `U` (src/shader/sombra.js). Si nada cambió desde el cuadro anterior (la
 *   caja, la ola, las épocas, el color, el relieve), el mapa no se rehace; con la ciudad acostada en la hoja no hay sombras.
 * - El acabado: la escena va a una textura del tamaño de la pantalla (sRGB de 8 bits o lineal RGBA16F, con su profundidad) y
 *   de ahí a la pantalla, píxel a píxel (sin filtro: no desenfoca la letra chica del plano).
 */
import {
  HalfFloatType, RedFormat, WebGLRenderTarget, DepthTexture, OrthographicCamera, Scene, Mesh, BufferGeometry, BufferAttribute, ShaderMaterial,
  Frustum, Matrix4, Sphere, Vector2, Vector3, Vector4, LessEqualCompare, LinearFilter, NearestFilter, UnsignedIntType, UnsignedShortType, SRGBColorSpace,
} from 'three'
import { crearMuestreo } from './muestreo.js'
import { ajustarSombra, huellaDeVista, alcanceDeSombras, SIN_ALCANCE_M } from './luz.js'
import { VERTICE_ACABADO, FRAGMENTO_ACABADO } from './shader/acabado.js'

const A_UV = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1) // de −1…1 a 0…1
// entre estas alturas (metros del mundo, con el relieve exagerado) está todo lo que puede tirar sombra
const ALTURAS = Object.freeze({ yMin: -600, yMax: 3600 })
// lo que mueve una sombra además de la cámara: si nada de esto cambió, el mapa del cuadro anterior sirve
const MUEVEN_LA_SOMBRA = Object.freeze(['uOla', 'uOlaEpoca', 'uEpocaDe', 'uEpocaA', 'uColor', 'uExageracion'])

// el ojo del corte árbol por árbol (modo liviano) va en pasos de tantos metros: así entra en la firma del mapa
// sin rehacerlo por cada movimiento chico, y un árbol a 1200 m no se nota si su corte se corre 8 m
export const PASO_OJO_SOMBRA_CORTA_M = 16
const enPaso = (v) => Math.round(v / PASO_OJO_SOMBRA_CORTA_M) * PASO_OJO_SOMBRA_CORTA_M
/** El ojo con el que se corta la sombra de los árboles: el de la vista, llevado al paso más cercano. */
export const ojoDeSombraCorta = (p) => [enPaso(p.x), enPaso(p.y), enPaso(p.z)]

// el mapa de sombras guarda la profundidad en 16 bits y no en 32: la mitad de la memoria (32 MB menos con el
// mapa de 4096). La caja del sol mide unos kilómetros de fondo, así que un paso de 16 bits son decímetros: lo
// cubre el sesgo con que se compara la sombra (src/shader/sombra.js); comparado en capturas (#614, fase 2.4)
export const TIPO_DE_PROFUNDIDAD_DE_SOMBRA = UnsignedShortType

const tiraSombra = (o) => o.isMesh && o.castShadow && Boolean(o.customDepthMaterial)
const esfera = new Sphere()

/**
 * La esfera de `o` en sus unidades: la propia de una malla instanciada o la de su geometría. Si todavía no la
 * tiene (llegó entre dos cuadros: los árboles, antes de su primer `actualizar`), se calcula ahora, como lo hace
 * three.js al dibujarla (Frustum.intersectsObject, solo con frustumCulled). Sin esto, el primer mapa la contaba
 * al alcance, el render le ponía la esfera y el cuadro siguiente la descartaba y rehacía el mapa (#672).
 */
function esferaDe(o) {
  if (o.boundingSphere !== undefined) {
    if (o.boundingSphere === null && o.frustumCulled) o.computeBoundingSphere()
    return o.boundingSphere
  }
  const g = o.geometry
  if (g && !g.boundingSphere && o.frustumCulled) g.computeBoundingSphere()
  return g?.boundingSphere ?? null
}

/**
 * ¿Queda `o` más lejos de `ojo` que su alcance de sombra? Lo marcado `userData.sombraCorta` (los árboles,
 * src/arboles.js) tiene el `corto`; lo marcado `userData.sombraLarga`, en la malla o en su grupo (las baldosas
 * de casas), el `largo`; lo demás no tiene. Con su esfera en el mundo (la propia de una malla
 * instanciada o la de su geometría).
 */
function fueraDeAlcance(o, ojo, corto, largo, recorte) {
  const alcance = o.userData.sombraCorta ? corto : (o.userData.sombraLarga || o.parent?.userData.sombraLarga) ? largo : Infinity
  if (!ojo || !(alcance < Infinity)) return false
  const base = esferaDe(o)
  if (!base) return false
  esfera.copy(base).applyMatrix4(o.matrixWorld)
  if (esfera.center.distanceTo(ojo) - esfera.radius > alcance) return true
  return Boolean(recorte && o.frustumCulled && !recorte.intersectsSphere(esfera))
}

/** Los materiales de profundidad de las mallas de varios grupos (arrays): uno por malla, hecho una sola vez. */
const materialesDeSombra = new WeakMap()

/**
 * Con qué se dibuja una malla en el mapa de sombras: su material de profundidad. Si su material es un array
 * (las baldosas de casas, que dibujan solo los grupos de su geometría: src/casas.js), otro array igual de
 * largo: así en el mapa también se dibujan solo esos grupos (guardado: no se arma uno nuevo en cada cuadro).
 */
export function materialDeSombraDe(o) {
  if (!Array.isArray(o.material)) return o.customDepthMaterial
  const guardado = materialesDeSombra.get(o)
  if (guardado?.length === o.material.length && guardado[0] === o.customDepthMaterial) return guardado
  const nuevo = o.material.map(() => o.customDepthMaterial)
  materialesDeSombra.set(o, nuevo)
  return nuevo
}

/** Con qué geometría tira sombra una malla: la suya o una más simple (los árboles: la copa de 20 triángulos). */
export const geometriaDeSombraDe = (o) => o.userData.geometriaDeSombra ?? o.geometry

/** Un reparto vacío, para llenarlo cuadro a cuadro con repartoDeSombra sin crear arreglos nuevos. */
export const crearReparto = () => ({ tiran: [], ocultos: [], firma: [] })

/** ¿Dos firmas iguales? Elemento a elemento (números, ids y objetos, comparados con ===). */
export function mismaFirma(a, b) {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}

/** ¿Alguna pieza de `o` tira sombra? */
function algunaTiraSombra(o, ojo, corto, largo, recorte) {
  if (tiraSombra(o)) return !fueraDeAlcance(o, ojo, corto, largo, recorte)
  if (!o.isGroup) return false
  for (const h of o.children) if (h.visible && tiraSombra(h) && !fueraDeAlcance(h, ojo, corto, largo, recorte)) return true
  return false
}

/** La id de una pieza que tira y las de sus hijas visibles. */
function anotar(firma, pieza) {
  firma.push(pieza.id)
  for (const h of pieza.children) if (h.visible) firma.push(h.id)
  firma.push(-1) // fin de las hijas
}

/**
 * Quién tira sombra entre los hijos visibles de la escena: una malla con `castShadow` y `customDepthMaterial`,
 * o las piezas así de un grupo (la avioneta, src/volar-modo.js; los árboles, src/arboles.js). `ocultos`: lo que
 * se esconde en la pasada. `firma`: la posición y el giro de lo que tira, cuáles son sus piezas y cuáles de sus
 * hijas están visibles (si cambia, el mapa de sombras se rehace).
 * Lo marcado `userData.sombraCorta` (los árboles) que queda a más de `alcanceCorto` metros de `ojo` no tira:
 * se oculta; igual lo marcado `userData.sombraLarga` (las baldosas de casas) a más de `alcanceLargo`.
 * Con `reparto` (crearReparto), llena sus arreglos en vez de crear otros: es lo que se hace en cada cuadro.
 */
export function repartoDeSombra(objetos, { reparto = crearReparto(), ojo = null, alcanceCorto = Infinity, alcanceLargo = Infinity, recorte } = {}) {
  const { tiran, ocultos, firma } = reparto
  tiran.length = ocultos.length = firma.length = 0
  for (const o of objetos) {
    if (!o.visible) continue
    if (!algunaTiraSombra(o, ojo, alcanceCorto, alcanceLargo, recorte)) { ocultos.push(o); continue }
    const { position: p, quaternion: q } = o
    firma.push(o.id, p.x, p.y, p.z, q.x, q.y, q.z, q.w)
    if (tiraSombra(o)) { tiran.push(o); anotar(firma, o); continue }
    for (const h of o.children) {
      if (!h.visible) continue
      if (tiraSombra(h) && !fueraDeAlcance(h, ojo, alcanceCorto, alcanceLargo, recorte)) { tiran.push(h); anotar(firma, h) } else ocultos.push(h)
    }
  }
  return reparto
}

/**
 * `ajustes`: { sombras: lado del mapa (0 = sin mapa), paresContacto, contorno, grano } (ajustesDeAcabado, src/luz.js).
 * `U`: los uniforms de la ciudad. `vista()`: { dist, y } de lo que mira la cámara (src/camara.js).
 * `limite`: { x0, z0, x1, z1 }, la hoja. `distanciaDeFoco()`: distancia para la bruma si se pausa el mapa.
 */
export function crearAcabado({ muestreo, gradacion, renderer, scene, camera, U, ajustes, limite, vista, distanciaDeFoco }) {
  const tamaño = new Vector2()
  const msaa = muestreo && (ajustes.contorno || ajustes.grano) ? crearMuestreo(renderer.getContext(), muestreo) : null
  const proyeccion = new Matrix4()
  const recorte = new Frustum()
  let sombras = null
  let lienzo = null
  let cuadrosDeSombra = 0
  const ojo = new Vector3()
  const haciaElSol = new Vector3()
  let escala = 1 // qué fracción de la resolución se dibuja (escalar)

  if (ajustes.sombras > 0) {
    const n = ajustes.sombras
    const profundidad = new DepthTexture(n, n, TIPO_DE_PROFUNDIDAD_DE_SOMBRA)
    profundidad.compareFunction = LessEqualCompare // el shader la lee con sampler2DShadow: compara y filtra
    profundidad.minFilter = profundidad.magFilter = LinearFilter
    // Solo se consulta la profundidad. El color auxiliar en R8 ahorra 48 MiB a 4096² frente a RGBA8.
    const destino = new WebGLRenderTarget(n, n, { format: RedFormat, depthTexture: profundidad, minFilter: NearestFilter, magFilter: NearestFilter })
    // el mapa existe (vacío: todo al sol) desde ya: los materiales lo tienen enlazado aunque todavía no se lea
    renderer.setRenderTarget(destino)
    renderer.clear()
    renderer.setRenderTarget(null)
    // estado: la firma del último mapa (ver dibujarSombras); siguiente: la del cuadro que se arma. Se alternan
    // los dos arreglos, como el reparto: en cada cuadro se llenan los mismos, no se crean otros
    sombras = { destino, camara: new OrthographicCamera(), n, estado: [], siguiente: [], valido: false, reparto: crearReparto(), materiales: [], geometrias: [] }
    U.tSombra.value = profundidad
  }

  if (ajustes.contorno || ajustes.grano) {
    // (el color, con filtro lineal: a menos resolución la pasada final lo estira; a escala 1 lee el centro de cada
    // píxel y da lo mismo que el más cercano. La profundidad sigue sin filtrar: de ella sale el contorno)
    const destino = new WebGLRenderTarget(1, 1, { minFilter: LinearFilter, magFilter: LinearFilter, colorSpace: SRGBColorSpace })
    destino.depthTexture = new DepthTexture(1, 1, UnsignedIntType)
    destino.depthTexture.minFilter = destino.depthTexture.magFilter = NearestFilter
    const material = new ShaderMaterial({
      defines: { PARES_CONTACTO: ajustes.paresContacto ?? 0 },
      uniforms: {
        tColor: { value: destino.texture },
        tProf: { value: destino.depthTexture },
        uTexel: { value: new Vector2(1, 1) },
        uEscala: { value: new Vector2(1, 1) },
        uBorde: { value: new Vector2(1, 1) },
        uCamara: { value: new Vector4(1, 1000, 0.001, 1) },
        uAjustes: { value: new Vector4(ajustes.contorno ? 1 : 0, ajustes.grano ? 1 : 0, 0, 0) },
        uColor: U.uColor,
        uPaseo: U.uPaseo ?? { value:0 },
      },
      vertexShader: VERTICE_ACABADO,
      fragmentShader: gradacion ? gradacion(FRAGMENTO_ACABADO) : FRAGMENTO_ACABADO,
      depthTest: false,
      depthWrite: false,
    })
    // un triángulo que cubre la pantalla
    const triangulo = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
    const malla = new Mesh(triangulo, material)
    malla.frustumCulled = false
    lienzo = { destino, material, escena: new Scene().add(malla), camara: new OrthographicCamera(-1, 1, 1, -1, 0, 1) }
  }

  /** La caja del mapa de sombras para la vista de ahora; anota en `firma` lo que la define (para saber si cambió). */
  function ajustarCamaraDeSombras(alcance, firma) {
    const e = camera.matrixWorld.elements
    const caja = ajustarSombra({
      puntos: huellaDeVista({
        ojo: [e[12], e[13], e[14]], derecha: [e[0], e[1], e[2]], arriba: [e[4], e[5], e[6]], adelante: [-e[8], -e[9], -e[10]],
        fov: camera.fov, aspecto: camera.aspect, ySuelo: vista().y, alcance,
      }),
      sol: U.uSol.value.toArray(), tamaño: sombras.n, limite, ...ALTURAS,
    })
    const c = sombras.camara
    Object.assign(c, { left: caja.izquierda, right: caja.derecha, bottom: caja.abajo, top: caja.arriba, near: caja.cerca, far: caja.lejos })
    c.position.set(0, 0, 0)
    c.lookAt(haciaElSol.copy(U.uSol.value).negate())
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    U.uSombraMat.value.multiplyMatrices(A_UV, c.projectionMatrix).multiply(c.matrixWorldInverse)
    U.uSombra.value.set(1, 1 / sombras.n, caja.texel, 1 / (caja.lejos - caja.cerca))
    firma.push(caja.izquierda, caja.abajo, caja.lado, alcance, U.uSol.value.x, U.uSol.value.y, U.uSol.value.z)
  }

  /**
   * El mapa de sombras: la escena desde el sol, solo lo que tira sombra, con su material de profundidad y su
   * geometría de sombra (geometriaDeSombraDe). Lo que lo define va a una firma de números y objetos que se
   * compara con la del último mapa: si es igual, no se rehace. Los arreglos (reparto, firma, lo que se cambia y
   * se devuelve) son siempre los mismos: mover la cámara no deja basura en cada cuadro (#422 B2).
   */
  function dibujarSombras(alcance) {
    const firma = sombras.siguiente
    firma.length = 0
    ajustarCamaraDeSombras(alcance, firma)
    const alcanceCorto = ajustes.alcanceSombraArboles ?? Infinity
    // con límite (liviano), el ojo del corte va en pasos (ojoDeSombraCorta) y es el mismo para el descarte por
    // grupo y para el de cada árbol en el vértice de su material de sombra (src/arboles.js), los dos en 3D;
    // ese ojo y el alcance van en la firma: si cambian, el corte cambió y el mapa se rehace
    ojo.setFromMatrixPosition(camera.matrixWorld)
    // (las casas tienen su propio alcance, más largo: #614, 1.2)
    const alcanceLargo = ajustes.alcanceSombraConstruido ?? Infinity
    const conLimite = alcanceCorto < Infinity || alcanceLargo < Infinity
    if (conLimite) {
      ojo.set(enPaso(ojo.x), enPaso(ojo.y), enPaso(ojo.z))
      firma.push(ojo.x, ojo.y, ojo.z, alcanceCorto, alcanceLargo)
    }
    // Las normales apuntan hacia dentro del campo de visión. Si el rayo de luz sale por una
    // cara, una baldosa exterior a ella tampoco puede proyectar sombra dentro. Abrir las demás
    // caras hacia el sol y dejar margen al desplazamiento (hasta 3,2 texeles) y al filtro de solEn.
    recorte.setFromProjectionMatrix(proyeccion.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (const plano of recorte.planes) {
      if (plano.normal.dot(U.uSol.value) <= 1e-6) plano.constant = Infinity
      else plano.constant += 6 * U.uSombra.value.z
    }
    const { tiran, ocultos, firma: pose } = repartoDeSombra(scene.children, { reparto: sombras.reparto, recorte, ojo, alcanceCorto, alcanceLargo })
    for (const o of tiran) {
      const u = o.userData.sombraCorta && o.customDepthMaterial.uniforms?.uSombraCorta
      if (u) u.value.set(ojo.x, ojo.y, ojo.z, Math.min(alcanceCorto, SIN_ALCANCE_M))
    }
    // (el relieve llega después de arrancar y cambia de textura: con él cambian todas las alturas;
    // la pose de lo que se mueve, como la avioneta, también rehace el mapa)
    firma.push(tiran.length, U.tRelieve?.value ?? null)
    for (const k of MUEVEN_LA_SOMBRA) firma.push(U[k]?.value)
    for (const v of pose) firma.push(v)
    if (sombras.valido && mismaFirma(firma, sombras.estado)) return
    sombras.siguiente = sombras.estado
    sombras.estado = firma
    sombras.valido = true
    const { materiales, geometrias } = sombras
    materiales.length = geometrias.length = 0
    for (const o of tiran) {
      materiales.push(o.material)
      geometrias.push(o.geometry)
      o.material = materialDeSombraDe(o)
      o.geometry = geometriaDeSombraDe(o)
    }
    for (const o of ocultos) o.visible = false
    const fondo = scene.background
    scene.background = null
    try {
      renderer.setRenderTarget(sombras.destino)
      renderer.clear()
      renderer.render(scene, sombras.camara)
    } finally {
      renderer.setRenderTarget(null)
      scene.background = fondo
      for (let i = 0; i < tiran.length; i++) { tiran[i].material = materiales[i]; tiran[i].geometry = geometrias[i] }
      for (const o of ocultos) o.visible = true
    }
    cuadrosDeSombra++
  }

  /** Un cuadro entero: las sombras (si cambiaron), la escena y el acabado. */
  function dibujar() {
    renderer.getDrawingBufferSize(tamaño)
    // con menos resolución (escalar) el cuadro ocupa una esquina del destino, de un número entero de píxeles
    const s = lienzo ? escala : 1
    const ancho = Math.max(1, Math.round(tamaño.x * s)), alto = Math.max(1, Math.round(tamaño.y * s))
    const radPorPixel = (2 * Math.tan((camera.fov * Math.PI) / 360)) / alto
    const pixeles = renderer.getPixelRatio() * s // los que de verdad se dibujan por píxel de CSS
    const { dist } = vista()
    const alcance = alcanceDeSombras(dist)
    U.uVista.value.set(alcance, radPorPixel, pixeles, 0)
    if (sombras) {
      // acostada en la hoja nada tira sombra: ni el mapa ni su lectura
      if (U.uOla.value > 0) dibujarSombras(alcance)
      else U.uSombra.value.x = 0
    }
    if (!lienzo) { renderer.render(scene, camera); return }
    // En tinta y durante la mezcla, el alfa identifica objetos. No interpolarlo.
    msaa?.configurar(lienzo.destino, tamaño.x, tamaño.y, U.uColor.value === 1 && !U.uHoy?.value, s, renderer.getPixelRatio())
    if (lienzo.destino.width !== tamaño.x || lienzo.destino.height !== tamaño.y) lienzo.destino.setSize(tamaño.x, tamaño.y)
    lienzo.destino.viewport.set(0, 0, ancho, alto)
    lienzo.destino.scissor.set(0, 0, ancho, alto)
    lienzo.destino.scissorTest = true
    const u = lienzo.material.uniforms
    u.uTexel.value.set(1 / tamaño.x, 1 / tamaño.y)
    u.uEscala.value.set(ancho / tamaño.x, alto / tamaño.y)
    u.uBorde.value.set((ancho - 0.5) / tamaño.x, (alto - 0.5) / tamaño.y)
    u.uCamara.value.set(camera.near, camera.far, radPorPixel, pixeles)
    u.uAjustes.value.z = renderer.getPixelRatio() // el grano va en píxeles de la pantalla, que no cambia
    u.uAjustes.value.w = distanciaDeFoco?.() ?? dist
    renderer.setRenderTarget(lienzo.destino)
    msaa?.comprobar(renderer, lienzo.destino)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(lienzo.escena, lienzo.camara)
  }

  return {
    dibujar,
    /**
     * Dibuja el cuadro con `s` (0…1) de la resolución, sin cambiar el tamaño de nada: la escena va a una esquina
     * del mismo destino y la pasada final la estira a la pantalla. Antes la resolución adaptable cambiaba los
     * píxeles del lienzo, y con ellos se recreaban el lienzo y las dos texturas del destino en cada cambio
     * (#614, fase 4.1). Devuelve false si no hay pasada de acabado (sin contorno ni grano): ahí no hay destino,
     * y quien llama cambia los píxeles del lienzo como antes.
     */
    escalar(s) {
      if (!lienzo) return false
      escala = Math.min(1, Math.max(0, s))
      return true
    },
    /** Para las pruebas: el destino del cuadro y el material de la pasada final (null sin pasada). */
    get lienzo() { return lienzo },
    invalidarSombras() { if (sombras) sombras.valido = false },
    ajustes,
    /** Para las pruebas y las capturas: qué está prendido y cuántas veces se rehízo el mapa de sombras. */
    get estado() {
      return {
        sombras: sombras ? sombras.n : 0, contorno: ajustes.contorno, grano: ajustes.grano, pasada: Boolean(lienzo),
        muestras: msaa?.reales ?? 0, hdr: lienzo?.destino.texture.type === HalfFloatType, cuadrosDeSombra, texel: sombras ? U.uSombra.value.z : null, escala: lienzo ? escala : 1,
      }
    },
    get mapaDeSombras() { return sombras?.destino ?? null },
    /** Para las pruebas: la firma del último mapa de sombras (lo que, si cambia, lo rehace). */
    get firmaDeSombras() { return sombras?.estado ?? null },
    get destino() { return lienzo?.destino ?? null },
  }
}
