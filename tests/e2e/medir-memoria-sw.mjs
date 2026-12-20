// Picos de memoria mientras el service worker guarda lo bajado (#663, fase 2; no es un test):
//   node tests/e2e/medir-memoria-sw.mjs [url = http://localhost:4173/] [--corridas 5] [--gpu] [--salida archivo.json]
// Mide el sitio construido (`npm run build` y `node tools/rendimiento/servir.mjs dist`) con los datos completos.
// Cada corrida abre un navegador nuevo y hace tres visitas:
//   primera   sin service worker todavía: al registrarse, guarda lo que la página ya bajó (`guardarLoBajado`).
//   renovar   con el service worker al mando y las cachés borradas: entrega lo que llega de la red y lo copia
//             para guardarlo aparte (`entregar`, #665). Es el caso de una actualización de los datos.
//   caliente  todo sale de la caché: la referencia sin copias ni sha.
// En cada visita toma muestras cada 100 ms, por CDP (`Runtime.getHeapUsage`), de lo que ocupa cada contexto de
// JS: el service worker, la página y sus workers, cada uno con su heap de V8 y sus ArrayBuffer (donde quedan
// los bytes de una respuesta leída para sacarle el sha). La ventana va desde que navega hasta que `ciudad.pak`
// queda guardado (o, en la caliente, hasta `lab.ready`) más QUIETO_MS. No cuenta lo que el navegador guarda
// fuera de JS (los cuerpos de las respuestas en su proceso, la escritura de la caché): eso no se separa.
// Abre el puerto de depuración PUERTO_CDP (9473) en esta máquina.
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { usoEnMB, sumar, picos, resumirCorridas } from '../../tools/rendimiento/memoria-lib.mjs'

const args = process.argv.slice(2)
const valorDe = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const conValor = new Set(['--salida', '--corridas'])
const url = args.find((a, k) => !a.startsWith('--') && !conValor.has(args[k - 1])) ?? 'http://localhost:4173/'
const CORRIDAS = Number(valorDe('--corridas') ?? 5)
const GPU = args.includes('--gpu')
const ESPERA_MS = 300_000
const QUIETO_MS = 3000
const CADA_MS = 100
const ARCHIVO = 'ciudad.pak'
const PUERTO_CDP = 9473
const PLAZO_CDP_MS = 500

/** Un cliente mínimo de CDP sobre el WebSocket del navegador, con sesiones planas (`sessionId`). */
async function conectarCDP(puerto) {
  const { webSocketDebuggerUrl } = await (await fetch('http://127.0.0.1:' + puerto + '/json/version')).json()
  const ws = new WebSocket(webSocketDebuggerUrl)
  await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal })
  let id = 0
  const pendientes = new Map()
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (!pendientes.has(m.id)) return
    const { ok, mal } = pendientes.get(m.id)
    pendientes.delete(m.id)
    m.error ? mal(Error(m.error.message)) : ok(m.result)
  }
  // un contexto que se cierra a mitad de la pregunta (los workers al recargar) no contesta nunca: se abandona
  const enviar = (method, params = {}, sessionId) => new Promise((ok, mal) => {
    const n = ++id
    const plazo = setTimeout(() => { pendientes.delete(n); mal(Error('Sin respuesta a ' + method)) }, PLAZO_CDP_MS)
    pendientes.set(n, { ok: (r) => { clearTimeout(plazo); ok(r) }, mal: (e) => { clearTimeout(plazo); mal(e) } })
    ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) }))
  })
  return { enviar, cerrar: () => ws.close() }
}

const TIPOS = { service_worker: 'sw', page: 'pagina', worker: 'workers' }

/** Una muestra: lo que ocupa el service worker, la página y sus workers del sitio en `origen`, en MB. */
async function muestra(cdp, sesiones, origen) {
  const { targetInfos } = await cdp.enviar('Target.getTargets')
  const porTipo = { sw: [], pagina: [], workers: [] }
  await Promise.all(targetInfos.filter((t) => TIPOS[t.type] && t.url.startsWith(origen)).map(async (t) => {
    try {
      if (!sesiones.has(t.targetId)) sesiones.set(t.targetId, (await cdp.enviar('Target.attachToTarget', { targetId: t.targetId, flatten: true })).sessionId)
      porTipo[TIPOS[t.type]].push(usoEnMB(await cdp.enviar('Runtime.getHeapUsage', {}, sesiones.get(t.targetId))))
    } catch {
      sesiones.delete(t.targetId) // el contexto se cerró entre la lista y la pregunta
    }
  }))
  const plano = {}
  for (const [tipo, lista] of Object.entries(porTipo))
    for (const [k, v] of Object.entries(sumar(lista))) plano[tipo + '.' + k] = v
  return plano
}

