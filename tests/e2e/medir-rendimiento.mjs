// Medición de rendimiento del sitio (no es un test; specs/10-rendimiento.md):
//   node tests/e2e/medir-rendimiento.mjs [url] [--gpu] [--liviano] [--movil] [--epoca año] [--sin-entrada] [--salida archivo.json] [--estricto]
// --movil emula un teléfono (390 × 844 a 3×, táctil) con la CPU 4 veces más lenta y la red «4G lenta» de
// Lighthouse (tools/rendimiento/movil-lib.mjs, #422 D1). El presupuesto es de escritorio: con --movil no se
// compara. Con o sin --movil, la medición trae la VRAM estimada de texturas y geometría (`vram`).
// --torre agrega tres caminatas por La Torre con GPU. --minimo fuerza el perfil mínimo.
// --detalle-casas activa el piloto; --vistas archivo.json añade cámaras fijas para comparar el detalle.
// Mide el arranque (hitos, tareas largas del hilo principal), lo que se baja antes de tocar nada (y en una
// segunda visita, si hay service worker), la memoria
// (heap de JS y arreglos de geometría) y lo que se dibuja por cuadro en tres vistas. Imprime un JSON y la
// comparación con tools/rendimiento/presupuesto.json. Conviene medir el sitio construido (`npm run build` y
// `npx vite preview`) con los datos completos: el servidor de desarrollo sirve los módulos sin empaquetar.
// Además (#663): las marcas del arranque que no esperan a `lab.ready` (`marcas`: primer plano pintado, primera
// baldosa visible, centro listo para mover), con los bytes que habían viajado hasta cada una; lo que cuesta
// pasar a la época de --epoca (`cambioDeEpoca`); y, en otra visita en frío con la bienvenida, la entrada como
// la ve una persona, con el primer cuadro después de un arrastre (`entrada`; --sin-entrada la saltea).
// --gpu usa la GPU del equipo, sin tope de vsync: solo así el tiempo por cuadro dice algo (con SwiftShader,
// que es lo que hay en el CI, no se mide). --estricto sale con error si algún tope medido no pasa.
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'
import { PERFIL_MOVIL, opcionesDeContexto, ventanaDe, condicionesDeRed, usaMipmaps, estimarVram } from '../../tools/rendimiento/movil-lib.mjs'
import { crearRegistroDeRed, instalarMarcas, marcasConBytes } from '../../tools/rendimiento/marcas-lib.mjs'
import { BALDOSAS_DEL_CENTRO } from '../../src/ciudad-centro.js'
import { TEXTO_INTRO } from '../../src/intro.js'
import { desglosarCuadro, resumirGeometria, presupuestoDeEpoca, mediana, percentil, resumirPedidos, resumirTareas, compararConPresupuesto, informeDelPresupuesto, mensajeDeEspera, funcionesDeEspera, conPlazo } from '../../tools/rendimiento/rendimiento-lib.mjs'

const args = process.argv.slice(2)
const bandera = (n) => args.includes(n)
const valorDe = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const conValor = new Set(['--salida', '--vistas', '--epoca'])
const url = args.find((a, k) => !a.startsWith('--') && !conValor.has(args[k - 1])) ?? 'http://localhost:4173/'
const años=[1772,1843,1889,1911,1936,1946],epoca=valorDe('--epoca')?años.indexOf(Number(valorDe('--epoca')))+1:1
if(epoca<1)throw new Error('--epoca debe ser un año de la línea de tiempo')
const GPU = bandera('--gpu')
const MOVIL = bandera('--movil')
const ESPERA_MS = 300_000
const QUIETO_MS = 4000 // después del último hito: lo que se pide solo, sin tocar nada
const CUADROS = 40
const VISTAS = { // las de tests/e2e/capturas-valle.mjs
  centro: { x: 0, z: 0, dist: 1500, yaw: 0, pitch: 0.8 },
  valle: { x: 0, z: 0, dist: 7000, yaw: 0, pitch: 0.8 },
  cerca: { x: -150, z: 450, dist: 420, yaw: 0.5, pitch: 0.55 },
}

const conTorre = bandera('--torre')
if (conTorre) {
  const { default: vistasTorre } = await import('./torre-vistas.json', { with: { type: 'json' } })
  Object.assign(VISTAS, vistasTorre)
}
if(valorDe('--vistas'))Object.assign(VISTAS,JSON.parse(readFileSync(valorDe('--vistas'),'utf8')))

