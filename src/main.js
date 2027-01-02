import { alturaDeFachadas } from './graficos/detalle-medio.js'
import { plegarCronologia } from './visita-compacta.js'
import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, Mesh, BufferAttribute,
  CanvasTexture, TextureLoader, SRGBColorSpace, Color, Timer, HemisphereLight, DirectionalLight, LinearFilter, RGFormat,
} from 'three'
import { cargarPak } from './pak.js'
import { cargarIndiceCampos, rutaCampo } from './campos-textura.js'
import { pedirDato } from './temprano.js'
import { pedirBytes } from './datos-compactos.js'
import { crearMascara } from './mascaras.js'
import { registrarServiceWorker, avisarLoBajado } from './registrar-sw.js'
import { crearPlanoPorNiveles, nivelNecesario, NIVEL_CHICO, NIVEL_4K } from './plano-niveles.js'
import { crearCasas } from './casas.js'
import { soltarArreglosAlSubir, datosParaColision } from './ciudad-geometria.js'
import { pedirCiudad } from './ciudad-pedido.js'
import { levantarCentro } from './centro-pedido.js'
import { RUTA_PAK_DEL_CENTRO, BALDOSAS_DEL_CENTRO } from './ciudad-centro.js'
import { trabajadorUnico } from './trabajador-unico.js'
import { nivelSuperficies, usaDetalleDeZona } from './graficos.js'
import { crearMaterialCiudad, crearMaterialSombraCiudad } from './material.js'
import { depurarCunas1772 } from './manzanas/cunas-1772.js'
import { cargarArboles } from './arboles.js'
import { HITOS_LIVIANOS } from './hitos/livianos.js'
import { conInsistencia, conReintento } from './reintento.js'
import { zonasDeSupresion } from './hitos/suprimir.js'
import { crearMallaHitos } from './hitos/malla.js'
import { deUnCanal } from './textura-canal.js'
import { pedirHitos } from './pedir-hitos.js'
import { acercar, pasoDeCuadro } from './animar.js'
import { crearBuscador } from './buscador/interfaz.js'
import { crearTeselasFinas, usarTeselasFinas, mostrarDetalleDelPlano } from './teselas.js'
import {conElSilencio,planoBaseDe,campoDeEpoca} from './el-silencio-epoca.js'
import { conTope, crearPedidoReintentable, urlCancelable } from './pedido-reintentable.js'
import { crearLineaDeTiempo, crearSecuencia, escalaCrece, PRIMERA_EPOCA } from './epocas.js'
import { crearPlanosDeEpoca, planoDeEpoca } from './planos.js'
import { SIN_PLANO } from './shader/plano.js'
import { crearCoords } from './coords.js'
import { visitaPlaza } from './vista-plaza.js'
import { crearCamara } from './camara.js'
import { decodificarRelieve, crearRelieve, uniformsRelieve, ponerRelieve, ponerMallaDelSuelo, alturaSuelo, hinchado, subdivisionDeLaHoja, terrazasDeHitos } from './relieve.js'
import { COLOR_MESA } from './mesa.js'
import { vectorSol, ajustesDeAcabado, esRenderPorSoftware } from './luz.js'
import { crearAcabado } from './acabado.js'
import { distanciaDeVuelo } from './marcas.js'
import { crearCapaMarcas } from './marcas-capa.js'
import { ordenDeVitrina } from './vitrina.js'
import './marcas.css'
import { crearVisorDiferido } from './visor-plano-boton.js'
import './visor-plano.css'
import { engancharFichas } from './ficha-panel.js'
import { crearAcerca } from './acerca-panel.js'
import { debeMostrarIntro, recordarIntro } from './intro.js'
import { debeArrancar, esperaDeArranque, velocidadDeOla, vistaDeHoja, VISTA_CENTRO, DURACION_VUELO_S } from './arranque.js'
import { accionDeTecla, movimientoDeTecla } from './controles.js'
import { esLiviano, esMinimo, preferenciaDeEnergia, proporcionDePixeles, cuantosTrabajadores, anisotropiaMaxima, dimensionesProvisorias, detalleDe } from './calidad.js'
import { leerPerdidas, bajarNivel, alPerder, mostrarAviso, ESPERA_DEL_CONTEXTO_MS } from './contexto-perdido.js'
import { crearResolucionAdaptable, escalaDeDibujo } from './resolucion.js'
import { NIVELES } from './plano-niveles.js'
import { crearModoDiferido, crearTurnos, crearVentanaDeModos } from './modo-diferido.js'
import { crearMenuRecorrer } from './recorrer.js'
import { crearCielo, cuantoCielo } from './cielo.js'

const params = new URLSearchParams(location.search)
// La compilación de retirada desactiva también las superficies de enlaces guardados.
if (import.meta.env.VITE_DETALLE === 'apagado') params.set('detalleZona', '0')
const conLaboratorio = params.get('laboratorio') === '1'
let laboratorio = null
// si ni el aviso completo (src/sin-webgl.js) llega a bajar
const AVISO_SIN_WEBGL = 'Tu navegador no puede mostrar la ciudad en 3D: no se pudo encender WebGL.'
const EXAGERACION = 1.3 // el valle se lee mejor con el relieve un poco exagerado

// --- la bienvenida y el «Acerca» (src/acerca-panel.js): antes que nada, para que la bienvenida se vea mientras
// carga el plano y sus teclas valgan antes que las de los demás paneles. No esperan a nada ni frenan la carga ---
const crecePedido = pedirDato('datos/crece.json').then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then(j=>({...j,epocas:conElSilencio(j.epocas)}))
crecePedido.catch(() => {}) // sin crece.json (la demo de CI) no hay línea de tiempo: se avisa más abajo
// las huellas de los hitos (qué techos y árboles quita cada uno) recién hacen falta cuando llegan las casas y los
// árboles: van en otro bloque (src/hitos/huellas.js), que se pide ya y baja mientras tanto, fuera del JS de entrada.
// Si el pedido falla no queda guardado: el siguiente que las necesite (otra vez 1946) las vuelve a pedir
const hitosConHuellas = conReintento(() => import('./hitos/huellas.js').then((m) => m.HITOS_CON_HUELLAS))
hitosConHuellas().catch(() => {}) // se pide ya; el error lo informa quien las usa (las casas, los árboles)
// lo que cada acción de src/controles.js hace acá; las funciones se declaran más abajo
const HACER = {
  color: () => alternarColor(),
  hoy: () => alternarHoy(),
  nombres: () => alternarMarcas(),
  plano: () => visorPlano?.abrir(),
  buscar: () => buscador.enfocar(),
  acerca: () => acerca.abrir(),
}
let listo = false // el módulo terminó de arrancar: ya se puede levantar la ciudad
let crecerPedido = false // «Ver crecer la ciudad» se tocó antes de tiempo: se cumple al estar listo
let andarAlLlegar = false // …o antes de que llegara la línea de tiempo: echa a andar cuando llegue
const almacen = () => localStorage
const conTorre = !conLaboratorio && params.get('torre') === '1'
const conIntro = !conTorre && !conLaboratorio && debeMostrarIntro(params, almacen)
let introCerrada = () => {}
const cierreDeIntro = new Promise((r) => { introCerrada = r })
const acerca = crearAcerca({
  boton: document.getElementById('ayuda'), desde: PRIMERA_EPOCA, acciones: Object.keys(HACER),
  mostrarIntro: conIntro,
  alCerrarIntro: () => { recordarIntro(almacen); introCerrada() },
  alVerCrecer: () => { if (listo) verCrecer(); else crecerPedido = true },
  pedirEpocas: () => crecePedido.then((j) => j.epocas),
  pedirCreditos: ({ leerCreditos }) => leerCreditos((url) => fetch(url)),
  commit: typeof __COMMIT__ === 'undefined' ? null : __COMMIT__, // lo pone vite.config.js al construir
})
/** Levanta la ciudad y echa a andar la línea de tiempo (si esta copia la trae). */
function verCrecer() {
  levantar(true)
  if (lineaDeTiempo) lineaDeTiempo.andar(); else andarAlLlegar = true
}

const meta = await pedirDato('datos/ciudad.json')
  .then((r) => { if (!r.ok) throw new Error(`datos/ciudad.json: ${r.status}`); return r.json() })
  .catch((e) => {
    document.getElementById('loading').textContent = 'No se pudo cargar el plano. Recarga la página para intentarlo de nuevo.'
    throw e
  })
const coords = crearCoords(meta.plano)
const { hoja } = coords

// sin contexto WebGL no hay ciudad (three.js lanza un error): el cartel de carga pasa a ser el aviso, con los
// planos como imágenes (#594). El aviso llega con un import() aparte: solo lo baja quien lo necesita
// los contextos que ya perdió esta pestaña: cada uno baja un nivel de calidad (src/contexto-perdido.js)
const pestaña = () => sessionStorage
const perdidas = leerPerdidas(pestaña)
const pantalla = { ancho: screen.width, alto: screen.height }
let renderer
try {
  renderer = new WebGLRenderer({
    antialias: false, powerPreference: preferenciaDeEnergia({ params, pantalla, memoria: navigator.deviceMemory, perdidas }),
  })
} catch (e) {
  await import('./sin-webgl.js')
    .then((m) => { m.mostrarSinWebgl({ pedirIndice: () => fetch('plano/epocas.json').then((r) => (r.ok ? r.json() : null)) }) })
    .catch(() => {
      document.body.classList.add('sin-webgl')
      document.getElementById('loading').setAttribute('role', 'alert')
      document.getElementById('loading').textContent = AVISO_SIN_WEBGL
    })
  throw e // corta el módulo aquí, como el error de los datos de arriba
}
const maxTextura = renderer.capabilities.maxTextureSize
// el nivel mínimo (src/calidad.js) es el liviano y, además, sin sombras, un píxel por punto y un solo worker
const minimoDelEquipo = esMinimo({ params, memoria: navigator.deviceMemory })
const { liviano, minimo } = bajarNivel({
  liviano: minimoDelEquipo || esLiviano({ params, maxTextura, pantalla, memoria: navigator.deviceMemory }), minimo: minimoDelEquipo,
}, perdidas)
const anisotropia = anisotropiaMaxima({ maxAnisotropia: renderer.capabilities.getMaxAnisotropy(), liviano, minimo })
const soltarGeometriaFija = !params.has('arreglos') && !params.has('capture')
renderer.setPixelRatio(proporcionDePixeles({ dpr: devicePixelRatio, liviano, minimo, captura: params.has('capture') }))
renderer.setSize(innerWidth, innerHeight)
document.getElementById('view').appendChild(renderer.domElement)
// la vista no tiene texto: su nombre accesible dice qué es y cómo se mueve (el resto, en #sobre y en el «Acerca»)
renderer.domElement.setAttribute('role', 'img')
renderer.domElement.setAttribute('aria-label', 'La ciudad en 3D sobre el plano. Muévete con las flechas, gira con Mayús y las flechas, acércate con + y −.')
// si el equipo se queda sin memoria gráfica y pierde el contexto: sin preventDefault el navegador no lo devuelve.
// Al volver se recarga con un nivel menos; en el mínimo, o si no vuelve, se avisa (src/contexto-perdido.js)
const avisarSinMemoria = () => mostrarAviso(document, () => location.reload())
let esperaDelContexto = 0
let alVolver = null // qué hacer cuando vuelva el contexto; la pérdida se anota una sola vez, al perderlo
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  // El contexto restaurado ya no tiene los buffers cedidos a la GPU.
  // Hasta la recarga, tampoco se pueden subir baldosas en cuadros de reposo.
  renderer.setAnimationLoop(null)
  laboratorio?.cerrar()
  alVolver ??= alPerder({ minimo, almacen: pestaña, perdidas })
  esperaDelContexto = setTimeout(avisarSinMemoria, ESPERA_DEL_CONTEXTO_MS)
})
renderer.domElement.addEventListener('webglcontextrestored', () => {
  clearTimeout(esperaDelContexto)
  if (alVolver === 'recargar') location.reload()
  else avisarSinMemoria()
})
const gl = renderer.getContext()
const gpu = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
const porSoftware = esRenderPorSoftware(gpu) // SwiftShader en CI y en los E2E: cuadros de segundos


