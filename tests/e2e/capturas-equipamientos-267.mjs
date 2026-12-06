// Capturas comparables de las siete marcas de 1843 del atlas de #267 y del Viaducto Unión en 1889 (no es un test):
//   node tests/e2e/capturas-equipamientos-267.mjs [url] [carpeta] [prefijo]
// La ciudad levantada en la época de cada marca, con «Nombres» prendido y la misma cámara sobre cada una
// (src/equipamientos-1843-datos.js). EQ_SOLO=a,b limita las marcas.
// EQ_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/equipamientos-267'
const prefijo = process.argv[4] ?? 'despues'
const ANIO = { 2: 1843, 3: 1889 }
// En metros del mundo, desde la Plaza Bolívar: el punto de cada marca (coords.aMundo del píxel del atlas)
const LUGARES = {
  'san-antonio-1843': { x: 1065, z: -441, dist: 320, yaw: 0.3, pitch: 0.85 },
  'teatro-1843': { x: 371, z: 309, dist: 320, yaw: 0.3, pitch: 0.85 },
  'cementerio-san-pedro': { x: 449, z: -419, dist: 320, yaw: 0.3, pitch: 0.85 },
  'cementerio-britanico': { x: -485, z: 1178, dist: 320, yaw: 0.3, pitch: 0.85 },
  'alcabala-del-valle': { x: 358, z: 1245, dist: 320, yaw: 0.3, pitch: 0.85 },
  // #575: las dos decididas por el responsable y el Viaducto Unión, que nace en 1889
  'campo-santo': { x: 1153, z: 513, dist: 320, yaw: 0.3, pitch: 0.85 },
  'matanza': { x: 678, z: 616, dist: 320, yaw: 0.3, pitch: 0.85 },
  'viaducto-union': { x: -802, z: -40, dist: 320, yaw: 0.3, pitch: 0.85, epoca: 3 },
}
const solo = process.env.EQ_SOLO?.split(',')
const elegidos = Object.entries(LUGARES).filter(([n]) => !solo || solo.includes(n))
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
  for (const epoca of [2, 3]) {
    const deEpoca = elegidos.filter(([, v]) => (v.epoca ?? 2) === epoca)
    if (!deEpoca.length) continue
    await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 900000 })
    for (const [nombre, { epoca: _e, ...vista }] of deEpoca) {
      await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await pagina.waitForTimeout(4500)
      await pagina.screenshot({ path: `${carpeta}/marca-${nombre}-${prefijo}-${ANIO[epoca]}.png`, timeout: 400000 })
      console.log(`captura ${nombre} ${prefijo} ${ANIO[epoca]}`)
    }
  }
} finally {
  await navegador.close()
}
