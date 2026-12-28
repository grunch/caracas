/**
 * Qué marcas están tapadas: su punto o su cartel quedan detrás de algo que se dibujó delante (una casa, un hito, un
 * árbol, un cerro). Los carteles son DOM sobre el lienzo, así que nada los tapa solo: después de cada cuadro se lee
 * la profundidad de la escena (la del destino del acabado, src/acabado.js) en unos pocos puntos de cada marca y se
 * compara con la distancia de la marca. La lectura no frena el cuadro (readRenderTargetPixelsAsync) y se hace como
 * mucho cada INTERVALO_MS: la respuesta llega unos cuadros después, y entonces la capa (src/marcas-capa.js) apaga o prende el cartel.
 *
 * Lo que está sobre el propio lugar no tapa: el punto va en el medio del edificio, y su techo, su fachada o los
 * árboles de su plaza siempre quedan delante. «El propio lugar» es la huella de su hito o RADIO_PROPIO_M a la redonda.
 *
 * Viaja con los datos de las marcas (src/marcas-del-mapa.js), fuera del JS de entrada (specs/10-rendimiento.md).
 */
import {
  WebGLRenderTarget, NearestFilter, NoBlending, ShaderMaterial, BufferGeometry, BufferAttribute, DynamicDrawUsage, Mesh,
  Scene, Camera, Matrix4,
} from 'three'
import { puntoEnPoligono } from './hitos/suprimir.js'

/** Cuánto más cerca (m, más una fracción de la distancia) tiene que estar algo para tapar: absorbe el error del relieve. */
export const HOLGURA_M = 2
export const HOLGURA_RELATIVA = 0.02
/** Lo que se dibuja a menos de estos metros del punto (en planta) es el lugar mismo. */
export const RADIO_PROPIO_M = 15
/** Lo que un alero o un pórtico sale de la huella del hito. */
export const MARGEN_HUELLA_M = 4
/** Brazo (px) de la cruz de muestras del punto: una columna fina no alcanza para taparlo. */
const BRAZO_PX = 3
const POR_GRUPO = 5
/** Muestras por marca: cinco en el punto y cinco en el cartel. */
export const MUESTRAS = 2 * POR_GRUPO
/** Cuántas marcas caben en una lectura: más que las que hay en los datos (lo comprueba el test). */
export const MAXIMO = 256
/** Cada cuánto se lee, como mucho, mientras la vista se mueve: leer en todos los cuadros cuesta cerca de 1 ms en cada uno. */
export const INTERVALO_MS = 100
/** De las cinco de un grupo, con cuántas tapadas se apaga un cartel que se ve y hasta cuántas se prende uno apagado. */
const APAGA = 3
const PRENDE = 1

/** Dónde se lee la profundidad de una marca: una cruz en el punto, y el centro y las cuatro esquinas del cartel. */
export function muestrasDe({ x, y, caja: { x0, y0, x1, y1 } }) {
  const [mx, my] = [(x1 - x0) / 6, (y1 - y0) / 6]
  return [
    [x, y], [x - BRAZO_PX, y], [x + BRAZO_PX, y], [x, y - BRAZO_PX], [x, y + BRAZO_PX],
    [(x0 + x1) / 2, (y0 + y1) / 2], [x0 + mx, y0 + my], [x1 - mx, y0 + my], [x0 + mx, y1 - my], [x1 - mx, y1 - my],
  ]
}

/** Metros hacia adelante de la cámara, de la profundidad del búfer (0…1). */
export const distanciaDe = (profundidad, { near, far }) => (near * far) / (far - profundidad * (far - near))

const distanciaASegmento = (x, y, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay]
  const largo = dx * dx + dy * dy
  const t = largo ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / largo)) : 0
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}

/** ¿Cae (x, z) sobre el lugar de la marca? `huellas`: los polígonos de su hito, en metros del mundo. */
export function esPropio(marca, huellas, x, z) {
  if (Math.hypot(x - marca.x, z - marca.z) <= RADIO_PROPIO_M) return true
  return huellas.some((p) => puntoEnPoligono([x, z], p)
    || p.some((a, i) => distanciaASegmento(x, z, a, p[(i + 1) % p.length]) <= MARGEN_HUELLA_M))
}

/** Las huellas de cada hito (src/hitos/huellas.js, en píxeles del plano) en metros del mundo: { id → polígonos }. */
export function huellasEnMundo(hitos, coords) {
  const aMundo = (poligono) => poligono.map(([px, py]) => { const { x, z } = coords.aMundo(px, py); return [x, z] })
  return new Map(hitos.map((h) => [h.id, [...(h.suprime ?? []), ...(h.suprimePorEpoca ?? []).map((s) => s.poligono)].map(aMundo)]))
}