const scene = new Scene()
scene.background = new Color(COLOR_MESA) // fuera de la hoja: la mesa (src/mesa.js)
let altoFachadas = alturaDeFachadas(renderer.domElement)
const camera = new PerspectiveCamera(35, innerWidth / innerHeight, 5, 60000)

// --- render bajo demanda: solo se dibuja mientras haya cuadros pedidos ---
let pendientes = 3
const pedirCuadro = (n = 2) => { pendientes = Math.max(pendientes, n) }
// (lo que pasa dentro de la caja del buscador, de la bienvenida o del «Acerca» no cambia la vista: escribir
// o leer el panel con la rueda no redibuja la ciudad)
for (const ev of ['pointerdown', 'pointerup', 'keydown', 'wheel', 'focus']) {
  addEventListener(ev, (e) => { if (!e.target?.closest?.('#buscar, #intro, #acerca')) pedirCuadro(3) }, { capture: true, passive: true })
}
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight)
  altoFachadas = alturaDeFachadas(renderer.domElement)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  pedirCuadro(3)
})

// --- luz y material compartido por el suelo y la ciudad ---
scene.add(new HemisphereLight(0xfff4e0, 0x6b5a48, 1.6))
const sol = new DirectionalLight(0xfff1d6, 2.2)
sol.position.fromArray(vectorSol()).multiplyScalar(2500) // la dirección del sol es una sola (src/luz.js)
scene.add(sol)
// el relieve: sus uniforms van en el material; sin relieve.bin la hoja queda lisa
// los hitos de una manzana entera en ladera se asientan en una terraza: el plano de la ladera (src/relieve.js)
const terrazas = terrazasDeHitos(HITOS_LIVIANOS, coords)
const relieveU = uniformsRelieve(hoja, terrazas)
relieveU.uExageracion.value = Number(params.get('exagerar')) || EXAGERACION
let relieve = null
const ciudad = crearMaterialCiudad({
  plano: meta.plano, metro: meta.plano.metro, mapa: cuadriculaProvisoria(), relieve: relieveU,
  superficies: nivelSuperficies(params, { minimo, liviano }),
})
// el cielo: papel en tinta, celeste en color; en el mapa, al alejarse, se funde con la mesa (src/cielo.js)
let zona = null
const desactivarZona = params.getAll('sinDetalle')
ciudad.U.uDetalleZona = { value: 0 }
ciudad.U.uEstatua = { value: 0 } // 1: la estatua detallada (src/estatua/) en vez de la silueta de los hitos
const cielo = crearCielo({ U: ciudad.U })
scene.add(cielo.malla)

// --- la hoja del plano: el suelo, con el mismo material (pisos = 0 en aInfo), subdividida para
// apoyarse en el relieve ---
const cuadrosDelSuelo = subdivisionDeLaHoja(porSoftware)
const suelo = new PlaneGeometry(hoja.ancho, hoja.alto, ...cuadrosDelSuelo).rotateX(-Math.PI / 2)
ponerMallaDelSuelo(relieveU, hoja, cuadrosDelSuelo) // los puentes empalman con el suelo dibujado, no con el relieve fino
suelo.translate(hoja.x0 + hoja.ancho / 2, 0, hoja.z0 + hoja.alto / 2)
suelo.setAttribute('aInfo', new BufferAttribute(new Float32Array(suelo.attributes.position.count * 4), 4))
suelo.setAttribute('aAncla', new BufferAttribute(new Float32Array(suelo.attributes.position.count * 2), 2))
if (soltarGeometriaFija) soltarArreglosAlSubir(suelo)
ciudad.suelo = new Mesh(suelo, ciudad.material)
scene.add(ciudad.suelo)

// El relieve puede llegar durante el import de detalle colonial, antes de pedir los hitos.
let hitos = null, hitosSilencio = null, hitosSilencioLejos = null
const relievePedido = cargarRelieve().catch((e) => console.warn(`relieve: ${e.message}`))

async function cargarRelieve() {
  // el compacto si el release lo trae (src/datos-compactos.js): pesa la cuarta parte
  relieve = crearRelieve(decodificarRelieve(await pedirBytes('datos/relieve.bin', pedirDato)), hoja, terrazas)
  ponerRelieve(relieveU, relieve)
  casas.ponerRelieve(alturaDelTerreno)
  for (const m of [hitos, hitosSilencio, hitosSilencioLejos]) m?.ponerRelieve(alturaDelTerreno)
  pedirCuadro(3)
}

/**
 * Carga progresiva (src/plano-niveles.js): primero.webp (1024) para el primer cuadro y después chico (2048).
 * Los de 4096 y 8192 se piden recién cuando la vista se acerca tanto que hacen falta (en el ciclo de render);
 * con ellos suben también las máscaras de suelo y de rótulos. Las teselas finas de 3072 van aparte.
 */
const planoBase = crearPlanoPorNiveles({
  cargar: (url) => cargarTextura(url, true),
  poner: (t) => ponerTextura(ciudad.U.uMapa, t),
  alSubir: (nivel) => { if (nivel >= NIVEL_4K) mejorarMascaras() },
})
async function cargarPlano() {
  await planoBase.pedir(0) // sin el primero no hay plano: queda la cuadrícula
  // si el chico falla, un cuadro más: con el render quieto, nadie volvería a mirar qué nivel pide la vista
  await planoBase.pedir(NIVEL_CHICO).catch(() => pedirCuadro(3))
}
// (después de crear planoBase: llamarla antes fallaba sin avisar y la hoja quedaba con la cuadrícula)
cargarPlano().catch(() => { /* todavía no hay escaneo procesado: queda la cuadrícula */ })

async function cargarTextura(url, esColor, señal) {
  if (/\/(?:suelo-manzanas(?:-modernas)?|crece|calles-1772)\.png$/.test(url)) {
    url = rutaCampo(url, await cargarIndiceCampos(), liviano)
  }
  let t
  if (esColor && (url.startsWith('plano/f/') || url.startsWith('plano/1946/'))) {
    const { decodificarPlano } = await import('./decodificar-plano.js')
    t = await decodificarPlano(url, señal)
  } else {
    const deBlob = señal && await urlCancelable(url, señal)
    t = await new TextureLoader().loadAsync(deBlob || url).finally(() => deBlob && URL.revokeObjectURL(deBlob))
  }
  if (esColor) t.colorSpace = SRGBColorSpace // la máscara de suelo son datos, no color
  t.anisotropy = anisotropia
  return t
}

/** Un campo de datos (las calles de época): sin espacio de color ni mipmaps, que promediarían distancias. */
async function cargarCampo(url, señal) {
  const t = await cargarTextura(url, false, señal)
  t.generateMipmaps = false
  t.minFilter = LinearFilter
  return t
}

/** Las calles de una época y, si los trae, sus cauces (`conMipmap`). Son dos canales: en RG ocupan la mitad de memoria. */
async function cargarCallesYAgua(url, conMipmap) {
  const t = await (conMipmap ? cargarTextura(url, false) : cargarCampo(url))
  t.format = RGFormat
  return t
}

function ponerTextura(uniforme, t) {
  const anterior = uniforme.value
  uniforme.value = t
  // las ranuras de teselas inactivas usan el plano general de respaldo: que no queden con el liberado
  ciudad.U.uFino.value = ciudad.U.uFino.value.map((v) => (v === anterior ? t : v))
  anterior?.dispose()
  pedirCuadro(3)
}

// --- teselas finas: de cerca, las cuatro de 3072 px que rodean lo que se mira (solo en el nivel completo) ---
const DIST_TESELAS_M = 2000 // más cerca que esto, un texel de la textura de 8192 (~1,1 m) ocupa más de un píxel
let teselas = null
if (!liviano && !minimo) {
  fetch('plano/laminas.json').then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then((laminas) => {
    if (!usarTeselasFinas({ laminas, maxTextura, liviano, minimo })) return // la GPU no las admite: queda la textura general
    teselas = crearTeselasFinas({
      laminas, cargar: (url, señal) => cargarTextura(url, true, señal), U: ciudad.U, pedirCuadro, respaldo: () => ciudad.U.uMapa.value,
    })
    pedirCuadro(3) // si la cámara ya está cerca y el render quedó quieto, que empiece a pedir teselas
  }).catch((e) => console.warn(`teselas: ${e.message}`))
}

// --- la ciudad y la ola (sale de la plaza y se apura hacia las orillas: src/arranque.js) ---
let olaObjetivo = 0
// la ola llega hasta la esquina más lejana de la hoja (el terreno se hincha en toda ella)
let olaMax = Math.hypot(Math.max(-hoja.x0, hoja.x0 + hoja.ancho), Math.max(-hoja.z0, hoja.z0 + hoja.alto)) + ciudad.U.uAnchoOla.value
let arboles = null
let datosCiudad = null // las partes de ciudad.pak, con la vida que dejan los hitos: el modo a pie choca con ellas
let casasListas = false
const sinTrabajadores = params.has('sintrabajador') || typeof Worker !== 'function'
// las casas, una malla por baldosa (src/casas.js): van llegando de a una, las del centro primero
// (sus arreglos se sueltan al subirlos a la GPU: son cientos de MB; ?arreglos los conserva, para depurar)
const casas = crearCasas({ material: ciudad.material, materialDeSombra: crearMaterialSombraCiudad(ciudad.U), soltarArreglos: !params.has('arreglos') })
scene.add(casas.grupo)
// hasta dónde sube el shader lo que está en (x, z) con la ciudad en pie: para la caja de cada baldosa
const alturaDelTerreno = (x, z) => relieve.alturaEn(x, z) * relieveU.uExageracion.value
let primerasCasas = () => {}
/** Llegó lo que se ve en la época con que abre el sitio: la entrada ya puede levantar la ciudad. */
const primerasCasasPedidas = new Promise((ok) => { primerasCasas = ok })
// el contenido del «Acerca», cuando ya no le quita red a lo que se ve (#663); si no llega, se pide al abrir el panel
primerasCasasPedidas.then(() => acerca.precargar()).catch(() => {})
// las casas se levantan en workers, para que la página no se congele mientras tanto (src/ciudad-pedido.js);
// ?sintrabajador las levanta en este hilo (para comparar, o si los workers dan problemas)
const crearTrabajador = sinTrabajadores ? null
  : () => new Worker(new URL('./ciudad-trabajador.js', import.meta.url), { type: 'module' })
