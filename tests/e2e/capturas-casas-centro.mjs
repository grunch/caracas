// Capturas comparables de las tres casas coloniales del casco (#381, #379 y #380):
//   node tests/e2e/capturas-casas-centro.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas, con los rótulos encendidos: lo único que cambia entre main y esta rama
// son tres marcas nuevas; ninguna geometría. CASAS_EPOCA=1911 saca solo esa época; CASAS_GPU=1 usa la GPU.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/casas-coloniales-centro'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo (la Plaza Bolívar en el origen, 0,5 m por píxel del mosaico de 1936):
//   casa-jesuitas          píxel 9215 · 6324 → ( 123,4 · −257,5)
//   casa-miranda           píxel 8543 · 6890 → (−212,6 ·   25,5)
//   casa-conde-san-javier  píxel 8694 · 6630 → (−137,1 · −104,5)
const VISTAS = {
  // las tres a la vez, desde arriba y desde el suroeste
  conjunto: { x: -75, z: -110, dist: 620, yaw: 0.6, pitch: 1.0 },
  jesuitas: { x: 123, z: -257, dist: 210, yaw: 2.4, pitch: 0.75 },
  miranda: { x: -213, z: 26, dist: 200, yaw: 5.6, pitch: 0.7 },
  conde: { x: -137, z: -105, dist: 200, yaw: 4.0, pitch: 0.7 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const soloEpoca = lista(process.env.CASAS_EPOCA)
const args = process.env.CASAS_GPU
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
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 900000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas?.(true) // los rótulos encendidos: lo que cambia este PR son tres marcas
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS)) {
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      await page.screenshot({ path: `${carpeta}/casas-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura casas ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
