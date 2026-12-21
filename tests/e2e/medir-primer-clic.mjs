// El primer clic con la red lenta (#663; no es un test, specs/10-rendimiento.md § 8): en el teléfono emulado de
// `medir-rendimiento.mjs --movil` (CPU ×4, «4G lenta»), en frío y sin service worker (`?sinsw`: el worker toma la
// página y sus pedidos no pasan por la red frenada de la pestaña), mide cuánto tarda el texto de una ficha o la
// entrada a un recorrido y qué viajó antes.
//   node tests/e2e/medir-primer-clic.mjs URL --escenario nada|ficha|entrada|caminar|volar|manejar
//        [--a-los ms] [--tras-casas] [--ficha id] [--marcas] [--listo] [--gpu] [--salida f.json]
// - `ficha`: con `?sinintro`, abre la ficha (`--ficha`, catedral) en cuanto hay marcas, o a los `--a-los` ms.
// - `entrada`: con la bienvenida, toca «Entrar», abre la ficha cuando la ola arranca y espera que la cámara llegue.
// - `caminar`, `volar`, `manejar`: abre «Recorrer», a los 300 ms elige el modo y mide hasta que entra.
// - `--marcas` y `--listo` esperan además a `centroListo` (tools/rendimiento/marcas-lib.mjs) y a `lab.ready`.
// Pages habla HTTP/2 y `tools/rendimiento/servir.mjs` HTTP/1.1, con seis conexiones por origen que ponen en fila
// los pedidos chicos: para medir como en Pages, servir con `tests/e2e/servir-h2.mjs` (acepta su certificado).
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { PERFIL_MOVIL, opcionesDeContexto, condicionesDeRed } from '../../tools/rendimiento/movil-lib.mjs'
import { instalarMarcas } from '../../tools/rendimiento/marcas-lib.mjs'
import { BALDOSAS_DEL_CENTRO } from '../../src/ciudad-centro.js'
import { TEXTO_INTRO } from '../../src/intro.js'
const args = process.argv.slice(2)
const valor = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d)
const url = args[0]
const escenario = valor('--escenario', 'nada')
const aLos = Number(valor('--a-los', '0'))
const GPU = args.includes('--gpu')
const ID_FICHA = valor('--ficha', 'catedral')
const PLAZO_MS = 60_000 // lo más que se espera el texto de una ficha o la cámara: si no llega, se informa el fallo