const cuantosDeCasas = cuantosTrabajadores({ nucleos: navigator.hardwareConcurrency, liviano, software: porSoftware, minimo })
// con un solo worker de casas (el nivel mínimo, el render por software), el centro y la ciudad entera lo comparten,
// uno detrás de otro, en vez de abrir dos (src/trabajador-unico.js)
const unico = crearTrabajador && cuantosDeCasas === 1 ? trabajadorUnico(crearTrabajador) : null
const conTrabajador = unico ? { crearTrabajador: unico.crear, soltarTrabajador: unico.soltar } : { crearTrabajador }
const equipo = { params, pantalla, maxTextura, memoria: navigator.deviceMemory, perdidas, porSoftware }
const [graficos, detalleColonial, torre, entorno, despliegue] = await import('./graficos/capas.js')
  .then(m => m.cargarCapas({ equipo, gpu, renderer, sol, minimo, cielo, conTorre, conLaboratorio, coords, ciudad, liviano,
    pedirCuadro, obtenerArboles: () => arboles }))
  .catch(error => {
    console.warn('Sin detalle gráfico', error)
    return [{ modo: 'clasico', detalleColonial: false }, null, null]
  })
if (detalleColonial) scene.add(detalleColonial.grupo)
if (torre) scene.add(...torre.grupos)

// --- las guacamayas (specs/18-guacamayas.md): la capa llega con un import() cuando ya están todas las casas, para no
// atrasarlas, y nunca en calidad mínima; mientras tanto se guardan sus perchas, que vienen con cada baldosa ---
let guacamayas = null
let perchas = minimo ? null : []
const PARTES_DEL_PAK = { vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, historia1946: Uint8Array, marcos: Float32Array, alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array }
/** Una baldosa de casas que llega (del pak del centro o del entero): la que ya está no se agrega dos veces. */
function llegoBaldosa(baldosa) {
  if (casas.tiene(baldosa.id, baldosa.pase)) return
  detalleColonial?.agregar(baldosa.paquete)
  torre?.agregar(baldosa.paquete)
  casas.agregar(baldosa)
  perchas?.push(baldosa.perchas)
  olaMax = Math.max(olaMax, casas.alcance + 400)
  pedirCuadro(3)
}
// el centro primero (src/ciudad-centro.js, #614 fase 3.2): su pak pesa una fracción del entero; con sus cuatro
// baldosas la entrada ya puede levantar la ciudad, y el resto llega después con el pak entero
let llegoElPakEntero = false
let centroLevantando = null // mientras el centro usa el worker (no mientras baja: eso puede tardar o quedarse colgado)
levantarCentro({
  cargarCentro: async () => {
    const centro = await cargarPak(RUTA_PAK_DEL_CENTRO, PARTES_DEL_PAK, pedirDato)
    return depurarCunas1772(centro, meta.plano.metro).datos
  },
  yaEstaLaEntera: () => llegoElPakEntero,
  // (se anota en el mismo instante en que empieza, para que el pak entero que llegue después lo vea)
  levantar: (datos) => (centroLevantando = hitosConHuellas().then((conHuellas) => pedirCiudad({
    datos, zonas: zonasDeSupresion(conHuellas), plano: meta.plano, ...conTrabajador, conFrentes: detalleColonial?.conFrentes, primera: PRIMERA_EPOCA,
    soloBaldosas: BALDOSAS_DEL_CENTRO, alLlegar: llegoBaldosa, alTerminarPase(pase) { if (pase === 0) primerasCasas() },
  }))),
  avisar: (m) => console.warn(m),
})
// apenas baja el pak entero, el centro que todavía no empezó ya no hace falta (levantarCentro lo descarta)
const pakEntero = cargarPak('datos/ciudad.pak', PARTES_DEL_PAK, pedirDato).then((pak) => {
  llegoElPakEntero = true
  return depurarCunas1772(pak, meta.plano.metro)
})
const patiosRetirados = pakEntero.then(({ patios }) => patios, () => [])
const casasPedidas = Promise.all([pakEntero, hitosConHuellas()]).then(async ([{ datos }, conHuellas]) => {
  // con un solo worker, la ciudad entera espera a que el centro lo suelte, si lo está usando
  if (unico) await centroLevantando?.catch(() => {})
  // donde hay un hito modelado a mano, la casa genérica de ese lugar no nace (src/hitos/suprimir.js): lo deciden los
  // workers con las zonas de los hitos, cada uno con sus casas (#422, C1b), y avisan la vida que queda; hasta entonces
  // el modo a pie no tiene con qué chocar
  return pedirCiudad({
    datos, zonas: zonasDeSupresion(conHuellas), plano: meta.plano, ...conTrabajador, conFrentes: detalleColonial?.conFrentes,
    alSuprimir(vida) { datosCiudad = { ...datos, vida } },
    // primero lo que se ve en la época con que abre el sitio; el resto, después
    primera: PRIMERA_EPOCA, cuantos: cuantosDeCasas,
    alLlegar: llegoBaldosa, yaEstan: () => casas.claves,
    alTerminarPase(pase) { if (pase === 0) primerasCasas() },
  })
}).then(() => {
  datosCiudad = datosCiudad && datosParaColision(datosCiudad)
  casasListas = true
  detalleColonial?.finalizar()
  torre?.finalizar()
  pedirCuadro(3)
}).catch((e) => console.warn(`ciudad: ${e.message}`)).finally(() => {
  unico?.cerrar() // ya no hay más casas que levantar
  primerasCasas() // con casas o sin ellas, la entrada sigue
})
casasPedidas.then(() => {
  // los árboles, después de la ciudad entera (quien espera a los árboles sabe que ya llegó todo lo demás)
  // los árboles, después de la ciudad: una malla instanciada que comparte sus uniforms (src/arboles.js)
  return Promise.all([hitosConHuellas(), patiosRetirados]).then(([reservas, patios]) =>
    cargarArboles('datos/arboles.bin', { coords, U: ciudad.U, reservas: [...reservas, ...patios] })
  ).then((m) => {
    arboles = m
    entorno?.bosque(m)
    recortePendiente?.(m)
    recortePendiente = null
    scene.add(m)
    pedirCuadro(3)
  })
}).catch((e) => console.warn(`árboles: ${e.message}`))

// --- los hitos: edificios y lugares modelados a mano, por baldosas y con los uniforms de la ciudad ---
// (se construyen en un worker: en este hilo eran más de un segundo y medio de página congelada al arrancar)
let detalleSilencio = null, arboles1946 = null, crece1946 = null, creceBase = null, recortePendiente = null
// 1946 espera a El Silencio y a su entorno con un tope (#663): si lo vence, los intentos pendientes se abandonan
// (src/pedido-reintentable.js: se cortan sus pedidos de red) y lo que contesten tarde no entra a la escena;
// elegir 1946 otra vez los repite
const entorno1946 = crearPedidoReintentable(async señal => {
  const [campo, bosque, { prepararRecorte1946 }] = await Promise.all([
    cargarCampo('plano/1946/crece.png', señal),
    hitosConHuellas().then(reservas => cargarArboles('datos/arboles-1946.bin', { coords, U: ciudad.U, reservas, señal })),
    import('./monte-1946.js'),
  ])
  if (señal.aborted) return
  const recortar = prepararRecorte1946(campo.image, coords, meta.plano)
  if (arboles) recortar(arboles)
  else recortePendiente = recortar
  crece1946 = campo
  arboles1946 = bosque
  entorno?.bosque(bosque)
  scene.add(bosque)
  pedirCuadro(3)
})
const silencio1946=crearPedidoReintentable((señal)=>{
  const pedir=(nivel)=>pedirHitos({plano:meta.plano,soloSilencio:true,nivel,tope:nivel?0:ESPERA_1946_MS,crearTrabajador:sinTrabajadores?null:()=>new Worker(new URL('./hitos-trabajador.js',import.meta.url),{type:'module'})})
  const armar=(datos,agrupar=null)=>crearMallaHitos({U:ciudad.U,datos,agrupar,alturaEn:relieve?alturaDelTerreno:null,soltar:soltarGeometriaFija})
  return pedir(null).then(datos=>{
    if(señal.aborted)return
    hitosSilencio=armar(datos);hitosSilencio.name='el-silencio';scene.add(hitosSilencio);ciudad.U.uHitosEnEscena.value.y=1;pedirCuadro(3)
    // el juego reducido para verlo de lejos (src/hitos/detalle.js): llega después y, si falla, queda el entero
    Promise.all([pedir('lejos'),import('./hitos/detalle.js')]).then(([lejos,{crearDetalleDeHitos,prepararLote}])=>{
      hitosSilencioLejos=armar(lejos,prepararLote);hitosSilencioLejos.name='el-silencio-lejos';hitosSilencioLejos.visible=hitosSilencio.visible
      detalleSilencio=crearDetalleDeHitos({cerca:hitosSilencio,lejos:hitosSilencioLejos,liviano})
      detalleSilencio.actualizar(camera);scene.onBeforeRender=detalleSilencio.antesDeDibujar(camera);scene.add(hitosSilencioLejos);pedirCuadro(3)
    }).catch(e=>console.warn(`el silencio de lejos: ${e.message}`))
  })
})
const hitosPedidos = pedirHitos({
  plano: meta.plano,
  crearTrabajador: sinTrabajadores ? null : () => new Worker(new URL('./hitos-trabajador.js', import.meta.url), { type: 'module' }),
}).then((datos) => {
  // por baldosas, como las casas (src/hitos/malla.js); aVida queda en JS: los tests la leen y la tocan
  hitos = crearMallaHitos({ U: ciudad.U, datos, alturaEn: relieve ? alturaDelTerreno : null, soltar: soltarGeometriaFija, conservar: ['aVida'] })
  entorno?.hitos(hitos.material)
  scene.add(hitos)
  ciudad.U.uHitosEnEscena.value.x = 1 // recién ahora el suelo les deja el lugar (src/relieve.js)
  pedirCuadro(3)
}).catch((e) => console.warn(`hitos: ${e.message}`))

