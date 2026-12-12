/**
 * Las marcas del arranque que mide tests/e2e/medir-rendimiento.mjs (#663, specs/10-rendimiento.md § 2): cuándo
 * se pinta el plano, cuándo se ve la primera baldosa de casas, cuándo el centro está listo para mover y cuánto
 * tarda el primer cuadro después de un gesto; y cuántos bytes habían viajado hasta cada una. Lógica pura: el
 * guion le pasa los eventos de red de DevTools, e `instalarMarcas` corre dentro de la página.
 */
import { mediana } from './rendimiento-lib.mjs'

/**
 * Los pedidos de una página, con cuándo llegó cada trozo. Recibe los eventos `Network.requestWillBeSent`,
 * `dataReceived` y `loadingFinished` de DevTools; sus instantes (`timestamp`) son segundos del reloj de la red.
 */
export function crearRegistroDeRed() {
  const pedidos = new Map()
  let desfase = null // segundos: reloj de pared − reloj de la red (lo trae cada pedido)
  const viajado = (p) => (p.fin ? p.fin[1] : p.trozos.length ? p.trozos.reduce((s, [, b]) => s + b, 0) : undefined)
  // lo que había llegado en `instante`: el total exacto (con las cabeceras) si ya había terminado; si no, sus trozos
  const viajadoHasta = (p, instante) => {
    if (p.fin && p.fin[0] <= instante) return p.fin[1]
    const trozos = p.trozos.filter(([t]) => t <= instante)
    return trozos.length ? trozos.reduce((s, [, b]) => s + b, 0) : null
  }
  const hasta = (instante) => {
    const llegados = [...pedidos.values()].map((p) => viajadoHasta(p, instante)).filter((b) => b !== null)
    return { bytes: llegados.reduce((s, b) => s + b, 0), pedidos: llegados.length }
  }
  return {
    alPedir({ requestId, request, timestamp, wallTime }) {
      if (desfase === null && Number.isFinite(wallTime)) desfase = wallTime - timestamp
      pedidos.set(requestId, { url: request.url, inicio: timestamp, trozos: [], fin: null })
    },
    alRecibir({ requestId, timestamp, encodedDataLength }) { pedidos.get(requestId)?.trozos.push([timestamp, encodedDataLength]) },
    alTerminar({ requestId, timestamp, encodedDataLength }) { const p = pedidos.get(requestId); if (p) p.fin = [timestamp, encodedDataLength] },
    vaciar: () => pedidos.clear(),
    /** `[{ url, bytes }]`: de una descarga en curso, lo que ya viajó; de una de la que no llegó nada, `undefined`. */
    lista: () => [...pedidos.values()].map((p) => ({ url: p.url, bytes: viajado(p) })),
    /** Lo que había viajado hasta `instante` (reloj de la red): `{ bytes, pedidos }`. */
    hasta,
    /**
     * Lo que viajó entre dos instantes (también de las descargas que venían de antes) y los pedidos que
     * empezaron en esa ventana: cuántos y los `cuantosMayores` más pesados, con lo que bajaron dentro de ella.
     */
    entre(desde, fin, raiz = '', cuantosMayores = 8) {
      const nuevos = [...pedidos.values()].filter((p) => p.inicio >= desde && p.inicio <= fin)
        .map((p) => ({ url: p.url.startsWith(raiz) ? p.url.slice(raiz.length) : p.url, bytes: viajadoHasta(p, fin) ?? 0 }))
      return {
        bytes: hasta(fin).bytes - hasta(desde).bytes, pedidos: nuevos.length,
        mayores: nuevos.sort((a, b) => b.bytes - a.bytes).slice(0, cuantosMayores),
      }
    },
    /** Un instante del reloj de pared (ms, como `Date.now()`) en el reloj de la red; null si no hubo pedidos. */
    aRelojDeRed: (msDePared) => (desfase === null ? null : msDePared / 1000 - desfase),
  }
}

/**
 * Las marcas de la página (`ms` desde su `performance.timeOrigin`, `origenMs`) fechadas desde el inicio de la
 * medición (`t0`, como los hitos) y con lo que había viajado hasta cada una: `{ nombre: { ms, bytes, pedidos } }`.
 */
