// Capturas comparables de los árboles de monte de las riberas del Guaire (#448):
//   node tests/e2e/capturas-arboles-guaire.mjs [url] [carpeta] [prefijo]
// Misma cámara en 1911, 1936 y 1946, en color (el monte solo se ve en color, src/arboles.js): los dos grupos
// de árboles que morían bajo reservas de cauce de puentes que ya no estaban y no volvían nunca.
// GUAIRE_EPOCA=1936 saca solo esa época; GUAIRE_VISTA=oeste, solo esa vista; GUAIRE_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/arboles-guaire-448'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo (px del mosaico llevados con src/coords.js: plaza en (8968,2; 6839), 0,5 m por px).
// este:  los tres árboles de (9692–9701, 9392–9459), bajo la reserva del puente Hierro.
// oeste: los tres de (7880–7919, 10121–10185), bajo la del puente Dolores o la del Restaurador.
const VISTAS = {
  este: { x: 364, z: 1290, dist: 180, yaw: 0.6, pitch: 0.5 },
  oeste: { x: -537, z: 1660, dist: 180, yaw: 0.6, pitch: 0.5 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.GUAIRE_EPOCA), lista(process.env.GUAIRE_VISTA)]
const args = process.env.GUAIRE_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const browser = await chromium.launch({ args })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await page.goto(destino.href)
  // los árboles llegan después de la ciudad entera (src/main.js), así que se esperan ellos
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.arboles, null, { timeout: 180000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas?.(false)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS).filter(([nombre]) => !soloVista || soloVista.includes(nombre))) {
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      await page.screenshot({ path: `${carpeta}/guaire-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura guaire ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