// para ver también lo que pide el service worker por su cuenta (Playwright lo trae detrás de esta variable)
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS ??= '1'
const lanzar = () => chromium.launch({
  args: GPU ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const navegador = await lanzar()
const contexto = await navegador.newContext(opcionesDeContexto(MOVIL))
const pagina = await contexto.newPage()
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))

// La única espera del guion (#492): hasta que se cumplan todas las `condiciones` ({ nombre: (arg) => valor },
// evaluadas en la página) o `ESPERA_MS`. Si se agota, dice cuáles no llegaron en vez de un TimeoutError pelado.
const PLAZO_DIAGNOSTICO_MS = 5000 // leer el estado tras agotar la espera: si el hilo está trabado, no esperarlo
// (`esperarEn(página)` da la espera de esa página: la visita de la entrada, #663, es otra)
const esperarEn = (pagina) => async (que, condiciones, arg = null) => {
  const { leer, todas } = funcionesDeEspera(condiciones)
  try {
    await pagina.waitForFunction(todas, arg, { timeout: ESPERA_MS, polling: 50 })
  } catch (error) {
    let estado = null, causa = error.message.split('\n')[0]
    try { estado = await conPlazo(pagina.evaluate(leer, arg), PLAZO_DIAGNOSTICO_MS, 'leer el estado de la página') } catch (otro) { causa = `${causa} · ${otro.message.split('\n')[0]}` }
    throw new Error(mensajeDeEspera({ que, ms: ESPERA_MS, url: pagina.url(), estado, causa }), { cause: error })
  }
}
const esperar = esperarEn(pagina)

/**
 * Lo que se le pone a una página antes de abrirla: el registro de sus pedidos, con los bytes que viajaron de
 * verdad (comprimidos) y cuándo, por el protocolo de DevTools; el teléfono (CPU y red frenadas en la sesión de
 * la página); las tareas largas y las marcas del arranque (tools/rendimiento/marcas-lib.mjs).
 */
async function instrumentar(deContexto, dePagina, { conGesto = false } = {}) {
  const sesion = await deContexto.newCDPSession(dePagina)
  await sesion.send('Network.enable')
  if (MOVIL) {
    await sesion.send('Emulation.setCPUThrottlingRate', { rate: PERFIL_MOVIL.cpu })
    await sesion.send('Network.emulateNetworkConditions', condicionesDeRed(PERFIL_MOVIL.red))
  }
  const registro = crearRegistroDeRed()
  sesion.on('Network.requestWillBeSent', registro.alPedir)
  // lo que va llegando se suma: una descarga todavía en curso cuando se corta la medición cuenta lo que ya viajó
  sesion.on('Network.dataReceived', registro.alRecibir)
  // al terminar, el total exacto (con las cabeceras) reemplaza a la suma
  sesion.on('Network.loadingFinished', registro.alTerminar)
  await dePagina.addInitScript(() => {
    window.__largas = []
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__largas.push([Math.round(e.startTime), Math.round(e.duration)]) })
      .observe({ entryTypes: ['longtask'] })
  })
  await dePagina.addInitScript(instalarMarcas, { centro: [...BALDOSAS_DEL_CENTRO], conGesto })
  return registro
}
/** Las marcas que dejó el instrumento en la página, fechadas desde `desde` y con sus bytes. */
const leerMarcas = async (dePagina, registro, desde) => {
  const { ms, origenMs } = await dePagina.evaluate(ORIGEN_Y_MARCAS)
  return marcasConBytes({ ms, origenMs, t0: desde, red: registro })
}
// (el origen de `performance.now()` en el reloj de pared, leído ahora: `timeOrigin` se aparta de él con las horas)
const ORIGEN_Y_MARCAS = () => ({ ms: window.__marcas.ms, gesto: window.__marcas.gesto, largas: window.__largas, origenMs: Date.now() - performance.now() })
const MARCAS_DEL_ARRANQUE = {
  'el primer plano pintado': () => 'primerPlano' in window.__marcas.ms,
  'la primera baldosa visible': () => 'primeraBaldosa' in window.__marcas.ms,
  'el centro listo para mover': () => 'centroListo' in window.__marcas.ms,
}
const red = await instrumentar(contexto, pagina)