export function marcasConBytes({ ms, origenMs, t0, red }) {
  return Object.fromEntries(Object.entries(ms).map(([nombre, valor]) => {
    const pared = origenMs + valor
    return [nombre, { ms: Math.round(pared - t0), ...red.hasta(red.aRelojDeRed(pared)) }]
  }))
}

/**
 * El instrumento que marca el arranque, **dentro de la página** (Playwright lo manda con `addInitScript`, por
 * su texto: no puede usar nada de afuera). Mira después de cada cuadro y deja en `window.__marcas.ms` (ms de
 * `performance.now()`):
 *
 * - `primerPlano`: el primer cuadro dibujado con `plano/primero.webp` ya puesto (antes hay una cuadrícula).
 * - `primeraBaldosa`: el primer cuadro en que se dibujó una baldosa de casas (no cuando llegó: la de otra época
 *   o fuera de la vista no se dibuja).
 * - `centroListo`: el plano pintado y las baldosas de `centro` dibujadas, con la cámara ya creada: se puede
 *   mover. No espera a `lab.ready` (hitos y marcas). Si la copia no trae esas baldosas, vale la ciudad entera.
 * - `bienvenida`: la bienvenida a la vista (`#intro.ver`).
 *
 * Con `conGesto`, además `window.__marcas.gesto`: el primer arrastre sobre el lienzo, con el instante en que el
 * navegador recibió el toque (`abajoMs`) y el primer movimiento (`movidoMs`), el primer cuadro dibujado con la
 * cámara ya movida (`primerCuadroMs`), y mientras dura, cuántos cuadros salieron y la mayor espera entre dos.
 *
 * Deja de mirar apenas tiene lo suyo (`detenido`): no pide más cuadros ni estorba a lo que se mide después.
 */
export function instalarMarcas({ centro = [], conGesto = false } = {}, entorno = globalThis) {
  const reloj = entorno.performance
  const marcas = { ms: {}, gesto: null, detenido: false }
  entorno.__marcas = marcas
  const marcar = (nombre) => { if (!(nombre in marcas.ms)) marcas.ms[nombre] = reloj.now() }
  const envueltas = new WeakSet()
  const dibujadas = new Set()
  let planoVisto = null
  const cuadros = () => entorno.lab.renderer.info.render.frame
  const firmaDeCamara = () => entorno.lab.camera.matrixWorld.elements.join()

  // cada baldosa avisa cuando se dibuja (three.js llama a onAfterRender); el aviso del sitio se conserva
  function envolver() {
    for (const baldosa of entorno.lab?.casas?.baldosas ?? []) {
      if (envueltas.has(baldosa)) continue
      envueltas.add(baldosa)
      const delSitio = baldosa.malla.onAfterRender
      baldosa.malla.onAfterRender = function (...a) { dibujadas.add(baldosa.id); return delSitio?.apply(this, a) }
    }
  }

  function mirarGesto(ahora, n) {
    const g = marcas.gesto
    if (!g || g.cerrado || g.movidoMs === null) return
    if (n > g.cuadro) {
      if (g.primerCuadroMs === null) {
        if (firmaDeCamara() !== g.camara) { g.primerCuadroMs = g.ultimoCuadroMs = ahora; g.cuadros = 1 }
      } else if (g.arribaMs === null) {
        g.mayorEsperaMs = Math.max(g.mayorEsperaMs, ahora - g.ultimoCuadroMs)
        g.ultimoCuadroMs = ahora
        g.cuadros++
      }
      g.cuadro = n
    }
    if (g.arribaMs !== null && g.primerCuadroMs !== null) g.cerrado = true
  }

  function mirar() {
    if (entorno.document?.querySelector('#intro.ver')) marcar('bienvenida')
    const lab = entorno.lab
    if (!lab?.renderer) return
    envolver()
    const ahora = reloj.now(), n = cuadros()
    if (!('primerPlano' in marcas.ms) && lab.planoBase?.puesto >= 0) {
      // el cuadro en que se ve puesto pudo dibujarse antes de que llegara: vale el siguiente (o, si la vista
      // quedó quieta con el plano ya dibujado, tres miradas sin cuadros nuevos)
      if (!planoVisto) planoVisto = { cuadro: n, quietos: 0 }
      else if (n > planoVisto.cuadro || (n > 0 && ++planoVisto.quietos >= 3)) marcar('primerPlano')
    }
    if (dibujadas.size) marcar('primeraBaldosa')
    const elCentro = centro.length > 0 && centro.every((id) => dibujadas.has(id))
    if ('primerPlano' in marcas.ms && lab.cam && (elCentro || lab.casasListas === true)) marcar('centroListo')
    // La ciudad puede terminar antes de cerrar la bienvenida o después del arrastre.
    if (conGesto && lab.casasListas && lab.arboles) marcas.ciudadCompletaMs ??= ahora
    mirarGesto(ahora, n)
    if ('centroListo' in marcas.ms && (!conGesto || (marcas.gesto?.cerrado && marcas.ciudadCompletaMs !== undefined))) marcas.detenido = true
  }

  if (conGesto) {
    const opciones = { capture: true, passive: true }
    entorno.addEventListener('pointerdown', (e) => {
      if (marcas.gesto || e.target?.tagName !== 'CANVAS' || !entorno.lab?.camera) return
      marcas.gesto = {
        abajoMs: e.timeStamp, movidoMs: null, primerCuadroMs: null, arribaMs: null, cuadros: 0, mayorEsperaMs: 0,
        cuadro: cuadros(), camara: firmaDeCamara(), ultimoCuadroMs: null, cerrado: false,
      }
    }, opciones)
    entorno.addEventListener('pointermove', (e) => { if (marcas.gesto && marcas.gesto.movidoMs === null) marcas.gesto.movidoMs = e.timeStamp }, opciones)
    entorno.addEventListener('pointerup', (e) => { if (marcas.gesto && marcas.gesto.arribaMs === null) marcas.gesto.arribaMs = e.timeStamp }, opciones)
  }

  // antes del cuadro del sitio (este callback se pidió primero) se envuelven las baldosas nuevas; después de
  // todos los callbacks del cuadro, un mensaje: ahí el sitio ya dibujó, y se mira
  const canal = new entorno.MessageChannel()
  canal.port1.onmessage = mirar
  const cuadro = () => {
    if (marcas.detenido) return
    envolver()
    canal.port2.postMessage(0)
    entorno.requestAnimationFrame(cuadro)
  }
  entorno.requestAnimationFrame(cuadro)
}

