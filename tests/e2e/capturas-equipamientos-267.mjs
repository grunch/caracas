// Capturas comparables de las cinco marcas de 1843 del atlas de #267 (no es un test):
//   node tests/e2e/capturas-equipamientos-267.mjs [url] [carpeta] [prefijo]
// La ciudad levantada en 1843, con «Nombres» prendido y la misma cámara sobre cada marca (src/equipamientos-1843-datos.js).
// EQ_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/equipamientos-267'
const prefijo = process.argv[4] ?? 'despues'
const EPOCA_1843 = 2
// En metros del mundo, desde la Plaza Bolívar: el punto de cada marca (coords.aMundo del píxel del atlas)
const LUGARES = {
  'san-antonio-1843': { x: 1065, z: -441, dist: 320, yaw: 0.3, pitch: 0.85 },
  'teatro-1843': { x: 371, z: 309, dist: 320, yaw: 0.3, pitch: 0.85 },
  'cementerio-san-pedro': { x: 449, z: -419, dist: 320, yaw: 0.3, pitch: 0.85 },
  'cementerio-britanico': { x: -485, z: 1178, dist: 320, yaw: 0.3, pitch: 0.85 },
  'alcabala-del-valle': { x: 358, z: 1245, dist: 320, yaw: 0.3, pitch: 0.85 },
}
const args = process.env.EQ_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const navegador = await chromium.launch({ args })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await pagina.goto(destino.href, { waitUntil: 'commit', timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 300000 })
  await pagina.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas(true)
  })
  await pagina.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await pagina.waitForTimeout(4000)
  await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), EPOCA_1843)
  await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, EPOCA_1843, { timeout: 900000 })
  for (const [nombre, vista] of Object.entries(LUGARES)) {
    await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
    await pagina.waitForTimeout(4500)
    await pagina.screenshot({ path: `${carpeta}/marca-${nombre}-${prefijo}-1843.png`, timeout: 400000 })
    console.log(`captura ${nombre} ${prefijo} 1843`)
  }
} finally {
  await navegador.close()
}