const recorrido = conTorre ? await import('./torre-recorrido.mjs') : null
const esperarPlano = recorrido?.vigilarPlano(pagina)
const t0 = Date.now()
// la primera visita, sin service worker (?sinsw): si tomara la página a mitad de la carga, parte de los
// pedidos pasarían por él y no se contarían acá
const extra = (conTorre ? '&torre=1&graficos=experimental' : '') + (bandera('--minimo') ? '&minimo' : '')
  + (bandera('--liviano') ? '&liviano' : '') + (bandera('--detalle-casas') ? '&detallecasas=1' : '')
// (`commit`: sin esperar a `load`, para que un hito que llegue antes no quede fechado en `load`)
await pagina.goto(`${url}?sinintro&sinsw${extra}`, { waitUntil: 'commit', timeout: ESPERA_MS })
const hitos = {}
const hito = async (nombre, condicion) => {
  await esperar(`el hito «${nombre}» del arranque`, { [nombre]: condicion })
  hitos[nombre] = Date.now() - t0
}
// todos a la vez: cada hito anota cuándo llegó él, no cuándo terminó de esperarse al anterior
await Promise.all([
  hito('listo', () => window.lab?.ready === true),
  // las casas: la señal nueva (window.lab.casasListas) o, antes de ella, la malla con el atributo de los techos
  hito('casas', () => window.lab?.ready && (window.lab.casasListas ?? window.lab.scene.children.some((m) => m.isMesh && m.geometry.hasAttribute('aTecho')))),
  // las primeras casas que se ven (src/casas.js); antes de las baldosas llegaban todas juntas
  hito('primerasCasas', () => window.lab?.ready && (window.lab.casas ? window.lab.casas.baldosas.length > 0 : window.lab.casasListas)),
  hito('lineaDeTiempo', () => Boolean(window.lab?.lineaDeTiempo)),
  hito('arboles', () => Boolean(window.lab?.arboles)),
  // las marcas que no esperan a `lab.ready` (#663): las anota la página, cuadro a cuadro
  esperar('las marcas del arranque', MARCAS_DEL_ARRANQUE),
])
const marcas = await leerMarcas(pagina, red, t0)
await pagina.waitForTimeout(QUIETO_MS)

const alAbrir = resumirPedidos(red.lista(), url)
const tareas = resumirTareas(await pagina.evaluate(() => window.__largas))
// el nivel que eligió el sitio (src/calidad.js): con --movil, el lado corto lo pone liviano por su cuenta
const calidad = await pagina.evaluate(() => ({ liviano: window.lab.liviano, minimo: window.lab.minimo }))
const gpu = await pagina.evaluate(() => {
  const gl = window.lab.renderer.getContext()
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
})

// la época que se mide (--epoca), después de las medidas del arranque: esa ventana sigue sin tocar nada
// (y lo que cuesta ese cambio, #663: hasta que llegan sus datos y arranca la ola, y hasta que la ola termina)
const alElegir = Date.now()
await pagina.evaluate(e=>window.lab.lineaDeTiempo.elegir(e),epoca)
await esperar(`los datos de la época ${años[epoca-1]}`, { 'la época elegida': (e) => window.lab.ciudad.U.uEpocaA.value === e }, epoca)
const conDatos = Date.now()
await esperar(`la época ${años[epoca-1]}`, {
  'la época elegida': (e) => window.lab.ciudad.U.uEpocaA.value === e,
  'la ola de la época terminada': () => window.lab.ciudad.U.uOlaEpoca.value >= 9000,
}, epoca)
const conOla = Date.now()
// el sitio abre en la primera época: elegirla otra vez no cambia nada, y no hay cambio que medir
const cambioDeEpoca = epoca === 1 ? null : {
  año: años[epoca-1], datosMs: conDatos - alElegir, olaMs: conOla - alElegir,
  ...red.entre(red.aRelojDeRed(alElegir), red.aRelojDeRed(conOla), url),
}
// la ciudad en pie y en color, que es como se mira
await pagina.evaluate(() => {
  const { levantar, alternarColor, ciudad } = window.lab
  levantar(true)
  alternarColor(true)
  ciudad.U.uOla.value = 1e5
  ciudad.U.uColor.value = 1
})
// El zoom dispara niveles más detallados del plano y sus máscaras. Medir
// memoria en la misma esquina incluso en la base, que desconoce ?torre.
if (conTorre) await pagina.evaluate(v => {
  window.lab.cam.jump(v)
  window.lab.pedirCuadro(4)
}, VISTAS.torre_esquina)
await pagina.waitForTimeout(QUIETO_MS)