/** Pide una recolección de basura en el service worker, la página y sus workers. */
async function recolectar(cdp, sesiones, origen) {
  await muestra(cdp, sesiones, origen) // para quedar conectado a todos
  await Promise.all([...sesiones.values()].map((s) => cdp.enviar('HeapProfiler.collectGarbage', {}, s).catch(() => {})))
}

/** Toma muestras hasta que `hasta()` se cumple en la página, y QUIETO_MS más. Devuelve los picos en MB. */
async function medir(cdp, pagina, accion, hasta) {
  const sesiones = new Map()
  const origen = new URL(url).origin
  const muestras = []
  let corriendo = true
  // lo que dejó la visita anterior (el service worker sigue vivo entre visitas) no cuenta: recolectar antes
  await recolectar(cdp, sesiones, origen)
  const inicio = await muestra(cdp, sesiones, origen)
  const t0 = Date.now()
  const muestreo = (async () => {
    while (corriendo) {
      muestras.push(await muestra(cdp, sesiones, origen))
      await new Promise((r) => setTimeout(r, CADA_MS))
    }
  })()
  await accion()
  await pagina.waitForFunction(hasta, ARCHIVO, { timeout: ESPERA_MS, polling: 250 })
  const listoMs = Date.now() - t0
  await new Promise((r) => setTimeout(r, QUIETO_MS))
  corriendo = false
  await muestreo
  const pico = picos(muestras)
  // lo que sube el service worker sobre lo que ocupaba al empezar la visita
  const subida = Object.fromEntries(Object.keys(pico).filter((k) => k.startsWith('sw.'))
    .map((k) => [k.replace('sw.', 'sw.subida.'), Math.round((pico[k] - (inicio[k] ?? 0)) * 10) / 10]))
  return { ...pico, ...subida, listoMs, muestras: muestras.length }
}

// en la página: ¿quedó guardado el archivo en alguna caché? (y la página lista)
async function guardado(archivo) {
  if (!window.lab?.ready || !navigator.serviceWorker?.controller) return false
  for (const nombre of await caches.keys()) {
    const claves = await (await caches.open(nombre)).keys()
    if (claves.some((p) => new URL(p.url).pathname.endsWith('/' + archivo))) return true
  }
  return false
}
const lista = () => window.lab?.ready === true

async function corrida() {
  const navegador = await chromium.launch({
    args: [
      '--remote-debugging-port=' + PUERTO_CDP,
      ...(GPU ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
    ],
  })
  const cdp = await conectarCDP(PUERTO_CDP)
  try {
    const pagina = await (await navegador.newContext({ viewport: { width: 900, height: 650 } })).newPage()
    pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
    const destino = new URL('?sinintro', url).href
    const primera = await medir(cdp, pagina, () => pagina.goto(destino), guardado)
    await pagina.evaluate(async () => Promise.all((await caches.keys()).map((n) => caches.delete(n))))
    const renovar = await medir(cdp, pagina, () => pagina.reload(), guardado)
    const caliente = await medir(cdp, pagina, () => pagina.reload(), lista)
    return { primera, renovar, caliente }
  } finally {
    cdp.cerrar()
    await navegador.close()
  }
}

const corridas = []
for (let k = 0; k < CORRIDAS; k++) {
  corridas.push(await corrida())
  console.error('corrida', k + 1, 'de', CORRIDAS, JSON.stringify(corridas.at(-1)))
}
const visitas = ['primera', 'renovar', 'caliente']
const resultado = {
  url, gpu: GPU, corridas: CORRIDAS,
  resumen: Object.fromEntries(visitas.map((v) => [v, resumirCorridas(corridas.map((c) => c[v]))])),
  detalle: corridas,
}
const salida = valorDe('--salida')
if (salida) writeFileSync(salida, JSON.stringify(resultado, null, 2))
for (const v of visitas) {
  const r = resultado.resumen[v]
  console.log(v, Object.entries(r).filter(([k]) => k !== 'muestras')
    .map(([k, s]) => k + ' ' + s.mediana + ' (' + s.min + '–' + s.max + ')').join(' · '))
}
