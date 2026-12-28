// Capturas de las guacamayas (specs/18-guacamayas.md): bandadas sobre la ciudad y parejas posadas, vistas desde la calle.
//   node tests/e2e/capturas-guacamayas.mjs [url] [carpeta] [prefijo]
// El reloj de la página avanza a mano y el azar lleva semilla: no se posa a nadie para la foto, y la toma sale igual cada vez.
// En la rama, cada toma guarda su cámara en <carpeta>/vistas.json; en main, que no tiene guacamayas, se usa esa misma.
// GUACAMAYAS_GPU=1 usa la GPU del equipo. Sin ella el sitio dibuja por software, ahí no vuelan, y salen solo las tomas de la
// calle. GUACAMAYAS_SOLO=bandada-1772,… saca solo esas.
import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/guacamayas'
const prefijo = process.argv[4] ?? 'despues'
const MIRAR_POR_PX = 0.004 // src/a-pie-modo.js

const TOMAS = [
  { id: 'bandada-1772', epoca: 1, semilla: 5, vista: { x: 40, z: 40, dist: 330, yaw: -0.35, pitch: 0.42 }, bandada: { px: 44 } },
  { id: 'bandada-1936', epoca: 5, semilla: 3, vista: { x: -260, z: 40, dist: 300, yaw: 0.9, pitch: 0.4 }, bandada: { px: 44 } },
  { id: 'calle-1772', epoca: 1, semilla: 3, calle: { desde: [330, 250], cual: 0, lejos: 5.5, corrido: -2.5 } },
  { id: 'calle-1911', epoca: 4, semilla: 3, calle: { desde: [240, 350], cual: 0, lejos: 6, corrido: 3 } },
]
const solo = process.env.GUACAMAYAS_SOLO?.split(',').map((s) => s.trim())
const conGpu = Boolean(process.env.GUACAMAYAS_GPU)
const args = conGpu ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const archivoVistas = `${carpeta}/vistas.json`
const vistas = await readFile(archivoVistas, 'utf8').then(JSON.parse).catch(() => ({}))