if (esperarPlano) await esperarPlano(ESPERA_MS)
const memoria = await pagina.evaluate(() => {
  const { scene, renderer } = window.lab
  let bytes = 0, vertices = 0, mallas = 0
  // cada arreglo una vez: las baldosas de los hitos comparten sus atributos (src/hitos/malla.js)
  const contados = new Set()
  const sumar = (a) => {
    if (!a || contados.has(a)) return false
    contados.add(a)
    bytes += a.array?.byteLength ?? 0
    return true
  }
  scene.traverse((m) => {
    if (!m.geometry) return
    mallas++
    // los arreglos que siguen vivos en JS (una geometría que ya soltó los suyos no suma)
    if (sumar(m.geometry.attributes.position)) vertices += m.geometry.attributes.position.count
    for (const a of Object.values(m.geometry.attributes)) sumar(a)
    sumar(m.geometry.index)
  })
  return {
    heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
    geometriaEnJsMB: +(bytes / 1048576).toFixed(1), vertices, mallas,
    geometrias: renderer.info.memory.geometries, texturas: renderer.info.memory.textures,
  }
})

// a qué categoría pertenece cada pieza de la escena (#614): la usan el reparto de la geometría y el del cuadro
await pagina.evaluate(() => {
  window.__categoriaDe = (pieza) => {
    const { casas, hitos, hitosSilencio, arboles, ciudad } = window.lab
    if (pieza === casas?.grupo) return 'casas'
    if (pieza === hitos) return 'hitos'
    if (pieza === hitosSilencio || pieza === window.lab.hitosSilencioLejos) return 'elSilencio'
    if (pieza === arboles) return 'arboles'
    if (pieza.isMesh && pieza.material === ciudad.material) return 'suelo'
    return pieza.name || 'otros'
  }
})

// lo que el sitio subió a la GPU, estimado (tools/rendimiento/movil-lib.mjs): las texturas que alcanzan la
// escena (materiales, sus uniforms, las sombras), los uniforms de la ciudad y el acabado, y la geometría de la
// escena. Lo que three.js guarda por su cuenta y no se alcanza desde ahí no se cuenta: `enRenderer` dice cuántas
// texturas y geometrías tiene vivas three.js, para ver la diferencia.
const halladas = await pagina.evaluate(() => {
  const { scene, renderer, ciudad, acabado } = window.lab
  const texturas = new Map(), datos = new Set(), atributos = [], visto = new Set()
  const buscar = (x, hondo) => {
    if (!x || typeof x !== 'object' || visto.has(x) || hondo < 0) return
    visto.add(x)
    if (x.isTexture) { texturas.set(x.uuid, x); return }
    if (x.isRenderTarget || x.isWebGLRenderTarget) { for (const t of x.textures ?? [x.texture]) buscar(t, 0); buscar(x.depthTexture, 0); return }
    if (x.isObject3D || x.isBufferGeometry || x.nodeType || ArrayBuffer.isView(x)) return
    for (const v of Array.isArray(x) ? x : Object.values(x)) buscar(v, hondo - 1)
  }
  // (con su nombre y la categoría de la pieza de la escena a la que pertenece: el reparto de `geometriaPorCategoria`)
  const anotar = (a, nombre, categoria) => {
    if (!a) return
    const fuente = a.isInterleavedBufferAttribute ? a.data : a
    if (datos.has(fuente)) return
    datos.add(fuente)
    atributos.push({ categoria, nombre, cuenta: fuente.count, porElemento: a.isInterleavedBufferAttribute ? fuente.stride : a.itemSize, bytesPorValor: fuente.array?.BYTES_PER_ELEMENT ?? fuente.bytesPorValor ?? null })
  }
  buscar(scene.background, 0)
  for (const pieza of scene.children) {
    const categoria = window.__categoriaDe(pieza)
    pieza.traverse((o) => {
      for (const m of [o.material].flat()) buscar(m, 4) // material → uniforms → { value } → [texturas]
      if (o.shadow?.map) buscar(o.shadow.map, 0)
      if (o.geometry) { for (const [nombre, a] of Object.entries(o.geometry.attributes)) anotar(a, nombre, categoria); anotar(o.geometry.index, 'index', categoria) }
      anotar(o.instanceMatrix, 'instanceMatrix', categoria); anotar(o.instanceColor, 'instanceColor', categoria)
    })
  }
  buscar(ciudad?.U, 3)
  buscar(acabado, 3)
  const lado = (img, eje) => (Array.isArray(img) ? img[0]?.[eje] : img?.[eje]) ?? 0
  return {
    texturas: [...texturas.values()].map((t) => ({
      ancho: lado(t.image, 'width'), alto: lado(t.image, 'height'),
      profundidad: Array.isArray(t.image) ? t.image.length : t.isDataArrayTexture || t.isData3DTexture ? t.image.depth : 1,
      formato: t.format, tipo: t.type, generaMipmaps: t.generateMipmaps, filtroMin: t.minFilter, deFramebuffer: Boolean(t.isFramebufferTexture),
    })),
    atributos,
    enRenderer: { texturas: renderer.info.memory.textures, geometrias: renderer.info.memory.geometries },
  }
})
const vram = {
  ...estimarVram({ texturas: halladas.texturas.map((t) => ({ ...t, mipmaps: usaMipmaps(t) })), atributos: halladas.atributos }),
  // de quién es la geometría y en qué atributos se va (#614): casas, hitos, El Silencio, árboles, suelo
  geometriaPorCategoria: resumirGeometria(halladas.atributos),
  enRenderer: halladas.enRenderer,
}