// --- la línea de tiempo: 1578 → 1936; cada época llega como una ola desde la plaza ---
const DURACION_EPOCA_S = 3.5
const OLA_EPOCA_MAX_M = 9000 // más que la distancia de la plaza a la esquina más lejana de la hoja
// la ola espera al plano de su época (el nivel chico) hasta este tiempo; si no llega, sale igual con el
// de 1936 debajo y el plano viejo aparece cuando llegue
const ESPERA_PLANO_MS = 2500
// 1946 no puede salir sin El Silencio ni su entorno (se vería una mezcla de épocas): los espera hasta este tope
// y, si no llegan, vuelve a la época anterior con el aviso de reintento. Holgado: en una conexión lenta el
// campo de 1946 (~0,5 MB) tarda varios segundos. Construir El Silencio no gasta este tope (src/pedir-hitos.js, #672).
// `?espera1946=<ms>` lo cambia (pruebas)
const ESPERA_1946_MS = Number(params.get('espera1946')) > 0 ? Number(params.get('espera1946')) : 20000
let lineaDeTiempo = null
let plegarFecha = () => {}
let epocaPedida = null // la época que pidió la vitrina antes de que llegara la línea de tiempo (crece.json)
let visorPlano = null // el plano de la época, aparte (P; el botón en src/visor-plano-boton.js, el panel llega con import())
let secuencia = null
let planos = null
let sueloManzanasListo = false
let sueloManzanasPedido = null
let manzanasModernasPedido = null
// los campos de manzanas se bajan recién cuando hacen falta: el colonial (1772-1889) solo aporta verdor en color,
// y el moderno (1911-1946, ~4,3 MB) solo se lee desde la época 4
// El campo puede llegar antes que las casas. Pintarlo ya y corregir los
// patios del paquete anterior cuando se conozcan, sin frenar el cambio de año.
function alRecibirSuelo(textura, rect, primera) {
  pedirCuadro(3)
  patiosRetirados.then(async (patios) => {
    if (!patios.length) return
    const { limpiarSueloCunas } = await import('./manzanas/suelo-cunas.js')
    limpiarSueloCunas(renderer, textura.value, rect.value, meta.plano, patios, primera)
    pedirCuadro(3)
  }).catch(e => console.warn('suelo de los patios', e))
}
function pedirSueloManzanas() {
  if (!sueloManzanasListo || params.has('planos')) return null
  return (sueloManzanasPedido ??= import('./suelo-manzanas.js')
    .then(({ cargarSueloManzanas }) => cargarSueloManzanas({ U: ciudad.U, plano: meta.plano, cargar: cargarCampo }))
    .then(() => alRecibirSuelo(ciudad.U.uManzanasSuelo, ciudad.U.uManzanasRect, 1))
    .catch((e) => console.warn(`suelo de manzanas: ${e.message}`)))
}
function pedirManzanasModernas() {
  if (!sueloManzanasListo || params.has('planos')) return null
  return (manzanasModernasPedido ??= import('./cargar-manzanas-modernas.js')
    .then(({ cargarManzanasModernas }) => cargarManzanasModernas({ U: ciudad.U, plano: meta.plano, cargar: cargarCampo }))
    .then(() => alRecibirSuelo(ciudad.U.uManzanasModernas, ciudad.U.uManzanasModernasRect, 4))
    .catch((e) => console.warn(`suelo moderno: ${e.message}`)))
}
// el plano calzado de cada época (plano/epocas.json, tools/planos-epocas.mjs); sin él, siempre 1936
// (con un tope: si el índice no responde, la línea de tiempo arranca igual)
const ESPERA_INDICE_MS = 5000
// Las hojas anteriores siguen detrás de ?planos (T25b). La nueva vista1946
// carga siempre su plano calzado, también en el visor documental.
// El tope no descarta el índice, solo deja arrancar sin él: cuando llega tarde se adopta y la época que se
// está mirando recibe su plano. Cuando el tope se escribió, el índice solo alimentaba ?planos y perderlo no
// costaba nada; desde que 1946 trae su plano calzado siempre, 5 s de demora dejaban la sesión entera sin
// planos de época —1946 incluida—, sin reintento y con solo un aviso en la consola (#433).
const indicePedido = fetch('plano/epocas.json')
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
  .catch((e) => { console.warn(`planos de época: ${e.message}`); return { planos: [] } })
const indicePlanos = Promise.race([
  indicePedido,
  new Promise((ok) => setTimeout(() => ok(null), ESPERA_INDICE_MS)),
])
Promise.all([crecePedido, indicePlanos])
  .then(([{ epocas, celda_m }, indice]) => {
    const U = ciudad.U
    sueloManzanasListo = true
    let deEpoca = indice?.planos ?? []
    if (!indice) console.warn(`planos de época: plano/epocas.json no respondió en ${ESPERA_INDICE_MS} ms; se adopta cuando llegue`)
    const crearPlanos = () => crearPlanosDeEpoca({
      planos: deEpoca, hoja: meta.plano, cargar: (url) => cargarTextura(url, true), U, pedirCuadro,
      vacio: SIN_PLANO, liviano, maxTextura,
    })
    planos = crearPlanos()
    const planoDe = (i) => i===6 ? (deEpoca.some(p=>p.año===1946)?1946:null) : params.has('planos') ? planoDeEpoca(epocas[i]?.año, deEpoca)?.año ?? null : null
    // arranca en la primera época sin ola; después, una ola por vez (lo elegido durante una, espera)
    U.uEpocaDe.value = U.uEpocaA.value = PRIMERA_EPOCA
    U.uOlaEpoca.value = OLA_EPOCA_MAX_M
    planos.usar(planoDe(PRIMERA_EPOCA), planoDe(PRIMERA_EPOCA))
    // el índice que llegó tarde: se adopta y la época que se está mirando pide su plano (si ya era 1946,
    // aparece ahí mismo; si no, lo recibirá cuando la elijan). El juego de planos que se reemplaza se armó
    // con la lista vacía, así que no tiene ninguna textura que liberar: nunca pudo cargar una.
    if (!indice) indicePedido.then((tarde) => {
      if (!tarde.planos?.length) return
      deEpoca = tarde.planos
      planos = crearPlanos()
      planos.usar(planoDe(U.uEpocaDe.value), planoDe(U.uEpocaA.value))
      pedirCuadro(3)
    })
    secuencia = crearSecuencia((de, a) => {
      const esperar = new Promise((ok) => setTimeout(ok, ESPERA_PLANO_MS))
      const modernas = a >= 4 ? Promise.race([pedirManzanasModernas(), esperar]) : null
      Promise.all([Promise.race([planos.preparar(planoDe(a)), esperar]), modernas, a===6?Promise.all([silencio1946.pedir(),conTope(entorno1946.pedir(),ESPERA_1946_MS,`1946 no respondió en ${ESPERA_1946_MS} ms`)]):null]).then(() => {
        planos.usar(planoDe(de), planoDe(a))
        planos.preparar(planoDe(a + 1)) // ▶ las recorre en orden: la siguiente, precargada
        if(crece1946&&(de===6||a===6))U.uCrece.value=crece1946
        else if(creceBase)U.uCrece.value=creceBase
        U.uEpocaDe.value = de
        U.uEpocaA.value = a
        U.uOlaEpoca.value = 0
        pedirCuadro(3)
      }).catch(e=>{
        if(e.vencio){silencio1946.abandonar();entorno1946.abandonar()}
        secuencia.cancelar(de);lineaDeTiempo.elegir(de);
        plegarFecha(false)
        document.querySelector('#epocas .pie').textContent='No se pudo cargar esta vista. Puedes volver a elegirla para reintentar.';
        console.warn(`época: ${e.message}`);pedirCuadro(3)
      })
    }, PRIMERA_EPOCA)
    lineaDeTiempo = crearLineaDeTiempo({
      contenedor: document.getElementById('epocas'), epocas, desde: PRIMERA_EPOCA,
      alElegir: (i) => { if (i >= 4) pedirManzanasModernas(); pedirTranviasMov(i); secuencia.elegir(i); visorPlano?.elegir(planoBaseDe(epocas, epocas[i])) },
    })
    visorPlano = crearVisorDiferido({
      contenedor: document.getElementById('epocas'), liviano, añoBase: epocas.at(-1).base ?? epocas.at(-1).año,
      base: ['plano/chico.webp', liviano ? 'plano/medio-4k.webp' : 'plano/medio.webp'],
      indice: () => fetch('plano/epocas.json').then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then((j) => j.planos),
    })
    plegarFecha = plegarCronologia(document.getElementById('epocas'), pedirCuadro)
    visorPlano.elegir(planoBaseDe(epocas, epocas[lineaDeTiempo.actual]))
    // el panel (~3 kB con gzip) se pide ya, fuera del JS de entrada: si bajara recién al tocar el botón, con
    // el hilo principal ocupado levantando una época el visor tardaría segundos en abrir (lo vio el E2E de 1946)
    visorPlano.precargar()
    pedirMascaras() // el agua, para la hoja en tinta de antes de 1936
    // las calles de 1772 sobre el suelo liso de su época (src/calles-epoca.js); con ?planos se ve el plano de la época
    if (!params.has('planos')) {
      // (con el bloque del suelo, que se pide enseguida: ni pesa en el JS de entrada ni es otro archivo)
      import('./suelo-manzanas.js').then((m) => m.cargarCallesDeEpoca(1772, { U, plano: meta.plano, epocas, cargar: cargarCallesYAgua }))
        .then(() => pedirCuadro(3))
        .catch((e) => console.warn(`calles de época: ${e.message}`))
      if (colorObjetivo > 0 || U.uColor.value > 0) pedirSueloManzanas()
      if (PRIMERA_EPOCA >= 4 || (epocaPedida !== null && epocaPedida >= 4)) pedirManzanasModernas()
    }
    if (epocaPedida !== null) lineaDeTiempo.elegir(epocaPedida)
    if (andarAlLlegar) lineaDeTiempo.andar()
    cargarTextura('plano/crece.png', false).then((t) => {
      // etapas codificadas: un mipmap las promediaría y el borde de la ciudad cambiaría de época a lo lejos
      t.generateMipmaps = false
      t.minFilter = LinearFilter
      const { width: cols, height: rows } = t.image
      U.uCreceEscala.value.fromArray(escalaCrece(meta.plano, { cols, rows }, celda_m ?? 8))
      creceBase=t;U.uCrece.value=campoDeEpoca(t,crece1946,U.uEpocaDe.value,U.uEpocaA.value,U.uOlaEpoca.value<OLA_EPOCA_MAX_M);pedirCuadro(3)
    }).catch((e) => console.warn(`crece: ${e.message}`))
  }).catch((e) => {ciudad.U.uEpocaDe.value=ciudad.U.uEpocaA.value=5;pedirCuadro(3);console.warn(`épocas: ${e.message}`)}) // sin crece.json: base1936; no suprimir el barrio por una vista futura que no se puede abrir.
// Sin índice de épocas se conserva la base de1936, sin sustituir solares por hitos no cargados.

let olaElegida = false // alguien levantó o acostó la ciudad: la entrada (arrancar) no la vuelve a levantar
function levantar(arriba = olaObjetivo === 0) {
  olaElegida = true
  olaObjetivo = arriba ? olaMax : 0
  pedirCuadro(3)
}

// --- tinta ⇄ color: la máscara de suelo y la de rótulos del plano las usan el color y, antes de 1936, la
// hoja en tinta (src/shader/papel.js): se bajan cuando arranca la línea de tiempo o se prende el color ---
const DURACION_COLOR_S = 1.2
let colorObjetivo = 0
// las máscaras van al paso del plano (src/mascaras.js): de 2048 mientras alcanza el plano chico; las de 4096,
// cuando la vista se acerca (mejorarMascaras) y el equipo no es liviano
const mascaraDeSuelo = crearMascara({
  nombre: 'suelo', chica: 'plano/suelo-2k.webp', completa: 'plano/suelo.webp',
  cargar: (url) => cargarTextura(url, false), poner: (t) => ponerTextura(ciudad.U.uSuelo, t),
})
// sin la máscara de rótulos todo anda igual: el plano se marca entero, con sus nombres
const mascaraDeRotulos = crearMascara({
  nombre: 'rótulos del plano', chica: 'plano/rotulos-2k.webp', completa: 'plano/rotulos.webp',
  // (el shader la lee solo en rojo, src/shader/suelo.js: se sube con un canal)
  cargar: (url) => cargarTextura(url, false).then(deUnCanal), poner: (t) => ponerTextura(ciudad.U.uRotulos, t),
})
function pedirMascaras() {
  mascaraDeSuelo.pedir()
  mascaraDeRotulos.pedir()
}
function mejorarMascaras() {
  if (liviano) return
  mascaraDeSuelo.mejorar()
  mascaraDeRotulos.mejorar()
}
function alternarColor(prender = colorObjetivo === 0) {
  colorObjetivo = prender ? 1 : 0
  const boton = document.getElementById('color')
  boton.setAttribute('aria-pressed', String(prender))
  boton.classList.toggle('on', prender)
  // un botón de ícono (la gota): lo que hace va en su nombre accesible y en su título
  const accion = prender ? 'Ver en tinta' : 'Ver en color'
  boton.setAttribute('aria-label', accion)
  boton.title = `${accion} (C)`
  if (prender) {
    pedirMascaras()
    pedirSueloManzanas()
  }
  pedirCuadro(3)
}

