// node tests/e2e/medir-movimiento.mjs http://localhost:4173/ directorio corridas
// Chromium con GPU, sobre un build con datos completos. Cada corrida usa un contexto frío.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { resumirMovimiento } from '../../tools/rendimiento/movimiento-lib.mjs'
import { argumentosDeChromium, abrirPagina, ponerEpocaDeToma, ponerModo } from './capturas-referencia-pagina.mjs'
import { leerBotonera } from './capturas-epocas-lib.mjs'
import { entrarAlModo } from './entrar-modo.js'
import { inventarioVram } from './inventario-vram.mjs'

const [url, salida, n = '5'] = process.argv.slice(2)
assert(url && salida && Number.isSafeInteger(+n) && +n >= 1, 'Se esperan URL, directorio y número de corridas')
const vistas = {
  centro: { x: 0, z: 0, dist: 1500, yaw: 0, pitch: .8 },
  valle: { x: 0, z: 0, dist: 7000, yaw: 0, pitch: .8 },
  cerca: { x: -150, z: 450, dist: 420, yaw: .5, pitch: .55 },
}

// Cronometrar el callback que efectivamente termina en acabado.dibujar. No forzar
// cuadros en reposo ni esperar a la GPU con readPixels durante el movimiento.
function instrumentar() {
  const pedir = window.requestAnimationFrame.bind(window)
  let entrada, subir = 0, siguiendo = false
  window.requestAnimationFrame = fn => pedir(t => {
    entrada = performance.now()
    fn(t)
  })
  for (const metodo of ['bufferData', 'bufferSubData']) {
    const proto = WebGL2RenderingContext.prototype
    const original = proto[metodo]
    proto[metodo] = function (...args) {
      if (!siguiendo) return original.apply(this, args)
      const inicio = performance.now()
      try { return original.apply(this, args) } finally { subir += performance.now() - inicio }
    }
  }
  window.instalarMedida = () => {
    const { acabado, renderer } = window.lab
    const dibujar = acabado.dibujar
    const registro = window.registro = { cuadros: [], tareas: [], dibujos: 0 }
    const recoger = entradas => registro.tareas.push(...entradas.map(e => [e.startTime, e.duration]))
    const observador = new PerformanceObserver(lista => recoger(lista.getEntries()))
    observador.observe({ type: 'longtask' })
    registro.recoger = () => recoger(observador.takeRecords())
    renderer.info.autoReset = false
    acabado.dibujar = function (...args) {
      registro.dibujos++
      renderer.info.reset()
      const instante = performance.now()
      subir = 0
      siguiendo = true
      try { return dibujar.apply(this, args) } finally {
        siguiendo = false
        const fin = performance.now()
        const { calls, triangles } = renderer.info.render
        registro.cuadros.push({
          instante, antes: instante - entrada, dibujar: fin - instante, subir,
          llamadas: calls, triangulos: triangles, escala: acabado.estado.escala,
        })
      }
    }
  }
}

async function medir(p, vista) {
  const datos = await p.evaluate(async v => {
    const { registro: r, lab } = window
    const raf = () => new Promise(ok => requestAnimationFrame(ok))
    const posicion = () => lab.camera.position.toArray()
    const origen = posicion()
    const inicio = performance.now()
    const desde = r.cuadros.length
    for (let i = 1; i <= 90; i++) {
      if (v) {
        lab.cam.jump({ ...v, yaw: v.yaw + i * .002 })
        lab.pedirCuadro(1)
      }
      await raf()
    }
    const fin = performance.now()
    const cuadros = r.cuadros.slice(desde)
    const destino = posicion()
    await raf()
    r.recoger()
    const tareas = r.tareas.filter(([t]) => t >= inicio && t < fin).map(([, ms]) => ms)
    return {
      cuadros, tareas, origen, destino, sombras: lab.acabado.estado.sombras,
      marcas: lab.marcas.prendida, hoy: lab.ciudad.U.uHoy.value,
      heapMiB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 2 ** 20) : null,
    }
  }, vista)
  const { cuadros, tareas, origen, destino, ...estado } = datos
  const distancia = Math.hypot(...destino.map((x, i) => x - origen[i]))
  assert(distancia > 0, 'La cámara no se desplazó')
  const vram = await inventarioVram(p)
  return {
    ...estado, distancia: +distancia.toFixed(2), vramMiB: vram.totalMB,
    ...resumirMovimiento(cuadros, tareas),
  }
}