async function medirVista(vista) {
  const r = await pagina.evaluate(async ([v, cuadros, conTiempos]) => {
    const { renderer, cam, pedirCuadro } = window.lab
    const cuadro = () => new Promise((ok) => requestAnimationFrame(ok))
    const gl = renderer.getContext()
    const px = new Uint8Array(4)
    cam.jump(v)
    pedirCuadro(3); await cuadro(); await cuadro(); await cuadro()
    const tiempos = []
    for (let i = 0; conTiempos && i < cuadros; i++) {
      // la cámara gira un poco: el mapa de sombras se rehace, como cuando alguien mueve la vista
      cam.jump({ ...v, yaw: v.yaw + i * 0.002 })
      pedirCuadro(1)
      const a = performance.now()
      await cuadro()
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) // espera a la GPU (gl.finish no espera en Chrome)
      tiempos.push(performance.now() - a)
    }
    // lo que dibuja un cuadro entero (three.js reinicia la cuenta en cada render: se suman los pases a mano)
    renderer.info.autoReset = false
    renderer.info.reset()
    cam.jump({ ...v, yaw: v.yaw + 0.1 })
    pedirCuadro(1)
    await cuadro() // el del sitio se pidió antes que este: cuando este corre, ya se dibujó exactamente uno
    const { calls, triangles } = renderer.info.render
    // el reparto del cuadro (#614): el mismo cuadro dibujado a mano, rehaciendo el mapa de sombras o reusándolo
    // (solo el pase principal), entero y con cada pieza de la escena escondida. La cuenta que reusa el mapa va
    // siempre después de una que lo rehízo con las mismas piezas a la vista: su firma no cambia y no se rehace
    const { scene, acabado } = window.lab
    const contar = (rehacerSombras) => {
      if (rehacerSombras) acabado.invalidarSombras()
      renderer.info.reset()
      acabado.dibujar()
      return { t: renderer.info.render.triangles, c: renderer.info.render.calls }
    }
    const todo = contar(true), sinSombras = contar(false)
    const sinCada = []
    for (const pieza of scene.children) {
      if (!pieza.visible) continue
      pieza.visible = false
      sinCada.push({ categoria: window.__categoriaDe(pieza), conSombras: contar(true), sinSombras: contar(false) })
      pieza.visible = true
    }
    contar(true) // el mapa de sombras queda como estaba, con todo a la vista
    renderer.info.autoReset = true
    return { tiempos, llamadas: calls, triangulos: triangles, partes: { todo, sinSombras, sinCada } }
  }, [vista, CUADROS, GPU])
  return {
    llamadas: r.llamadas, triangulos: r.triangulos, desglose: desglosarCuadro(r.partes),
    medianaMs: GPU ? +mediana(r.tiempos).toFixed(1) : null, p90Ms: GPU ? +percentil(r.tiempos, 0.9).toFixed(1) : null,
    p95Ms: GPU ? +percentil(r.tiempos, 0.95).toFixed(1) : null,
    cuadrosMedidos: r.tiempos.length,
  }
}
const cuadro = {}
for (const [nombre, vista] of Object.entries(VISTAS)) cuadro[nombre] = await medirVista(vista)