/**
 * ¿Está tapada la marca? `lee(i)`: la profundidad (0…1) en la muestra i de muestrasDe; `estaba`: si ya estaba
 * tapada (con histéresis: en el borde de un techo el cartel no parpadea); `mundo(x, y, profundidad)`: el punto
 * [x, z] del mundo que se dibujó en ese píxel.
 */
export function estaTapada({ candidata, lee, camara, mundo, huellas = [], estaba = false }) {
  const limite = candidata.lejos - HOLGURA_M - HOLGURA_RELATIVA * candidata.lejos
  const muestras = muestrasDe(candidata)
  const cubierta = (i) => {
    const d = lee(i)
    if (!(d < 1) || distanciaDe(d, camara) >= limite) return false
    const [x, z] = mundo(...muestras[i], d)
    return !esPropio(candidata.marca, huellas, x, z)
  }
  const cuenta = (desde) => {
    let n = 0
    for (let i = desde; i < desde + POR_GRUPO; i++) if (cubierta(i)) n++
    return n
  }
  const peor = Math.max(cuenta(0), cuenta(POR_GRUPO))
  return estaba ? peor > PRENDE : peor >= APAGA
}

// cada muestra es un punto de un píxel que copia la profundidad, con sus 32 bits repartidos en los cuatro canales
const VERTICE = /* glsl */ `
  uniform highp sampler2D tProf;
  uniform vec2 uLado;
  uniform vec2 uCuadro; // lo dibujado del destino, en píxeles (con menos resolución ocupa una esquina)
  flat varying highp float vProf;
  void main() {
    ivec2 texel = ivec2(clamp(position.xy * uCuadro, vec2(0.0), uCuadro - 1.0));
    bool dentro = all(greaterThanEqual(position.xy, vec2(0.0))) && all(lessThan(position.xy, vec2(1.0)));
    vProf = dentro ? texelFetch(tProf, texel, 0).r : 1.0;
    vec2 celda = vec2(float(gl_VertexID % int(uLado.x)), float(gl_VertexID / int(uLado.x)));
    gl_Position = vec4((celda + 0.5) / uLado * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = 1.0;
  }`
const FRAGMENTO = /* glsl */ `
  flat varying highp float vProf;
  void main() {
    highp uint b = floatBitsToUint(vProf);
    gl_FragColor = vec4(uvec4(b, b >> 8, b >> 16, b >> 24) & 255u) / 255.0;
  }`

/**
 * El que mide. `huellas`: las de huellasEnMundo; `alCambiar()`: alguna marca se tapó o se destapó (hay que pedir un
 * cuadro).
 */