// Contar solo dibujos de la escena. El bucle rAF continúa cuando se deja de pintar.
async function reposo(p) {
  await p.waitForTimeout(1500)
  return p.evaluate(async () => {
    const desde = window.registro.dibujos
    await new Promise(ok => setTimeout(ok, 1000))
    return { dibujos: window.registro.dibujos - desde, escala: window.lab.acabado.estado.escala }
  })
}

async function corrida(b, indice) {
  const { contexto, pagina: p } = await abrirPagina(b, { ancho: 1280, alto: 720, semilla: 663 })
  const errores = []
  p.on('pageerror', e => errores.push(e.message))
  await contexto.addInitScript(instrumentar)
  // prepararSitio adelanta la ola hasta 100 km para las capturas. Esa ola vuelve
  // durante varios segundos y falsearía la medición de reposo de la primera época.
  await p.goto(url + '?sinsw&pesado')
  await p.getByRole('button', { name: 'Entrar', exact: true }).click({ timeout: 90000 })
  await p.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.relieve &&
    window.lab.lineaDeTiempo && window.lab.ciudad.U.uOla.value > 0, null, { timeout: 180000 })
  const datos = {
    epocas: await leerBotonera(p),
    planos: await p.evaluate(async () => (await (await fetch('plano/epocas.json')).json()).planos),
  }
  const gpu = await p.evaluate(() => {
    window.instalarMedida()
    window.lab.alternarMarcas(true)
    const gl = window.lab.renderer.getContext()
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
  })
  assert(!/swiftshader|llvmpipe/i.test(gpu), 'Se requiere GPU')
  const filas = []
  for (const año of [1772, 1946]) {
    await ponerEpocaDeToma(p, { año }, datos)
    for (const [nombre, vista] of Object.entries(vistas)) {
      await ponerModo(p, 'color')
      await p.evaluate(v => window.lab.cam.jump(v), vista)
      await p.waitForTimeout(800)
      const fila = { año, nombre, ...await medir(p, vista), reposo: await reposo(p) }
      filas.push(fila)
      if (indice === 1) await p.screenshot({ path: join(salida, año + '-' + nombre + '.png') })
    }
    await p.evaluate(v => { window.lab.cam.jump(v); window.lab.pedirCuadro(3) }, vistas.cerca)
    await ponerModo(p, 'hoy')
    await p.waitForFunction(() => window.lab.calles)
    filas.push({ año, nombre: 'hoy', ...await medir(p, vistas.cerca) })
    await ponerModo(p, 'color')
    for (const [boton, modo] of [['caminar', 'aPie'], ['manejar', 'enCoche'], ['volar', 'enAvion']]) {
      await p.evaluate(v => { window.lab.cam.jump(v); window.lab.pedirCuadro(3) }, vistas.centro)
      await p.waitForTimeout(300)
      await entrarAlModo(p, { boton, modo })
      await p.keyboard.down('KeyW')
      filas.push({ año, nombre: boton, ...await medir(p, null) })
      await p.keyboard.up('KeyW')
      await p.keyboard.press('Escape')
      await p.waitForFunction(m => !window.lab[m].activo, modo)
    }
  }
  assert.deepEqual(errores, [])
  await contexto.close()
  return { indice, gpu, navegador: b.version(), filas }
}

mkdirSync(salida, { recursive: true })
const navegador = await chromium.launch({ args: [...argumentosDeChromium(true), '--enable-precise-memory-info'] })
try {
  for (let i = 1; i <= +n; i++) {
    const resultado = await corrida(navegador, i)
    writeFileSync(join(salida, 'corrida-' + i + '.json'), JSON.stringify(resultado, null, 2) + '\n')
    console.log(i, resultado.gpu, resultado.filas.map(f => [f.año, f.nombre, f.fps]))
  }
} finally { await navegador.close() }