// --- lo de hoy (H): la Caracas actual en rojo; sus texturas se bajan la primera vez que se prende ---
const DURACION_HOY_S = 0.8
let hoyObjetivo = 0
let hoyPedido = null
function alternarHoy(prender = hoyObjetivo === 0) {
  hoyObjetivo = prender ? 1 : 0
  const boton = document.getElementById('hoy')
  boton.setAttribute('aria-pressed', String(prender))
  boton.classList.toggle('on', prender)
  document.body.classList.toggle('hoy', prender)
  if (prender) hoyPedido ??= cargarHoy().catch((e) => { hoyPedido = null; console.warn(`hoy: ${e.message}`) })
  capaHoy?.activar(prender)
  if (prender) callesPedidas ??= cargarRotulos().catch((e) => { callesPedidas = null; console.warn(`calles: ${e.message}`) })
  pedirCuadro(3)
}

// --- los nombres de las calles de hoy: un canvas 2D sobre la vista, sin eventos (src/calles.js) ---
let rotulos = null
let callesPedidas = null
async function cargarRotulos() {
  const { cargarCalles, crearRotulos } = await import('./calles.js') // solo hacen falta con «lo de hoy»
  const indice = await cargarCalles('datos/', coords)
  const lienzo = Object.assign(document.createElement('canvas'), { id: 'calles' })
  lienzo.setAttribute('aria-hidden', 'true')
  lienzo.style.pointerEvents = 'none'
  renderer.domElement.after(lienzo)
  rotulos = crearRotulos({
    lienzo, indice, altura: sueloEn,
    tamaño: () => ({ ancho: innerWidth, alto: innerHeight, dpr: params.has('capture') ? 1 : devicePixelRatio }),
  })
  pedirCuadro(3)
}

/** Sus texturas: la de lejos al encender; la de cerca, solo mientras la vista la aprovecha (src/hoy-capa.js). */
let capaHoy = null
async function cargarHoy() {
  const { crearCapaHoy } = await import('./hoy-capa.js')
  capaHoy = crearCapaHoy({
    U: ciudad.U, cargar: (url, señal) => cargarTextura(url, false, señal), // datos, no color: sin sRGB
    maxTextura, liviano, anchoHoja: hoja.ancho, pedirCuadro,
  })
  capaHoy.activar(hoyObjetivo === 1)
  pedirCuadro(3)
}

document.getElementById('color').addEventListener('click', () => alternarColor())
document.getElementById('hoy').addEventListener('click', () => alternarHoy())
addEventListener('keydown', (e) => {
  // la vista con el teclado: flechas, Mayús y flechas, + y − (WCAG 2.1.1; la ayuda sale de la misma tabla)
  const movimiento = movimientoDeTecla(e)
  if (movimiento) {
    e.preventDefault()
    girarVitrina = false // quien mueve la vista con el teclado la maneja (en la vitrina deja de girar)
    if (movimiento.tipo === 'mover') cam.mover(movimiento.dx, movimiento.dy)
    else if (movimiento.tipo === 'girar') cam.girar(movimiento.giro, movimiento.inclinar)
    else cam.acercar(movimiento.veces)
    return
  }
  // los atajos salen de la tabla de src/controles.js (la misma que muestra el «Acerca»); los controles con
  // foco conservan su teclado (Espacio activa el botón, se escribe en los campos)
  const accion = accionDeTecla(e, Object.keys(HACER))
  if (!accion) return
  e.preventDefault()
  HACER[accion.id]()
})

// la altura del suelo tal como se dibuja: la cámara mira siempre al terreno
const sueloEn = (x, z) => alturaSuelo(relieve, x, z,
  { ola: ciudad.U.uOla.value, anchoOla: ciudad.U.uAnchoOla.value, exageracion: relieveU.uExageracion.value })
const cam = crearCamara(camera, renderer.domElement, { pedirCuadro, hoja, suelo: sueloEn })

// --- los modos de recorrido: a pie (T60) y en avión (T61); mientras duran, la cámara del mapa espera ---
const avisoModo = document.getElementById('modo')
const TEXTO_MODO = Object.freeze({
  caminar: { boton: 'Caminar', titulo: 'A pie', raton: 'WASD o flechas para correr, Mayús para caminar, arrastra para mirar. Esc vuelve al mapa.', dedos: 'Mueve el mando para caminar; al borde para correr. Arrastra en la mitad derecha para mirar.' },
  manejar: { boton: 'Manejar', titulo: 'En coche', raton: 'W y S aceleran y frenan, A y D giran, V cambia la vista, B la bocina, O el sonido, N otro vehículo, Q y E el año. Esc se baja.', dedos: 'Un dedo acelera y gira, como un joystick.' },
  volar: { boton: 'Volar', titulo: 'En avión', raton: 'A y D giran, W y S suben y bajan, Mayús acelera, Q y E cambian el año. Esc aterriza.', dedos: 'Un dedo gira y sube o baja.' },
})
let callarAyuda = null
let plantasDeHitos = [], pisosDeHitos = []
const conPlantas = () => aPie.activo || enCoche.activo
// si no llegan, se vuelven a pedir solas mientras dure el modo: el modo rehace su rejilla al recibirlas
const pedirPlantasDeHitos = conInsistencia(() => Promise.all([import('./hitos/plantas.js'), import('./hitos/pisos.js')]).then(([m, p]) => {
  plantasDeHitos = m.plantasParaCaminar()
  pisosDeHitos = p.pisosParaCaminar()
  if (conPlantas()) pedirCuadro(2)
}), { sigue: conPlantas, alFallar: (e) => console.warn(`plantas de hitos: ${e.message}`) })
// los tres modos no viajan en el JS de entrada (#422): se piden al abrir «Recorrer», mientras se elige uno
const pedirModos = () => {
  for (const modo of Object.values(MODOS)) modo.pedir().catch((e) => console.warn(`modo de recorrido: ${e.message}`))
}
const menuRecorrer = crearMenuRecorrer({
  grupo: document.getElementById('recorrer-grupo'), boton: document.getElementById('recorrer'),
  alAbrir: () => { pedirPlantasDeHitos(); pedirModos() },
})
/** Lo común a los modos al entrar o salir: clases del body, botones y el cartel (su ayuda se calla a los 12 s). */
function cambioDeModo(nombre, dentro) {
  document.body.classList.toggle('modo', dentro)
  document.body.classList.toggle(`modo-${nombre}`, dentro)
  const boton = document.getElementById(nombre)
  boton.querySelector('.rotulo').textContent = dentro ? 'Volver al mapa' : TEXTO_MODO[nombre].boton
  if (dentro) menuRecorrer.cerrar()
  boton.setAttribute('aria-pressed', String(dentro))
  avisoModo.hidden = !dentro
  avisoModo.classList.remove('callado')
  clearTimeout(callarAyuda)
  if (!dentro) return
  // se entró a un modo: a pie y al manejar se choca con las plantas de los hitos, que vienen aparte (por el botón, por el
  // menú o por window.lab: el pedido va aquí para que ningún camino entre sin ellas)
  if (nombre === 'caminar' || nombre === 'manejar') pedirPlantasDeHitos()
  const t = TEXTO_MODO[nombre]
  avisoModo.querySelector('.titulo').textContent = t.titulo
  alturaMostrada = null // el letrero se acaba de reescribir: el bucle vuelve a poner la altura o la velocidad
  avisoModo.querySelector('.raton').textContent = t.raton
  avisoModo.querySelector('.dedos').textContent = t.dedos
  callarAyuda = setTimeout(() => avisoModo.classList.add('callado'), 12000)
}
// sus teclas, en captura y antes que las de la ficha, como cuando se creaban aquí (src/modo-diferido.js)
const ventanaDeModos = crearVentanaDeModos()
const aPie = crearModoDiferido(() => import('./a-pie-modo.js').then((m) => m.crearModoAPie({
  camera, lienzo: renderer.domElement, ventana: ventanaDeModos, cam, coords, suelo: sueloEn, pedirCuadro,
  casas: () => datosCiudad, hitos: () => plantasDeHitos, pisos: () => pisosDeHitos, hoja, U: ciudad.U, epoca: () => ciudad.U.uEpocaA.value, alCambiar: (dentro) => cambioDeModo('caminar', dentro),
})))
const enAvion = crearModoDiferido(() => import('./volar-modo.js').then((m) => m.crearModoVolar({
  camera, lienzo: renderer.domElement, ventana: ventanaDeModos, cam, escena: scene, suelo: sueloEn, hoja, pedirCuadro,
  cambiarEpoca: (d) => lineaDeTiempo?.elegir(lineaDeTiempo.actual + d), alCambiar: (dentro) => cambioDeModo('volar', dentro),
})))
const enCoche = crearModoDiferido(() => import('./manejar-modo.js').then((m) => m.crearModoManejar({
  camera, lienzo: renderer.domElement, ventana: ventanaDeModos, cam, escena: scene, coords, suelo: sueloEn, pedirCuadro,
  casas: () => datosCiudad, hitos: () => plantasDeHitos, pisos: () => pisosDeHitos, hoja, U: ciudad.U, epoca: () => ciudad.U.uEpocaA.value,
  cambiarEpoca: (d) => lineaDeTiempo?.elegir(lineaDeTiempo.actual + d),
  alCambiar: (dentro, v) => {
    if (!document.body.classList.contains('modo-manejar') || !dentro) cambioDeModo('manejar', dentro)
    if (dentro) { avisoModo.querySelector('.titulo').textContent = v.nombre; alturaMostrada = null }
  },
})))
/** Cada modo entra con su botón (y otro toque lo saca); al entrar a uno, los demás se cierran. */
const MODOS = Object.freeze({ caminar: aPie, volar: enAvion, manejar: enCoche })
// mientras un modo baja: si se toca otro, entra el último que se tocó; si se toca el mismo, no entra (como el
// toque que lo saca cuando ya entró)
const turnoDeModo = crearTurnos()
for (const [nombre, modo] of Object.entries(MODOS)) {
  document.getElementById(nombre).addEventListener('click', async (e) => {
    const boton = e.currentTarget
    if (modo.activo) { modo.salir(); return }
    const turno = turnoDeModo(nombre)
    if (!turno) return
    for (const otro of Object.values(MODOS)) otro.salir()
    if (nombre === 'caminar' || nombre === 'manejar') pedirPlantasDeHitos() // antes de entrar: el pedido viaja mientras se arma la rejilla
    levantar(true)
    let real
    try {
      real = await modo.pedir()
    } catch (error) {
      if (turno.vigente()) boton.title = 'No se pudo cargar este modo: prueba de nuevo en un momento'
      console.warn(`modo de recorrido: ${error.message}`)
      return
    } finally {
      turno.cerrar()
    }
    if (!turno.vigente()) return
    if (!real.entrar()) boton.title = 'Las casas todavía no llegaron: prueba en un momento'
  })
}
let alturaMostrada = null // lo último que el bucle puso en el letrero del modo (altura o velocidad); null: ponerlo

