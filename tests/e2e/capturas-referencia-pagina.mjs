// El navegador de las capturas de referencia (#824): abrir el sitio con la semilla y el perfil fijos, poner modo, época
// y cámara, esperar a que termine la ola y la carga, y leer lo que el sitio tiene puesto. Lo usan el guion
// (capturas-referencia.mjs), su test (capturas-referencia.spec.js) y G00.6 (#825) para medir con las mismas cámaras.
// La cuenta pura (cámaras, escenas, plan, manifiesto) está en tools/capturas-referencia-lib.mjs.
import sharp from 'sharp'
import { ESCENAS, entradaDeManifiesto, estadisticasDeImagen, guionDeSemilla, resolverEscena } from '../../tools/capturas-referencia-lib.mjs'
import { esperar, leerBotonera, planoEsperado, ponerEpoca } from './capturas-epocas-lib.mjs'

/** Argumentos de Chromium: SwiftShader (igual en todo equipo, lento) o la GPU del equipo. */
export const argumentosDeChromium = (gpu) => (gpu
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])

const OLA_EPOCA_MAX_M = 9000 // src/main.js: la ola de época llegó a la esquina más lejana

/** Cuenta los pedidos en vuelo y los que fallaron (estado ≥ 400 o cortados). */
export function vigilarRed(pagina) {
  const enVuelo = new Set()
  const fallidos = []
  let ultimoCambio = Date.now()
  const tocar = () => { ultimoCambio = Date.now() }
  pagina.on('request', (r) => { enVuelo.add(r); tocar() })
  pagina.on('requestfinished', (r) => { enVuelo.delete(r); tocar() })
  pagina.on('requestfailed', (r) => {
    enVuelo.delete(r)
    tocar()
    fallidos.push(`${r.failure()?.errorText ?? 'falló'} ${r.url()}`)
  })
  pagina.on('response', (r) => { if (r.status() >= 400) fallidos.push(`${r.status()} ${r.url()}`) })
  return {
    pendientes: () => enVuelo.size,
    fallidos: () => [...fallidos],
    quietaHace: () => (enVuelo.size ? 0 : Date.now() - ultimoCambio),
  }
}

/**
 * Una página nueva con la resolución, la semilla y el movimiento reducido (trenes y tranvías no se piden:
 * src/main.js), y con los recursos de `sinRecurso` (patrones de page.route) contestados con 404.
 */
export async function abrirPagina(navegador, { ancho, alto, semilla, sinRecurso = [] }) {
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  await contexto.addInitScript(guionDeSemilla(semilla))
  for (const patron of sinRecurso) {
    await contexto.route(patron, (ruta) => ruta.fulfill({ status: 404, body: 'recurso quitado a propósito (--sin-recurso)' }))
  }
  const pagina = await contexto.newPage()
  return { contexto, pagina, red: vigilarRed(pagina) }
}

const planoPorPagina = new WeakMap()
const OCULTAR_INTERFAZ = 'body *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }'

/** Abre el sitio, espera los hitos, las marcas y las casas, y levanta la ciudad entera de una vez. */
export async function prepararSitio(pagina, { url, parametros, interfaz = false, tope = 300000 }) {
  await pagina.goto(`${url}${parametros}`)
  await esperar(pagina, 'window.lab listo (hitos y marcas), con el relieve y la línea de tiempo',
    () => window.lab?.ready && window.lab.relieve && window.lab.lineaDeTiempo, null, { timeout: tope })
  // las casas pueden no llegar (un recurso ausente): la toma sigue y el manifiesto lo dice
  await pagina.waitForFunction(() => window.lab.casasListas, null, { timeout: tope }).catch(() => {})
  await pagina.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
  })
  if (!interfaz) await pagina.addStyleTag({ content: OCULTAR_INTERFAZ })
  return { epocas: await leerBotonera(pagina), planos: await leerPlanos(pagina) }
}

const leerPlanos = (pagina) => pagina.evaluate(() => fetch('plano/epocas.json')
  .then((r) => (r.ok ? r.json() : { planos: [] })).then((j) => j.planos ?? []).catch(() => []))