const nav = await chromium.launch({
  args: GPU ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
// el navegador se cierra también si algo falla: un guion colgado no deja Chromium abierto
try {
const ctx = await nav.newContext({ ...opcionesDeContexto(true), ignoreHTTPSErrors: true })
const pag = await ctx.newPage()
const cdp = await ctx.newCDPSession(pag)
await cdp.send('Network.enable')
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
await cdp.send('Emulation.setCPUThrottlingRate', { rate: PERFIL_MOVIL.cpu })
await cdp.send('Network.emulateNetworkConditions', condicionesDeRed(PERFIL_MOVIL.red))
const pedidos = new Map()
let t0 = null
cdp.on('Network.requestWillBeSent', (e) => {
  if (t0 === null) t0 = e.timestamp
  pedidos.set(e.requestId, { url: e.request.url.replace(url, '/'), prioridad: e.request.initialPriority, ini: e.timestamp, fin: null, bytes: 0 })
})
cdp.on('Network.resourceChangedPriority', (e) => { const p = pedidos.get(e.requestId); if (p) p.prioridadFinal = e.newPriority })
cdp.on('Network.loadingFinished', (e) => { const p = pedidos.get(e.requestId); if (p) { p.fin = e.timestamp; p.bytes = e.encodedDataLength } })
cdp.on('Network.loadingFailed', (e) => { const p = pedidos.get(e.requestId); if (p) { p.fin = e.timestamp; p.fallo = e.errorText } })
await pag.addInitScript(() => { const t = setInterval(() => { if (window.lab?.ready) { window.__listoMs = performance.now(); clearInterval(t) } }, 20) })
await pag.addInitScript(instalarMarcas, { centro: [...BALDOSAS_DEL_CENTRO], conGesto: false })
pag.on('pageerror', (e) => console.error('pageerror:', e.message))

const inicioPared = Date.now()
const ENTRADA = escenario === 'entrada'
await pag.goto(ENTRADA ? `${url}?sinsw` : `${url}?sinintro&sinsw`, { waitUntil: 'commit' })
const ms = () => Date.now() - inicioPared
let entrada = null
if (ENTRADA) {
  await pag.getByRole('button', { name: TEXTO_INTRO.entrar, exact: true }).click({ timeout: 300_000 })
  const cierre = ms()
  entrada = await pag.evaluate(async ({ id, plazoMs }) => {
    const lab = () => window.lab
    const dormir = (ms) => new Promise((r) => setTimeout(r, ms))
    while (!(lab()?.ciudad?.U.uOla.value > 0)) await dormir(20)
    const ola = performance.now()
    // la llegada de la cámara se mira aparte, desde ya: si llega mientras se espera el texto, cuenta su instante
    let llega = null
    const mirarCamara = setInterval(() => { if (llega === null && lab().cam.now.dist < 2500) llega = performance.now() }, 20)
    lab().fichas.abrir(id, { foco: false })
    const panel = document.querySelector('#ficha')
    const conTexto = () => !panel.querySelector('.faltan') && panel.querySelector('.texto p')
    while (!conTexto() && performance.now() - ola < plazoMs) await dormir(10)
    const texto = conTexto() ? performance.now() : null
    const aviso = texto === null ? panel.querySelector('.faltan')?.textContent ?? 'sin texto' : null
    lab().fichas.cerrar()
    while (llega === null && performance.now() - ola < plazoMs) await dormir(20)
    clearInterval(mirarCamara)
    return {
      olaMs: Math.round(ola), fichaTrasOlaMs: texto === null ? null : Math.round(texto - ola),
      llegaMs: llega === null ? null : Math.round(llega), ...(aviso ? { fallo: aviso } : {}),
    }
  }, { id: ID_FICHA, plazoMs: PLAZO_MS })
  entrada.cierreMs = cierre
}
if (!ENTRADA) await pag.waitForFunction(() => window.lab?.marcasDelMapa?.length > 0, null, { timeout: 300_000, polling: 50 })
const marcasMs = ms()
if (args.includes('--tras-casas')) await pag.waitForFunction(() => window.lab?.casasListas === true, null, { timeout: 300_000, polling: 100 })
if (aLos > ms()) await pag.waitForTimeout(aLos - ms())
const clicMs = ms()

let clic = null
if (escenario === 'ficha') {
  const r = await pag.evaluate(async ({ id, plazoMs }) => {
    const t = performance.now()
    window.lab.fichas.abrir(id, { foco: false })
    const panel = document.querySelector('#ficha')
    const conTexto = () => !panel.querySelector('.faltan') && panel.querySelector('.texto p')
    const primerCuadro = await new Promise((r) => requestAnimationFrame(() => r(performance.now() - t)))
    while (!conTexto() && performance.now() - t < plazoMs) await new Promise((r) => setTimeout(r, 10))
    if (!conTexto()) return { fallo: panel.querySelector('.faltan')?.textContent ?? 'sin texto', ms: performance.now() - t, desdeOrigen: t }
    return { conTextoMs: performance.now() - t, primerCuadroMs: primerCuadro, desdeOrigen: t }
  }, { id: ID_FICHA, plazoMs: PLAZO_MS })
  clic = { ...r, aLos: ms() - (r.conTextoMs ?? r.ms) }
} else if (escenario === 'caminar' || escenario === 'volar' || escenario === 'manejar') {
  const r = await pag.evaluate(async (nombre) => {
    const prop = { caminar: 'aPie', volar: 'enAvion', manejar: 'enCoche' }[nombre]
    const t = performance.now()
    document.getElementById('recorrer').click()
    await new Promise((r) => setTimeout(r, 300)) // lo que tarda una persona en elegir del menú
    const t1 = performance.now()
    document.getElementById(nombre).click()
    while (!window.lab[prop].activo && performance.now() - t1 < 120000) {
      await new Promise((r) => setTimeout(r, 10))
      // «Las casas todavía no llegaron…» o «No se pudo cargar este modo…» (src/main.js): no entró
      const aviso = document.getElementById(nombre).title
      if (aviso.includes('todavía') || aviso.includes('No se pudo')) return { fallo: aviso, ms: performance.now() - t1 }
    }
    if (!window.lab[prop].activo) return { fallo: 'no entró en 120 s', ms: performance.now() - t1 }
    return { activoMs: performance.now() - t1, desdeMenuMs: performance.now() - t }
  }, escenario)
  clic = r
}
await pag.waitForTimeout(500)
if (args.includes('--marcas')) await pag.waitForFunction(() => 'centroListo' in (window.__marcas?.ms ?? {}), null, { timeout: 300_000, polling: 100 })
if (args.includes('--listo')) await pag.waitForFunction(() => window.__listoMs, null, { timeout: 300_000 })
const marcasPag = await pag.evaluate(() => ({ ...Object.fromEntries(Object.entries(window.__marcas?.ms ?? {}).map(([k, v]) => [k, Math.round(v)])), listo: Math.round(window.__listoMs ?? -1) }))
const lista = [...pedidos.values()].map((p) => ({ ...p, ini: Math.round((p.ini - t0) * 1000), fin: p.fin ? Math.round((p.fin - t0) * 1000) : null }))
  .sort((a, b) => a.ini - b.ini)
const tras = lista.filter((p) => p.ini >= clicMs - 50 && !/\/(plano|fotos)\//.test(p.url)).map((p) => `${p.url.slice(0, 50)} ${p.ini}-${p.fin} ${p.bytes}`)
const salida = { entrada, escenario, aLos, marcasMs, clicMs, clic, marcasPag, pedidos: lista }
console.log(JSON.stringify({ entrada, escenario, aLos, marcasMs, clicMs, clic, marcasPag, tras: tras.slice(0, args.includes('--tras') ? 12 : 0) }))
if (valor('--salida')) writeFileSync(valor('--salida'), JSON.stringify(salida, null, 1))
} finally {
  await nav.close()
}