const recorridoTorre = conTorre && GPU
  ? await recorrido.recorrerTorre({ pagina, esperar, medirVista, cuadros: CUADROS })
  : undefined

const detalleCasas=await pagina.evaluate(()=>window.lab.detalleColonial?.cuenta??null)

// la segunda visita: la misma página abierta de nuevo, con lo que el service worker guardó (src/sw.js);
// null si el sitio no registró ninguno (el servidor de desarrollo)
let segundaVisita = null
// Sin GPU, la página anterior (ocupada dibujando con SwiftShader) tarda en soltar: ya con la máquina quieta, la
// navegación de la segunda visita llega a `commit` a los ~10 s y a `load` enseguida. Con la máquina cargada eso
// pasaba de los 30 s que Playwright le da por omisión y la medición moría acá (#492). Por eso el tope es el de
// las demás esperas, y se espera `commit`: lo que hace falta lo esperan las condiciones de abajo, con nombre.
const abrir = async (que) => {
  await pagina.goto(`${url}?sinintro${extra}`, { waitUntil: 'commit', timeout: ESPERA_MS })
  await esperar(que, {
    'window.lab.ready': () => window.lab?.ready === true,
    'los árboles': () => Boolean(window.lab?.arboles),
    'las casas': () => window.lab?.casasListas ?? true,
  })
  await pagina.waitForTimeout(QUIETO_MS)
}
await abrir('la visita que registra el service worker') // esta visita registra el service worker y le llena la caché
const conServicio = await pagina.evaluate(async () => (await window.lab.servicio?.catch(() => null)) === 'registrado' && Boolean(await navigator.serviceWorker.ready))
if (conServicio) {
  // lo que de verdad viaja en la visita siguiente: lo que la página pide a la red (nada, si todo sale del
  // service worker) más lo que el service worker pide por su cuenta (la página y el manifiesto, para revalidar)
  const delServicio = []
  const anotar = async (pedido) => {
    if (!pedido.serviceWorker()) return
    const tamaños = await pedido.sizes().catch(() => null)
    delServicio.push({ url: pedido.url(), bytes: tamaños ? tamaños.responseHeadersSize + tamaños.responseBodySize : 0 })
  }
  contexto.on('requestfinished', anotar)
  red.vaciar()
  await abrir('la segunda visita, con el service worker')
  contexto.off('requestfinished', anotar)
  segundaVisita = { pagina: resumirPedidos(red.lista(), url), servicio: resumirPedidos(delServicio, url) }
}
await navegador.close()

/**
 * La entrada como la ve una persona (#663): otra visita en frío, sin `?sinintro`, en un navegador recién
 * abierto (sin caché, sin service worker, sin el recuerdo de la bienvenida y sin los shaders ya compilados por
 * la visita anterior). Con el centro listo para mover se cierra la
 * bienvenida con «Entrar» y enseguida se arrastra la vista con el ratón (también con --movil: el puntero es de
 * ratón, no un dedo): el primer cuadro tras el gesto es el primero que se dibuja con la cámara ya movida.
 */