const SE_RESUMEN = ['hitos', 'marcas', 'cambioDeEpoca', 'entrada', 'tareas', 'pedidos', 'segundaVisita', 'memoria', 'cuadro']
const NO_SE_RESUMEN = new Set(['desglose', 'mayores'])

/** Los números de una medición, cada uno con su ruta (`marcas.primerPlano.ms`); arreglos y desgloses, no. */
function numerosDe(valor, ruta, salida) {
  if (typeof valor === 'number' && Number.isFinite(valor)) salida.push([ruta, valor])
  else if (valor && typeof valor === 'object' && !Array.isArray(valor)) {
    for (const [clave, v] of Object.entries(valor)) if (!NO_SE_RESUMEN.has(clave)) numerosDe(v, `${ruta}.${clave}`, salida)
  }
  return salida
}

/**
 * Varias corridas de la misma variante, resumidas: `{ ruta: { mediana, min, max, n } }` de cada número medido
 * (hitos, marcas, bytes, cuadros). `n` es en cuántas corridas salió: un valor sin medir (null) no cuenta.
 */
export function resumirCorridas(mediciones) {
  const porRuta = new Map()
  for (const medicion of mediciones) {
    for (const parte of SE_RESUMEN) {
      for (const [ruta, valor] of numerosDe(medicion[parte], parte, [])) porRuta.set(ruta, [...(porRuta.get(ruta) ?? []), valor])
    }
  }
  const redondo = (x) => +x.toFixed(1)
  return Object.fromEntries([...porRuta].map(([ruta, valores]) => [ruta, {
    mediana: redondo(mediana(valores)), min: Math.min(...valores), max: Math.max(...valores), n: valores.length,
  }]))
}

/** El resumen de `resumirCorridas` como tabla de Markdown: una fila por ruta. */
export function tablaDeCorridas(resumen) {
  const filas = Object.entries(resumen).map(([ruta, r]) => `| \`${ruta}\` | ${r.mediana} | ${r.min} – ${r.max} | ${r.n} |`)
  return ['| Qué | Mediana | Rango | Corridas |', '|---|---:|---:|---:|', ...filas].join('\n')
}