// --- las marcas (M): los nombres de los lugares, por época, en una capa de DOM sobre la vista (src/marcas.js) ---
const sinAnimar = matchMedia('(prefers-reduced-motion: reduce)')
let marcasManuales = false
const actualizarVisita = visitaPlaza({
  cam, camera, levantar, sinAnimar, fisica: !!entorno?.luz,
  alCambiar(activa) {
    plegarFecha(activa)
    if (!marcasManuales) alternarMarcas(!activa, false)
  },
})
// los nombres no viajan en el JS de entrada (#422): src/marcas-datos.js (~48 kB gzip con los módulos que reúne)
// llega con un import() mientras la ciudad se levanta, y la capa los dibuja desde el cuadro siguiente
let marcasDelMapa = null
let tapadas // qué carteles tapa lo que está dibujado delante (src/marcas-tapadas.js)
const marcas = crearCapaMarcas({
  contenedor: document.getElementById('marcas'),
  tamaño: () => ({ ancho: innerWidth, alto: innerHeight }),
  altura: sueloEn,
  alSobre: (marca) => { if (marca) fichas?.precargar(); pedirCuadro(2) },
  alAbrir(marca) {
    // la cámara vuela al lugar (nunca se aleja); la ficha se abre con el evento (src/ficha-panel.js)
    const destino = { x: marca.x, z: marca.z, dist: distanciaDeVuelo(marca.nivel, { ahora: cam.now.dist, destino: cam.goal.dist }) }
    if (sinAnimar.matches) cam.jump(destino); else cam.volar(destino)
    marcas.alAbrirMarca?.(marca)
    dispatchEvent(new CustomEvent('abrirmarca', { detail: marca }))
  },
})
function alternarMarcas(prender = !marcas.prendida, manual = true) {
  if (manual) marcasManuales = true
  marcas.mostrar(prender)
  const boton = document.getElementById('nombres')
  boton.setAttribute('aria-pressed', String(prender))
  boton.classList.toggle('on', prender)
  pedirCuadro(3)
}
document.getElementById('nombres').addEventListener('click', () => alternarMarcas())
const marcasPedidas = import('./marcas-del-mapa.js').then((m) => {
  marcasDelMapa = m.marcasDelMapa({ hitos: HITOS_LIVIANOS, coords })
  marcas.ponerMarcas(marcasDelMapa)
  tapadas = m.vigilarTapadas(marcas, hitosConHuellas(), coords, renderer, pedirCuadro)
  pedirCuadro(2)
}).catch((e) => console.warn(`marcas: ${e.message}`))
// --- las fichas: al abrir una marca, el panel con sus nombres, su texto por época y sus fotos (src/ficha-panel.js) ---
// las partes de las fichas, en reposo después de las casas del centro: con la red lenta le quitaban ancho de banda
// al pak del centro y a las marcas (#663; esperar solo a que baje el pak no adelanta la ola, specs/10 § 8)
const fichas = engancharFichas({ capa: marcas, U: ciudad.U, despues: primerasCasasPedidas })
if (params.has('sinmarcas')) alternarMarcas(false)

// --- los trenes (#554): la capa llega con un import(), después del relieve (para la montaña), y nunca en calidad
// mínima. Con «reducir movimiento» no se pide; si el visitante lo quita con la página abierta, se pide entonces, y
// la capa se esconde sola si lo vuelve a prender. Solo pide cuadros con un tren a la vista (src/trenes/capa.js) ---
let trenes = null
let trenesPedidos = null
function pedirTrenes() {
  if (minimo || sinAnimar.matches) return
  trenesPedidos ??= relievePedido.then(() => import('./trenes/capa.js')).then(({ crearCapaTrenes, sueloDeLaHoja }) => {
    trenes = crearCapaTrenes({
      coords, U: ciudad.U, pedirCuadro, minimo, suelo: sueloDeLaHoja({ sueloEn, hoja, U: ciudad.U }),
      alturaEn: relieve ? (px, py) => { const p = coords.aMundo(px, py); return relieve.alturaEn(p.x, p.z) } : null,
      quieto: ['capture', 'vitrina', 'quieto'].some((p) => params.has(p)),
      reducirMovimiento: () => sinAnimar.matches, pestañaVisible: () => document.visibilityState === 'visible',
    })
    scene.add(trenes.grupo)
    pedirCuadro(2)
  }).catch((e) => { trenesPedidos = null; console.warn(`trenes: ${e.message}`) })
}
pedirTrenes()

// --- los tranvías en movimiento (#735): misma puerta que los trenes (import diferido, quieto, reducir movimiento,
// calidad mínima). Un coche por ruta principal de 1889 (caballos) y 1911 (eléctrico); no entran en manejar.js.
// Se piden al elegir una de esas dos épocas: quien no entra a ellas no baja nada ---
const EPOCAS_CON_TRANVIA = Object.freeze([3, 4])
let tranviasMov = null
let tranviasMovPedidos = null
function pedirTranviasMov(epoca) {
  if (minimo || sinAnimar.matches || !EPOCAS_CON_TRANVIA.includes(epoca)) return
  tranviasMovPedidos ??= relievePedido.then(() => import('./tranvias-mov/capa.js')).then(({ crearCapaTranvias, sueloDeLaHoja }) => {
    tranviasMov = crearCapaTranvias({
      coords, U: ciudad.U, pedirCuadro, minimo, liviano, suelo: sueloDeLaHoja({ sueloEn, hoja, U: ciudad.U }),
      quieto: ['capture', 'vitrina', 'quieto'].some((p) => params.has(p)),
      reducirMovimiento: () => sinAnimar.matches, pestañaVisible: () => document.visibilityState === 'visible',
    })
    scene.add(tranviasMov.grupo)
    pedirCuadro(2)
  }).catch((e) => { tranviasMovPedidos = null; console.warn(`tranvías: ${e.message}`) })
}
pedirTranviasMov(PRIMERA_EPOCA)
if (!minimo) casasPedidas.then(() => import('./guacamayas/capa.js')).then((m) => m.cargarCapaGuacamayas({
  perchas, U: ciudad.U, suelo: (x, z) => (relieve ? alturaDelTerreno(x, z) : 0), pedirCuadro, liviano, porSoftware, altoPx: () => renderer.domElement.height,
  quieto: ['capture', 'vitrina', 'quieto'].some((p) => params.has(p)),
  reducirMovimiento: () => sinAnimar.matches, pestañaVisible: () => document.visibilityState === 'visible',
})).then((capa) => {
  guacamayas = capa
  scene.add(capa.grupo)
  pedirCuadro(2)
}).catch((e) => console.warn(`guacamayas: ${e.message}`)).finally(() => { perchas = null })
// --- la estatua de Bolívar de cerca (specs/19-estatua-bolivar.md): baja al acercarse a la plaza, nunca en calidad mínima ---
let estatua = null
if (!minimo) casasPedidas.then(() => Promise.all([import('./estatua/capa.js'), import('./hitos/datos/plaza-bolivar.js')])).then(([m, { plazaBolivar: p }]) => {
  estatua = m.crearCapaEstatua({ U: ciudad.U, centro: coords.aMundo(p.x, p.y), eje: p.eje, liviano: liviano || porSoftware, pedirCuadro })
  scene.add(estatua.grupo)
  pedirCuadro(2)
}).catch((e) => console.warn(`estatua: ${e.message}`))
sinAnimar.addEventListener('change', () => { pedirTrenes(); pedirTranviasMov(lineaDeTiempo?.actual); pedirCuadro(2) })

// --- la vitrina (T71): embebido en edificios.html, el visor obedece las órdenes del mismo origen (src/vitrina.js) ---
const VITRINA = Object.freeze({ dist: 320, pitch: 0.75, giro: 0.12 }) // m, rad, rad/s alrededor del edificio
let girarVitrina = false
if (params.has('vitrina')) {
  document.body.classList.add('vitrina')
  let porId = new Map() // las órdenes nombran marcas: se atienden desde que llegan (el aviso «lista» las espera)
  marcasPedidas.then(() => { porId = new Map((marcasDelMapa ?? []).map((m) => [m.id, m])) })
  renderer.domElement.addEventListener('pointerdown', () => { girarVitrina = false }) // quien toca la vista, la maneja
  addEventListener('message', (e) => {
    const orden = ordenDeVitrina(e, location.origin)
    if (!orden) return
    // la página que embebe pudo empezar a escuchar después del aviso «lista» (postMessage no guarda mensajes):
    // pregunta y se le contesta, como el aviso, cuando ya llegaron las marcas: entonces el visor está listo
    if (orden.tipo === 'pregunta') {
      if (e.source === window.parent && window.parent !== window) marcasPedidas.then(() => window.parent.postMessage({ vitrina: 'lista' }, location.origin))
    } else if (orden.tipo === 'ir' && porId.has(orden.id)) {
      const m = porId.get(orden.id)
      const destino = { x: m.x, z: m.z, dist: VITRINA.dist, pitch: VITRINA.pitch }
      if (sinAnimar.matches) cam.jump(destino); else cam.volar(destino)
      girarVitrina = !sinAnimar.matches
    } else if (orden.tipo === 'epoca') {
      if (lineaDeTiempo) lineaDeTiempo.elegir(orden.indice); else epocaPedida = orden.indice
    } else if (orden.tipo === 'levantar') {
      levantar(true)
    } else if (orden.tipo === 'girar') {
      girarVitrina = orden.si && !sinAnimar.matches
    }
  })
}

// --- la luz y el acabado: sombras arrojadas, contorno a tinta, bruma y grano de papel (src/acabado.js) ---
// En los recorridos el mapa se queda en pausa. La bruma sigue el mismo foco que las teselas.
function distanciaDeFoco() {
  if (aPie.activo || enCoche.activo) return 0
  return enAvion.activo ? enAvion.modo.altura : cam.now.dist
}

const acabado = crearAcabado({
  gradacion: entorno?.gradacion,
  muestreo: entorno && { hdr: !!entorno.luz, pedido: params.get('msaa'), liviano, minimo, software: porSoftware },
  renderer, scene, camera, U: ciudad.U,
  ajustes: ajustesDeAcabado({ params, liviano, software: porSoftware, maxTextura, minimo }),
  limite: { x0: hoja.x0, z0: hoja.z0, x1: hoja.x0 + hoja.ancho, z1: hoja.z0 + hoja.alto },
  vista: () => cam.now, distanciaDeFoco,
})

// --- el buscador: esquinas, cuadras y direcciones de hoy; su alfiler sigue al terreno (src/buscador/) ---
const buscador = crearBuscador({
  formulario: document.getElementById('buscar'), plano: meta.plano, coords, camera, cam, suelo: sueloEn, pedirCuadro,
  hitos: HITOS_LIVIANOS, epoca: () => lineaDeTiempo?.actual ?? null, animar: !params.has('capture'),
})