export function crearTapadas({ renderer, huellas = new Map(), alCambiar = () => {}, maximo = MAXIMO, intervalo = INTERVALO_MS }) {
  const destino = new WebGLRenderTarget(MUESTRAS, maximo, { minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false })
  const posiciones = new BufferAttribute(new Float32Array(3 * MUESTRAS * maximo), 3).setUsage(DynamicDrawUsage)
  const geometria = new BufferGeometry().setAttribute('position', posiciones)
  const material = new ShaderMaterial({
    uniforms: { tProf: { value: null }, uLado: { value: { x: MUESTRAS, y: maximo } }, uCuadro: { value: { x: 1, y: 1 } } },
    vertexShader: VERTICE, fragmentShader: FRAGMENTO, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false,
  })
  // three.js dibuja puntos con lo que tenga `isPoints`: así la clase Points, que nadie más usa, no se suma al JS de entrada
  const puntos = Object.assign(new Mesh(geometria, material), { isMesh: false, isPoints: true })
  puntos.frustumCulled = false
  const escena = new Scene().add(puntos)
  const camaraFija = new Camera()
  const bytes = new Uint8Array(4 * MUESTRAS * maximo)
  const profundidades = new Float32Array(bytes.buffer)
  const inversa = new Matrix4()
  let tapadas = new Set()
  let leyendo = false
  let siguiente = null // el último cuadro que se dibujó sin medirse: se mide apenas se pueda
  let reloj = null
  let ultima = -Infinity
  let rota = false

  function anotar(candidatas, camara, { ancho, alto }) {
    const e = inversa.elements
    const mundo = (x, y, d) => {
      const [nx, ny, nz] = [(x / ancho) * 2 - 1, 1 - (y / alto) * 2, d * 2 - 1]
      const w = e[3] * nx + e[7] * ny + e[11] * nz + e[15]
      return [(e[0] * nx + e[4] * ny + e[8] * nz + e[12]) / w, (e[2] * nx + e[6] * ny + e[10] * nz + e[14]) / w]
    }
    // la que salió de la vista conserva lo último que se supo: al volver no destella
    const ahora = new Set(tapadas)
    candidatas.forEach((candidata, n) => {
      const { id, marca } = candidata
      const tapada = estaTapada({
        candidata, camara, mundo, lee: (i) => profundidades[n * MUESTRAS + i],
        huellas: huellas.get(marca.hito), estaba: tapadas.has(id),
      })
      if (tapada) ahora.add(id); else ahora.delete(id)
    })
    const cambio = ahora.size !== tapadas.size || [...ahora].some((id) => !tapadas.has(id))
    tapadas = ahora
    return cambio
  }

  /**
   * Mide después el último cuadro sin medir. El destino y la cámara siguen siendo los de ese cuadro (solo cambian al
   * dibujar otro), así que no se pide ninguno: pedirlo haría que, con una GPU más lenta que la pantalla, la vista
   * quieta se redibujara sin fin.
   */
  function programar() {
    if (reloj !== null || leyendo || !siguiente) return
    reloj = setTimeout(() => {
      reloj = null
      const pedido = siguiente
      siguiente = null
      if (pedido) medir(pedido)
    }, Math.max(0, ultima + intervalo - performance.now()))
  }

  /** Después de dibujar la escena en `cuadro` (el destino del acabado, con su profundidad): lee la de `candidatas`. */
  async function medir(pedido) {
    const { cuadro, candidatas, camera, vista } = pedido
    if (rota || !cuadro?.depthTexture || !candidatas.length) return
    if (leyendo || reloj !== null || performance.now() - ultima < intervalo) { siguiente = pedido; programar(); return }
    leyendo = true
    ultima = performance.now()
    const lista = candidatas.slice(0, maximo)
    lista.forEach((c, n) => muestrasDe(c).forEach(([x, y], i) => posiciones.setXYZ(n * MUESTRAS + i, x / vista.ancho, 1 - y / vista.alto, 0)))
    posiciones.needsUpdate = true
    geometria.setDrawRange(0, lista.length * MUESTRAS)
    material.uniforms.tProf.value = cuadro.depthTexture
    material.uniforms.uCuadro.value = { x: cuadro.viewport.z, y: cuadro.viewport.w }
    inversa.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert()
    const camara = { near: camera.near, far: camera.far }
    try {
      renderer.setRenderTarget(destino)
      renderer.render(escena, camaraFija)
      renderer.setRenderTarget(null)
      await renderer.readRenderTargetPixelsAsync(destino, 0, 0, MUESTRAS, lista.length, bytes.subarray(0, 4 * MUESTRAS * lista.length))
      if (anotar(lista, camara, vista)) alCambiar()
    } catch (e) {
      // sin lectura no se sabe qué tapa qué: los carteles vuelven a verse todos, como antes
      rota = true
      tapadas = new Set()
      console.warn(`marcas tapadas: ${e?.message ?? 'no se pudo leer la profundidad'}`)
      alCambiar()
    } finally {
      leyendo = false
    }
    programar()
  }

  return {
    medir,
    tapada: (id) => tapadas.has(id),
    /** Para las pruebas: las tapadas de la última lectura, y si no queda ninguna en camino ni por hacer. */
    get lista() { return [...tapadas] },
    get alDia() { return !leyendo && !siguiente },
  }
}

/**
 * Lo que usa el visor (src/main.js): engancha el que mide a la `capa` de las marcas apenas llegan las huellas de los
 * `hitos` (una promesa). `cuadro(destino, camera)` va después de dibujar cada cuadro.
 * (Argumentos sueltos, sin objeto: la llamada va en el JS de entrada, que está en su tope.)
 */
export function vigilarTapadas(capa, hitos, coords, renderer, pedirCuadro) {
  let tapadas = null
  const listo = hitos.then((lista) => {
    tapadas = crearTapadas({ renderer, huellas: huellasEnMundo(lista, coords), alCambiar: () => pedirCuadro(2) })
    capa.ponerTapada(tapadas.tapada)
    pedirCuadro(2)
  }).catch((e) => console.warn(`marcas tapadas: ${e?.message ?? 'no llegaron las huellas'}`))
  return {
    listo,
    cuadro(destino, camera) {
      if (capa.prendida) tapadas?.medir({ cuadro: destino, candidatas: capa.candidatas, camera, vista: { ancho: innerWidth, alto: innerHeight } })
    },
  }
}