/** Antes que nada en la página: el reloj y los cuadros, a mano desde `__congelar()`; y desde ahí el azar, siempre el mismo. */
function relojManual(semilla) {
  const ahora = performance.now.bind(performance), pide = window.requestAnimationFrame.bind(window)
  let congelado = null, cola = [], a = semilla
  performance.now = () => congelado ?? ahora()
  window.requestAnimationFrame = (f) => {
    if (congelado === null) return pide((t) => { if (congelado === null) f(t); else cola.push(f) })
    return cola.push(f)
  }
  window.__congelar = () => { congelado = ahora(); a = semilla } // lo que haya sorteado antes el resto del sitio no cuenta
  window.__cuadro = (s) => { congelado += s * 1000; const c = cola; cola = []; for (const f of c) f(congelado) }
  Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** Avanza hasta que una bandada se vea grande (`px`, el largo de la más cercana) y al centro. Devuelve los segundos, o null. */
const hastaLaBandada = (page, { px }) => page.evaluate(async (minimo) => {
  const { lab } = window, alto = window.innerHeight
  lab.guacamayas.apurar()
  for (let k = 0; k < 60 * 25; k++) {
    if (k % 6 === 0) await new Promise((ok) => setTimeout(ok)) // sin ceder el paso, el navegador pierde el contexto de WebGL
    lab.pedirCuadro(1)
    window.__cuadro(1 / 60)
    if (k % 300 === 299) lab.guacamayas.apurar()
    const enVuelo = lab.guacamayas.estado().aves.filter((a) => a.malla === 'vuelo')
    const alCentro = enVuelo.filter((a) => {
      const p = lab.camera.position.clone().set(...a.p).project(lab.camera)
      return Math.abs(p.x) < 0.5 && p.y < 0.45 && p.y > -0.6 && (0.9 * a.escala * alto) / (2 * Math.tan((lab.camera.fov * Math.PI) / 360) * a.metros) > minimo
    })
    if (alCentro.length >= 2) return k / 60
  }
  return null
}, px)

/** Los frentes con aves posadas cerca de `desde`, y desde dónde mirarlos en la acera de enfrente. */
const frenteConAves = (page, { desde: [x, z], cual, lejos, corrido }) => page.evaluate(async ([cx, cz, k, d, c]) => {
  const { lab } = window, frentes = new Map()
  lab.cam.jump({ x: cx, z: cz, dist: 190, yaw: -0.35, pitch: 1 })
  // por software, el primer cuadro desde aquí puede tardar bastante más que con GPU
  for (let intento = 0; intento < 100 && !frentes.size; intento++) {
    lab.pedirCuadro(6)
    await new Promise((ok) => setTimeout(ok, 900))
    for (const a of lab.guacamayas.estado().aves) if (a.id[0] === 'f' && !frentes.has(a.id.split('#')[0])) frentes.set(a.id.split('#')[0], a)
  }
  if (!frentes.size) throw new Error('ningún frente con aves en 90 s')
  const { p: [x, , z], rumbo: r, p } = [...frentes.values()][k % frentes.size]
  const ojo = { x: x - Math.sin(r) * d + Math.cos(r) * c, z: z - Math.cos(r) * d - Math.sin(r) * c }
  return { ave: p, entrada: { ...ojo, yaw: Math.atan2(ojo.x - x, ojo.z - z), dist: 40, pitch: 0.3 } }
}, [x, z, cual, lejos, corrido])

/** Baja a la calle con el botón de caminar y mira hacia el alero arrastrando el ratón. */
async function mirarDesdeLaCalle(page, { entrada, ave }) {
  await page.evaluate((v) => { window.lab.cam.jump(v); document.getElementById('caminar').click() }, entrada)
  await page.waitForFunction(() => window.lab.aPie.activo, null, { timeout: 60000 })
  await page.waitForTimeout(2500) // la rejilla se rearma cuando llegan las plantas de los hitos
  const { x, z, rumbo, mirada, y } = await page.evaluate(() => ({ ...window.lab.aPie.estado, y: window.lab.camera.position.y }))
  const gira = Math.atan2(ave[0] - x, z - ave[2]) - rumbo, sube = Math.atan2(ave[1] - y, Math.hypot(ave[0] - x, ave[2] - z)) * 0.75 - mirada
  await page.mouse.move(720, 450)
  await page.mouse.down()
  await page.mouse.move(720 + Math.atan2(Math.sin(gira), Math.cos(gira)) / MIRAR_POR_PX, 450 - sube / MIRAR_POR_PX, { steps: 5 })
  await page.mouse.up()
}

async function sacar(toma) {
  const browser = await chromium.launch({ args })
  try {
    await sacarEn(await browser.newPage({ viewport: { width: 1440, height: 900 } }), toma)
  } finally {
    await browser.close()
  }
}

async function sacarEn(page, toma) {
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await page.addInitScript(relojManual, toma.semilla)
  const destino = new URL(url)
  for (const bandera of ['sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await page.goto(destino.href)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo && window.lab.casasListas && window.lab.arboles, null, { timeout: 240000 })
  const hay = await page.evaluate(() => 'guacamayas' in window.lab)
  if (hay) await page.waitForFunction(() => window.lab.guacamayas, null, { timeout: 60000 })
  await page.evaluate((epoca) => {
    const { lab } = window
    lab.levantar(true)
    lab.ciudad.U.uOla.value = 1e5
    lab.alternarMarcas?.(false)
    lab.alternarColor(true)
    lab.lineaDeTiempo.elegir(epoca)
  }, toma.epoca)
  await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000 && window.lab.ciudad.U.uColor.value === 1, toma.epoca, { timeout: 300000 })
  if (hay) vistas[toma.id] = toma.calle ? await frenteConAves(page, toma.calle) : toma.vista
  const vista = vistas[toma.id]
  if (!vista) throw new Error(`${toma.id}: sin vista (saca primero las de la rama, que guardan ${archivoVistas})`)
  if (toma.calle) await mirarDesdeLaCalle(page, vista)
  else await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
  await page.waitForTimeout(3000)
  let segundos = null
  if (hay && toma.bandada) {
    await page.evaluate(() => window.__congelar())
    await page.waitForTimeout(100)
    segundos = await hastaLaBandada(page, toma.bandada)
    if (segundos === null) throw new Error(`${toma.id}: en 25 s no pasó ninguna bandada bastante cerca (prueba otra semilla)`)
  }
  await page.screenshot({ path: `${carpeta}/guacamayas-${prefijo}-${toma.id}.png`, timeout: 120000 })
  const aves = await page.evaluate(() => window.lab.guacamayas?.estado().aves.filter((a) => a.metros < 60).map((a) => [a.malla, a.especie, Math.round(a.metros)]) ?? 'sin capa')
  console.log(`captura ${prefijo} ${toma.id}${segundos === null ? '' : ` a los ${segundos.toFixed(1)} s`}: ${JSON.stringify(aves)}`)
}

await mkdir(carpeta, { recursive: true })
const pedidas = TOMAS.filter((t) => !solo || solo.includes(t.id)), sinVuelo = conGpu ? [] : pedidas.filter((t) => t.bandada)
if (sinVuelo.length) console.log(`sin GUACAMAYAS_GPU=1 no vuelan: se saltan ${sinVuelo.map((t) => t.id).join(' y ')}`)
for (const toma of pedidas.filter((t) => !sinVuelo.includes(t))) await sacar(toma)
await writeFile(archivoVistas, `${JSON.stringify(vistas, null, 1)}\n`)