const ARRASTRE = { pasos: 12, pasoPx: 10, pausaMs: 40 }
async function medirEntrada() {
  const navegadorDeEntrada = await lanzar()
  const contextoDeEntrada = await navegadorDeEntrada.newContext(opcionesDeContexto(MOVIL))
  const entrada = await contextoDeEntrada.newPage()
  entrada.on('pageerror', (e) => console.error('pageerror (entrada):', e.message))
  const redDeEntrada = await instrumentar(contextoDeEntrada, entrada, { conGesto: true })
  const esperarEntrada = esperarEn(entrada)
  const inicio = Date.now()
  await entrada.goto(`${url}?sinsw${extra}`, { waitUntil: 'commit', timeout: ESPERA_MS })
  await esperarEntrada('la entrada con la bienvenida', { 'la bienvenida a la vista': () => 'bienvenida' in window.__marcas.ms, ...MARCAS_DEL_ARRANQUE })
  await entrada.getByRole('button', { name: TEXTO_INTRO.entrar, exact: true }).click()
  const cierreMs = Date.now() - inicio
  const [ancho, alto] = ventanaDe(MOVIL)
  const centro = [ancho / 2, alto / 2]
  // la bienvenida se va desvaneciendo (src/acerca.css): hasta que suelta el lienzo, un arrastre no movería la vista
  await esperarEntrada('el lienzo libre en el centro de la ventana', { 'el lienzo bajo el puntero': ([x, y]) => document.elementFromPoint(x, y)?.tagName === 'CANVAS' }, centro)
  await entrada.mouse.move(...centro)
  await entrada.mouse.down()
  for (let i = 1; i <= ARRASTRE.pasos; i++) {
    await entrada.mouse.move(centro[0] + i * ARRASTRE.pasoPx, centro[1])
    await entrada.waitForTimeout(ARRASTRE.pausaMs)
  }
  await entrada.mouse.up()
  await esperarEntrada('el primer cuadro tras el gesto', { 'un cuadro con la cámara movida': () => window.__marcas.gesto?.cerrado === true })
  const { gesto, origenMs, largas } = await entrada.evaluate(ORIGEN_Y_MARCAS)
  const marcasDeEntrada = await leerMarcas(entrada, redDeEntrada, inicio)
  const alPrimerCuadro = origenMs + gesto.primerCuadroMs
  // El instrumento marcó el cuadro en que llegó lo último, aunque fuera antes del gesto.
  await esperarEntrada('la ciudad entera en la entrada', { 'las casas y los árboles': () => Number.isFinite(window.__marcas.ciudadCompletaMs) })
  const completa = origenMs + await entrada.evaluate(() => window.__marcas.ciudadCompletaMs)
  await navegadorDeEntrada.close()
  return {
    marcas: marcasDeEntrada, cierreMs,
    gesto: {
      inicioMs: Math.round(origenMs + gesto.abajoMs - inicio),
      // desde que el navegador recibió el primer movimiento hasta el cuadro dibujado con la cámara movida
      hastaPrimerCuadroMs: +(gesto.primerCuadroMs - gesto.movidoMs).toFixed(1),
      cuadros: gesto.cuadros, mayorEsperaMs: +gesto.mayorEsperaMs.toFixed(1),
      ...redDeEntrada.hasta(redDeEntrada.aRelojDeRed(alPrimerCuadro)),
    },
    // hasta que terminó el arrastre
    tareas: resumirTareas(largas),
    ciudadCompleta: { ms: Math.round(completa - inicio), ...redDeEntrada.hasta(redDeEntrada.aRelojDeRed(completa)) },
  }
}
// El comparador arranca sin bienvenida.
const entrada = conTorre || bandera('--sin-entrada') ? null : await medirEntrada()

const medicion = {
  url, gpu, conGpu: GPU, liviano: bandera('--liviano'), movil: MOVIL, calidad, ventana: ventanaDe(MOVIL),
  año: años[epoca-1], hitos, marcas, tareas, pedidos: alAbrir, cambioDeEpoca, entrada, segundaVisita, memoria, vram, cuadro, detalleCasas,
}
if (recorridoTorre) medicion.recorridoTorre = recorridoTorre
const presupuesto = JSON.parse(readFileSync(new URL('../../tools/rendimiento/presupuesto.json', import.meta.url), 'utf8'))
// el presupuesto es del equipo de referencia (escritorio): un teléfono emulado no se compara con él (D2)
const filas = MOVIL ? [] : compararConPresupuesto(medicion, presupuestoDeEpoca(presupuesto, medicion.año))
const salida = JSON.stringify({ ...medicion, presupuesto: filas }, null, 2)
if (valorDe('--salida')) writeFileSync(valorDe('--salida'), `${salida}\n`)
console.log(salida)
console.error(`\n${MOVIL ? 'teléfono emulado: sin presupuesto propio todavía (#422 D2)' : informeDelPresupuesto(filas)}`)
console.error(`vram estimada: ${vram.totalMB} MB (texturas ${vram.texturasMB}, geometría ${vram.geometriaMB})`)
const enLinea = (m) => Object.entries(m).map(([nombre, { ms, bytes }]) => `${nombre} ${ms} ms / ${bytes} bytes`).join(' · ')
console.error(`marcas (?sinintro): ${enLinea(marcas)}`)
if (entrada) console.error(`entrada con bienvenida: ${enLinea(entrada.marcas)} · primer cuadro tras el gesto ${entrada.gesto.hastaPrimerCuadroMs} ms`)
if (bandera('--estricto') && filas.some((f) => f.pasa === false)) process.exit(1)