const reloj = new Timer()
// si los cuadros salen lentos mientras la vista se mueve, se dibuja con menos píxeles; quieta, con todos
// (src/resolucion.js). En las capturas y con render por software no: ahí importa que el cuadro sea el mismo
const resolucion = params.has('capture') || porSoftware ? null
  : crearResolucionAdaptable({ maxima: renderer.getPixelRatio(), minima: liviano || renderer.getPixelRatio() <= 1 ? 0.75 : 1 })
// el lienzo se queda con sus píxeles de siempre: con menos resolución, el acabado dibuja en una parte de su destino
// y la estira (sin recrear texturas); sin pasada de acabado no hay destino y cambian los píxeles del lienzo
const PIXELES_DEL_LIENZO = renderer.getPixelRatio()
const ponerPixeles = (p) => { if (!acabado.escalar(p / PIXELES_DEL_LIENZO)) renderer.setPixelRatio(p) }
let tic = 0
// ?medir: un panel con lo que cuesta cada cuadro (src/medir-panel.js); con él la vista se dibuja sin parar
const medicion = !params.has('medir') ? null : (await import('./graficos/medicion.js')).medir({
  renderer, scene, camera, acabado, laboratorio: () => laboratorio,
  contenedor: document.body,
  leer: () => ({
    llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles, pixeles: renderer.getPixelRatio() * (laboratorio ? 1 : acabado.estado.escala),
    lienzo: [renderer.domElement.width, renderer.domElement.height],
    heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
    nivel: NIVELES[planoBase.puesto]?.lado ?? null, calidad: minimo ? 'mínima' : liviano ? 'liviana' : 'completa',
  }),
})
// (three.js reinicia la cuenta en cada pase: para sumar los de un cuadro entero se reinicia a mano)
if (medicion) renderer.info.autoReset = false
let ticDibujado = -2
let racha = 0
const RACHA_DE_MOVIMIENTO = 4
let msDibujado = 0
// El contexto también puede perderse mientras se esperan las capas.
if (!alVolver && !gl.isContextLost()) renderer.setAnimationLoop((t) => {
  reloj.update(t)
  const dt = pasoDeCuadro(reloj.getDelta(), porSoftware)
  // (activo solo puede estar un modo que ya llegó: `.modo` es el de verdad)
  if (aPie.activo) {
    if (aPie.modo.update(dt)) pedirCuadro(2)
  } else if (enAvion.activo) {
    if (enAvion.modo.update(dt)) pedirCuadro(2)
    // la altura en el cartel, de a 10 m (no cada cuadro: es una región que se anuncia)
    const altura = Math.round(enAvion.modo.altura / 10) * 10
    if (altura !== alturaMostrada) avisoModo.querySelector('.titulo').textContent = `En avión · ${(alturaMostrada = altura)} m sobre el suelo`
  } else if (enCoche.activo) {
    if (enCoche.modo.update(dt)) pedirCuadro(2)
    const rotulo = `${enCoche.modo.vehiculo.nombre} · ${enCoche.modo.kmh} km/h`
    if (rotulo !== alturaMostrada) avisoModo.querySelector('.titulo').textContent = (alturaMostrada = rotulo)
  } else {
    if (girarVitrina) { cam.goal.yaw += VITRINA.giro * dt; pedirCuadro(2) }
    if (cam.update(dt)) pedirCuadro(2)
  }
  const { uOla, uColor } = ciudad.U
  if (uOla.value !== olaObjetivo) {
    uOla.value = acercar(uOla.value, olaObjetivo, velocidadDeOla(uOla.value, olaObjetivo > uOla.value) * dt)
    pedirCuadro(2)
  }
  const { uOlaEpoca } = ciudad.U
  if (uOlaEpoca.value < OLA_EPOCA_MAX_M) {
    uOlaEpoca.value = acercar(uOlaEpoca.value, OLA_EPOCA_MAX_M, (OLA_EPOCA_MAX_M / DURACION_EPOCA_S) * dt)
    if (uOlaEpoca.value >= OLA_EPOCA_MAX_M) { if(ciudad.U.uEpocaA.value<6&&creceBase)ciudad.U.uCrece.value=creceBase; secuencia?.termino() }
    pedirCuadro(2)
  }
  // de cada baldosa de casas solo se dibuja lo que vive en la época que se mira; mientras pasa la ola de una
  // época a otra, lo de las dos (src/casas.js)
  const epocaA = ciudad.U.uEpocaA.value
  actualizarVisita(epocaA)
  if (epocaA >= 4 && !manzanasModernasPedido) pedirManzanasModernas()
  if (casas.ponerEpocas(uOlaEpoca.value < OLA_EPOCA_MAX_M ? ciudad.U.uEpocaDe.value : epocaA, epocaA)) pedirCuadro(2)
  // los hitos leen la época de los uniforms; aquí, antes del mapa de sombras, que reparte lo que está visible
  // (su updateMatrixWorld vuelve a mirar al dibujar, pero eso llega después de la pasada de sombras)
  hitos?.ponerEpocas()
  hitosSilencio?.ponerEpocas()
  hitosSilencioLejos?.ponerEpocas()
  // de cada baldosa de El Silencio, el juego entero o el reducido según lo lejos que quede (src/hitos/detalle.js)
  if (detalleSilencio?.actualizar(camera)) pedirCuadro(2)
  if (uColor.value !== colorObjetivo) {
    uColor.value = acercar(uColor.value, colorObjetivo, dt / DURACION_COLOR_S)
    pedirCuadro(2)
  }
  if (uColor.value > 0 && !sueloManzanasPedido) pedirSueloManzanas()
  if (ciudad.U.uHoy.value !== hoyObjetivo) {
    ciudad.U.uHoy.value = acercar(ciudad.U.uHoy.value, hoyObjetivo, dt / DURACION_HOY_S)
    pedirCuadro(2)
  }
  if (torre?.actualizar(camera, sueloEn, uOlaEpoca.value >= OLA_EPOCA_MAX_M && uOla.value >= olaObjetivo && olaObjetivo > 0)) {
    acabado.invalidarSombras()
    pedirCuadro(2)
  }
  if (zona?.cuadro({
    epoca: epocaA, color: uColor.value === 1, hoy: ciudad.U.uHoy.value > 0,
    estable: uOlaEpoca.value >= OLA_EPOCA_MAX_M, desactivar: desactivarZona,
  }, (x, z) => (relieve ? alturaDelTerreno(x, z) : 0), camera.position,
  renderer.domElement.height * acabado.estado.escala * camera.projectionMatrix.elements[5] / 2)) acabado.invalidarSombras()
  entorno?.luz?.actualizar?.(ciudad.U.uHoy.value)
  entorno?.agua(camera)
  entorno?.atlas.actualizar(distanciaDeFoco(), uColor.value === 1 && !ciudad.U.uHoy.value,
    camera, renderer.domElement.height * acabado.estado.escala)
  const paso = aPie.modo?.pasoPeatonal ?? enCoche.modo?.pasoPeatonal
  if (detalleColonial?.actualizar(camera, [uOlaEpoca.value < OLA_EPOCA_MAX_M ? ciudad.U.uEpocaDe.value : epocaA, epocaA], sueloEn, torre?.sustituida, paso, altoFachadas, pisosDeHitos)) {
    acabado.invalidarSombras()
    pedirCuadro(2)
  }
  trenes?.actualizar({ camara: camera, epoca: ciudad.U.uEpocaA.value }) // pide sus cuadros solo con un tren a la vista
  tranviasMov?.actualizar({ camara: camera, epoca: ciudad.U.uEpocaA.value })
  if (estatua?.actualizar({
    posicion: camera.position, fov: camera.fov, zoom: camera.zoom, de: ciudad.U.uEpocaDe.value, a: epocaA,
    estable: uOlaEpoca.value >= OLA_EPOCA_MAX_M, levantada: uOla.value >= olaObjetivo && olaObjetivo > 0,
  })) {
    acabado.invalidarSombras()
    pedirCuadro(2)
  }
  guacamayas?.actualizar({
    camara: camera, recorre: aPie.activo || enCoche.activo || enAvion.activo, arboles: [arboles, arboles1946],
    holgado: !resolucion || resolucion.enMovimiento >= PIXELES_DEL_LIENZO,
  })
  tic++
  if (medicion) pedirCuadro(1)
  if (pendientes <= 0) {
    // la vista quedó quieta: si venía dibujándose con menos píxeles, un último cuadro con todos, en este mismo
    // callback (sin pasada de acabado, cambiar la proporción borra el lienzo: sin dibujar ahora, se vería un cuadro en blanco)
    const nitida = resolucion?.quieta() ?? null
    if (nitida === null) {
      // nadie pidió un cuadro: de paso, se sube a la GPU una baldosa de casas o de hitos de las que todavía no se vieron
      if (!casas.subirUna(renderer) && !hitos?.subirUna(renderer) && !hitosSilencio?.subirUna(renderer)) hitosSilencioLejos?.subirUna(renderer)
      return
    }
    ponerPixeles(nitida)
    pendientes = 1
  }
  pendientes--
  if (resolucion) {
    // varios cuadros seguidos: la vista se mueve, y lo que tardó el anterior dice si el equipo llega (un par de
    // cuadros sueltos, como los que siguen a una textura que llega o al cuadro nítido de la vista quieta, no cuentan)
    const ahora = performance.now()
    racha = tic - ticDibujado === 1 ? racha + 1 : 0
    // (mientras llega la ciudad no se mide: ahí los cuadros lentos son de la carga, no de dibujar)
    const cambio = casasListas && racha >= RACHA_DE_MOVIMIENTO ? resolucion.cuadro(ahora - msDibujado) : null
    if (cambio !== null) ponerPixeles(cambio)
    ticDibujado = tic
    msDibujado = ahora
  }
  buscador.dibujar() // el alfiler del buscador sigue a su punto del terreno
  // a pie, lo que se mira es donde está el caminante
  const recorrido = aPie.activo ? aPie.modo : enCoche.activo ? enCoche.modo : enAvion.activo ? enAvion.modo : null
  const enRecorrido = recorrido !== null
  const foco = enRecorrido ? { ...recorrido.estado, dist: distanciaDeFoco() } : cam.now
  const lado = Math.max(hoja.ancho, hoja.alto)
  cielo.mostrar(cuantoCielo({ recorre: enRecorrido, dist: foco.dist, lado }), { conMesa: !enRecorrido, altura: (camera.position.y - cam.now.y) / lado })
  if (teselas) {
    const { px, py } = coords.aPixel(foco.x, foco.z)
    const adonde = enRecorrido ? foco : cam.destino // en el mapa se piden las de adonde va la vista, no las del camino
    const usaHoja = mostrarDetalleDelPlano({
      color: uColor.value, epoca: epocaA, planos: params.has('planos'), transicion: uOlaEpoca.value < OLA_EPOCA_MAX_M,
    })
    teselas.update(px, py, usaHoja && foco.dist < DIST_TESELAS_M, {
      ...coords.aPixel(adonde.x, adonde.z), activo: usaHoja && adonde.dist < DIST_TESELAS_M,
    })
  }
  capaHoy?.mirar({
    dist: enRecorrido ? foco.dist : cam.destino.dist, pitch: enRecorrido ? undefined : cam.destino.pitch,
    altoPx: renderer.domElement.height, fov: camera.fov,
  })
  // el plano general, en el nivel que pide la vista; en el mapa, la de destino: un vuelo (también el de la
  // entrada, con guion) no baja los niveles intermedios por los que pasa. Se espera a que el chico haya
  // llegado o fallado: si falla, los de arriba igual se pueden pedir
  if (planoBase.puesto >= 0 && planoBase.resuelto >= NIVEL_CHICO) {
    planoBase.pedir(nivelNecesario({
      dist: enRecorrido ? foco.dist : cam.destino.dist, altoPx: renderer.domElement.height, fov: camera.fov, anchoHoja: hoja.ancho,
      liviano, maxTextura, distTeselas: teselas ? DIST_TESELAS_M : null,
    }))?.catch(() => {})
  }
  // los planos de época, igual: cada uno en el nivel que pide la vista (src/planos.js)
  planos?.pedirNivel({
    dist: enRecorrido ? foco.dist : cam.destino.dist, altoPx: renderer.domElement.height, fov: camera.fov,
    soloRecorte1946: uColor.value === 1 && colorObjetivo === 1 && !params.has('planos'),
  })
  // las marcas primero: sus carteles tienen prioridad sobre los nombres de las calles
  const { uEpocaDe, uEpocaA, uAnchoOla } = ciudad.U
  const paneles = marcas.prendida && !enRecorrido ? Array.from(
    document.querySelectorAll('#botones, #epocas, #buscar, #firma, #ficha.ver, #leyenda:not([hidden])'),
    elemento => elemento.getBoundingClientRect()).filter(r => r.width && r.height) : []
  const ocupados = marcas.dibujar({
    paneles,
    camera, dist: cam.now.dist,
    epoca: { de: uEpocaDe.value, a: uEpocaA.value, ola: uOlaEpoca.value, ancho: uAnchoOla.value },
    sube: (d) => hinchado(d, uOla.value, uAnchoOla.value),
  })
  // de los árboles, lo que vive en la época que se mira, entero de cerca y simple de lejos (src/arboles.js)
  // (el alto de la vista con todos sus píxeles, no el del lienzo: la resolución adaptable lo baja mientras la
  // vista se mueve, y con él los árboles cambiarían de detalle al empezar y al terminar cada arrastre)
  const { pixelesDeArbol } = detalleDe({ liviano, minimo })
  const altoDeVistaPx = innerHeight * proporcionDePixeles({ dpr: devicePixelRatio, liviano, minimo, captura: params.has('capture') })
  arboles1946?.actualizar({ camara:camera, epocas:[uOlaEpoca.value < OLA_EPOCA_MAX_M ? uEpocaDe.value : uEpocaA.value,uEpocaA.value], color:uColor.value, alturaEn:relieve ? alturaDelTerreno : null, altoPx: altoDeVistaPx, pixeles: pixelesDeArbol });
  arboles?.actualizar({
    camara: camera, color: ciudad.U.uColor.value, alturaEn: relieve ? alturaDelTerreno : null, altoPx: altoDeVistaPx, pixeles: pixelesDeArbol,
    epocas: [uOlaEpoca.value < OLA_EPOCA_MAX_M ? uEpocaDe.value : uEpocaA.value, uEpocaA.value],
  })
  fichas.actualizar() // con la ficha abierta, sigue a la época que llega con la ola
  rotulos?.dibujar({ camera, dist: cam.now.dist, x: cam.now.x, z: cam.now.z, opacidad: ciudad.U.uHoy.value, ocupados })
  if (medicion) { renderer.info.reset(); medicion.iniciar() }
  if(hitosSilencio)hitosSilencio.visible=uEpocaA.value>=6||(uOlaEpoca.value<OLA_EPOCA_MAX_M&&uEpocaDe.value>=6)
  if(hitosSilencioLejos)hitosSilencioLejos.visible=hitosSilencio.visible
  if (laboratorio) laboratorio.dibujar()
  else {
    acabado.dibujar()
    tapadas?.cuadro(acabado.destino, camera)
  }
  zona?.medir(performance.now(), {
    listo: casasListas && window.lab.ready,
    estable: uOlaEpoca.value >= OLA_EPOCA_MAX_M,
    nitida: !resolucion || resolucion.enMovimiento >= PIXELES_DEL_LIENZO,
    escala: escalaDeDibujo(acabado.estado.escala, renderer.getPixelRatio(), PIXELES_DEL_LIENZO),
    modo: aPie.activo ? 'pie' : enCoche.activo ? 'coche' : enAvion.activo ? 'avion' : 'mapa',
  }, camera)
  medicion?.cuadro(performance.now())
})