/** Tinta, color o color con lo de hoy, sin la transición. */
export async function ponerModo(pagina, modo) {
  await pagina.evaluate((m) => {
    const { lab } = window
    lab.alternarColor(m !== 'tinta')
    lab.alternarHoy(m === 'hoy')
    lab.ciudad.U.uColor.value = m === 'tinta' ? 0 : 1
    lab.pedirCuadro(4)
  }, modo)
  await esperar(pagina, `el modo ${modo} en el shader`, (m) => {
    const { U } = window.lab.ciudad
    return U.uColor.value === (m === 'tinta' ? 0 : 1) && (U.uHoy ? Math.abs(U.uHoy.value - (m === 'hoy' ? 1 : 0)) < 1e-3 : true)
  }, modo, { timeout: 60000 })
}

/** La época de la toma, con su plano en la ranura del shader y la ola de época terminada. */
export async function ponerEpocaDeToma(pagina, epoca, { epocas, planos }) {
  await salirDeAPie(pagina)
  await ponerEpoca(pagina, epoca.año, epocas)
  const plano = planoEsperado(epoca.año, planos)
  // La espera de carga comprueba también el plano. Un 404 termina sin consumir todo el plazo.
  planoPorPagina.set(pagina, plano)
  await pagina.evaluate((max) => { window.lab.ciudad.U.uOlaEpoca.value = max - 1 }, OLA_EPOCA_MAX_M)
  await esperar(pagina, `el fin de la ola de ${epoca.año}`, (max) => window.lab.ciudad.U.uOlaEpoca.value >= max,
    OLA_EPOCA_MAX_M, { timeout: 120000 })
}

async function salirDeAPie(pagina) {
  await pagina.evaluate(() => window.lab.aPie.salir())
}

/** La cámara de la toma: la orbital salta; la de a pie entra al modo a pie desde ese punto y con ese rumbo. */
export async function ponerCamara(pagina, toma) {
  await salirDeAPie(pagina)
  const v = toma.vista
  if (toma.camara !== 'a-pie') {
    await pagina.evaluate((vista) => { window.lab.cam.jump(vista); window.lab.pedirCuadro(4) }, v)
    return
  }
  // el modo a pie entra en el punto libre más cercano al centro de la cámara del mapa, de frente a su yaw
  await pagina.evaluate(({ x, z, yaw }) => {
    window.lab.cam.jump({ x, z, yaw, dist: 40, pitch: 0.3 })
    document.getElementById('caminar').click()
  }, v)
  await esperar(pagina, 'el modo a pie', () => window.lab.aPie.activo, null, { timeout: 120000 })
  // llegan las plantas de los hitos y la rejilla se rearma: puede correrse al punto libre; se espera a que quede quieto
  let antes = null
  for (let i = 0; i < 20; i++) {
    await pagina.waitForTimeout(500)
    const ahora = JSON.stringify(await pagina.evaluate(() => window.lab.aPie.estado))
    if (ahora === antes) return
    antes = ahora
  }
}

/**
 * El detalle cercano de la vista puesta, sin piezas en cola. `pendientes` solo se pone al día al dibujar: hay que
 * dejar pasar el cuadro de la cámara nueva, o se lee el valor de la vista anterior.
 */
export async function esperarDetalle(pagina, { timeout = 90000 } = {}) {
  await pagina.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await pagina.waitForFunction(() => !window.lab.detalleColonial.cuenta.pendientes, null, { timeout })
}

const quietoMs = 1500

/** Espera la ola, la red quieta y el plano general en el nivel que pidió la vista; devuelve el estado de carga. */
export async function esperarCarga(pagina, red, { tope = 180000 } = {}) {
  const t0 = Date.now()
  const plano = planoPorPagina.get(pagina)
  const comprobar = async () => {
    const estado = await leerCarga(pagina)
    const src = await pagina.evaluate(() => window.lab.ciudad.U.uPlanoA.value.image?.src)
    const planoCorrecto = plano ? Boolean(src?.includes(plano)) : !src
    // El atlas se genera por partes una vez descargado el módulo. La red puede estar
    // quieta mientras aún faltan los últimos motivos de la primera toma.
    const estable = !estado.atlas?.pendientes && red.quietaHace() >= quietoMs && !red.pendientes()
    return { ...estado, planoCorrecto, estable }
  }
  do {
    await pagina.evaluate(() => window.lab.pedirCuadro(2))
    await pagina.waitForTimeout(250)
    const c = await comprobar()
    const completa = c.planoAlDia && c.planoCorrecto && c.casasListas && c.hitos && c.arboles && c.listo
    if (c.estable && c.olaTerminada && (completa || red.fallidos().length)) break
  } while (Date.now() - t0 < tope)
  await pagina.evaluate(() => { window.lab.pedirCuadro(4) })
  await pagina.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  return { ...await comprobar(), pendientes: red.pendientes(), fallidos: red.fallidos(), esperaMs: Date.now() - t0 }
}

const leerCarga = (pagina) => pagina.evaluate(() => {
  const { lab } = window
  const { relieve, relieveU, sueloEn, coords: { hoja }, ciudad: { U }, planoBase } = lab
  const [x, z] = [hoja.x0 + hoja.ancho, hoja.z0 + hoja.alto]
  const hinchado = !relieve || Math.abs(sueloEn(x, z) - relieve.alturaEn(x, z) * relieveU.uExageracion.value) < 1e-6
  return {
    listo: Boolean(lab.ready), casasListas: Boolean(lab.casasListas), hitos: Boolean(lab.hitos), arboles: Boolean(lab.arboles),
    olaTerminada: hinchado && U.uOlaEpoca.value >= 9000, planoAlDia: planoBase.resuelto >= planoBase.pedido,
    nivelDelPlano: planoBase.puesto, atlas: lab.estadoAtlas?.() ?? null,
  }
})

/** Lo que el sitio tiene puesto: plano, cámara, FOV, resolución, perfil, época y el paseo a pie. */
export const leerEstado = (pagina) => pagina.evaluate(() => {
  const { lab } = window
  const { camera, cam, renderer, ciudad: { U } } = lab
  const r3 = (v) => v.map((n) => Math.round(n * 1000) / 1000)
  const direccion = camera.getWorldDirection(camera.position.clone()).toArray()
  const objetivo = lab.aPie.activo
    ? camera.position.toArray().map((p, i) => p + direccion[i] * 10) // diez metros adelante de los ojos
    : [cam.now.x, cam.now.y, cam.now.z]
  const canvas = renderer.domElement
  return {
    plano: { base: lab.planoBase.puesto, epoca: U.uPlanoA.value?.image?.src?.replace(location.origin + '/', '') ?? null },
    posicion: r3(camera.position.toArray()), objetivo: r3(objetivo), fov: camera.fov,
    resolucion: { ancho: canvas.width, alto: canvas.height, dpr: renderer.getPixelRatio() },
    perfil: { calidad: lab.minimo ? 'minimo' : lab.liviano ? 'liviano' : 'completo', parametros: location.search },
    epoca: U.uEpocaA.value,
    aPie: lab.aPie.activo ? lab.aPie.estado : null,
  }
})

/** El renderizador de WebGL (para saber con qué se dibujó). */
export const leerGpu = (pagina) => pagina.evaluate(() => {
  const gl = window.lab.renderer.getContext()
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
})

/** Una toma ya puesta (modo, época y cámara): espera la carga, la fotografía y arma su entrada del manifiesto. */
export async function fotografiar(pagina, red, toma, { semilla }) {
  const carga = await esperarCarga(pagina, red)
  const estado = await leerEstado(pagina)
  const png = await pagina.screenshot({ timeout: 300000 })
  const { data } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { vacia, fraccionDominante, desviacion } = estadisticasDeImagen(data)
  return { png, entrada: entradaDeManifiesto({ toma, estado, carga, imagen: { vacia, fraccionDominante, desviacion }, semilla }) }
}

/** Las escenas `ids` resueltas con las marcas y las coordenadas del sitio (para planDeTomas y vistaDeCamara). */
export async function escenasDelSitio(pagina, ids) {
  const { marcas, metro, origen } = await pagina.evaluate(() => ({
    marcas: window.lab.marcasDelMapa.map(({ id, x, z, nace, muere, fuente }) => ({ id, x, z, nace, muere, fuente })),
    metro: window.lab.coords.metro, origen: window.lab.coords.aPixel(0, 0),
  }))
  const aMundo = (px, py) => ({ x: (px - origen.px) * metro, z: (py - origen.py) * metro })
  return ids.map((id) => resolverEscena(ESCENAS.find((e) => e.id === id), { aMundo, marcas }))
}