if (params.has('hoy')) alternarHoy(true)
document.body.classList.add('listo')
listo = true
if (crecerPedido) verCrecer()
if (!(torre && conTorre) && !conLaboratorio && debeArrancar(params) && !(detalleColonial && params.has('verbalcones'))) arrancar()
// la página que embebe la vitrina espera este aviso para mandar sus órdenes, que nombran marcas: va cuando llegaron
if (params.has('vitrina') && window.parent !== window) marcasPedidas.then(() => window.parent.postMessage({ vitrina: 'lista' }, location.origin))
window.lab = {
  estadoAtlas: () => entorno?.atlas.estado(),
  reflejos: activos => { entorno?.luz?.reflejos?.(activos); pedirCuadro(2) },
  estadoLuz: () => entorno?.luz?.estado() ?? null,
  renderer, scene, camera, cam, cielo, coords, meta, pedirCuadro, ciudad, levantar, alternarColor, alternarHoy, alternarMarcas, marcas, fichas, relieveU, sueloEn, acabado, ready: false,
  get relieve() { return relieve },
  get marcasDelMapa() { return marcasDelMapa },
  get casasListas() { return casasListas },
  graficos, torre,
  medicion,
  get laboratorio() { return laboratorio },
  detalleColonial,
  casas,
  get teselas() { return teselas },
  get arboles() { return arboles },
  get hitos() { return hitos },
  get hitosSilencio() { return hitosSilencio },
  get hitosSilencioLejos() { return hitosSilencioLejos },
  get trenes() { return trenes?.estado() ?? null },
  fijarTren: (ruta, t) => trenes?.fijar(ruta, t),
  get tranvias() { return tranviasMov?.estado() ?? null },
  fijarTranvia: (ruta, t) => tranviasMov?.fijar(ruta, t),
  get guacamayas() { return guacamayas },
  get estatua() { return estatua },
  get calles() { return rotulos },
  get lineaDeTiempo() { return lineaDeTiempo },
  get planos() { return planos },
  planoBase, liviano, minimo,
  get resolucion() { return resolucion },
  get visorPlano() { return visorPlano },
  // los modos de verdad una vez que llegaron (src/modo-diferido.js); antes, el envoltorio: { activo: false, … }
  get aPie() { return aPie.modo ?? aPie },
  get enAvion() { return enAvion.modo ?? enAvion },
  get enCoche() { return enCoche.modo ?? enCoche },
}
window.lab.buscador = buscador
// el botón «Gráficos» y el detalle por zona (src/graficos/zona.js), después de las casas para no frenar el arranque
if (usaDetalleDeZona(params)) casasPedidas.then(() => import('./graficos/zona.js')).then(({ crearZona }) => {
  zona = crearZona({ U: ciudad.U, coords, pedirCuadro, lab: window.lab,
    equipo, despliegue })
}).catch((e) => console.warn(`gráficos: ${e.message}`))
// «listo» para quien espera a window.lab (los tests, las capturas): con los hitos ya en la escena, o descartados,
// y con las marcas puestas en su capa
Promise.all([hitosPedidos, marcasPedidas]).then(() => { window.lab.ready = true })
if (conTorre && torre) torre.abrir(window.lab)
else if(detalleColonial && params.has('verbalcones'))Promise.all([casasPedidas,hitosPedidos]).then(()=>{
  if(!detalleColonial.vista)return
  levantar(true);alternarColor(true);cam.jump(detalleColonial.vista);pedirCuadro(3)
})
// la segunda visita no baja ni revalida lo que no cambió (src/sw.js); no frena nada del arranque
window.lab.servicio = registrarServiceWorker({ contenedor: navigator.serviceWorker, construido: import.meta.env.PROD, params })
// cuando ya llegó la ciudad, el service worker guarda lo que esta visita bajó antes de que él existiera
Promise.all([window.lab.servicio, casasPedidas]).then(([estado]) => {
  if (estado === 'registrado') return avisarLoBajado(navigator.serviceWorker, performance.getEntriesByType('resource').map((e) => e.name))
}).catch(() => {})
window.lab.acerca = acerca

/**
 * La entrada (src/arranque.js): la hoja entera desde arriba se pone en color; cuando se cierra la bienvenida
 * (o al rato, si no la hay) y ya llegaron las casas, la ciudad se levanta y la cámara baja volando al centro.
 * Si mientras tanto la levantaron, tomaron la cámara o entraron a un modo de recorrido, se respeta lo que hicieron.
 */
function arrancar() {
  alternarColor(true)
  if (sinAnimar.matches) {
    // directo al final: el color y la ciudad en pie de una vez, sin transición
    levantar(true)
    ciudad.U.uColor.value = 1
    ciudad.U.uOla.value = olaObjetivo
    cam.jump(VISTA_CENTRO)
    return
  }
  cam.jump(vistaDeHoja(hoja))
  const desde = { ...cam.goal }
  Promise.all([conIntro ? cierreDeIntro : null, primerasCasasPedidas]).then(() => setTimeout(() => {
    // tomada: la tocó aunque no la haya movido (un dedo apoyado, quieto); movida: un vuelo a una marca, la vitrina…
    const movida = ['x', 'z', 'dist', 'yaw', 'pitch'].some((c) => Math.abs(cam.goal[c] - desde[c]) > 1e-6)
    if (!olaElegida) levantar(true)
    const enModo = Object.values(MODOS).some((m) => m.activo)
    if (!cam.tomada && !cam.volando && !movida && !enModo) cam.volarA(VISTA_CENTRO, DURACION_VUELO_S)
  }, esperaDeArranque(conIntro)))
}

/** Papel con una cuadrícula de 100 m, hasta que exista plano/primero.webp. */
function cuadriculaProvisoria() {
  const { ancho, alto } = dimensionesProvisorias(hoja)
  const c = Object.assign(document.createElement('canvas'), { width: ancho, height: alto })
  const g = c.getContext('2d')
  g.fillStyle = '#f1e6cd'
  g.fillRect(0, 0, c.width, c.height)
  g.strokeStyle = '#2a221b55'
  const paso = (100 / hoja.ancho) * c.width
  for (let x = 0; x < c.width; x += paso) g.strokeRect(x, 0, 0, c.height)
  for (let y = 0; y < c.height; y += paso) g.strokeRect(0, y, c.width, 0)
  g.fillStyle = '#2a221b'
  g.font = `italic ${Math.max(10, Math.round((40 * ancho) / 2048))}px Georgia, serif`
  g.textAlign = 'center'
  g.fillText('aquí va el plano base', c.width / 2, c.height / 2)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

if (conLaboratorio) import('./graficos/laboratorio.js').then(({ abrirLaboratorio }) => {
  if (alVolver || gl.isContextLost()) return
  laboratorio = abrirLaboratorio(window.lab, params, () => { laboratorio = null })
}).catch(e => console.warn('laboratorio:', e))
