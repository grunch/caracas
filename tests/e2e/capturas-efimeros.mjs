// Capturas comparables de los sitios de los hitos efímeros del #425 (La Rotunda y el Circo Metropolitano):
//   node tests/e2e/capturas-efimeros.mjs [url] [carpeta] [prefijo]
// Misma cámara en las épocas que el issue toca, para ver si donde el hito estuvo queda hueco o no.
// EFIMEROS_EPOCA=1936 saca solo esa época; EFIMEROS_VISTA=rotunda-arriba, solo esa vista; EFIMEROS_GPU=1 usa la GPU.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/efimeros-425'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo (coords.js, con la Plaza Bolívar en el origen): el recinto de La Rotunda está en
// (−199, 820) y el del Circo Metropolitano, en (−555, 535).
const VISTAS = {
  'rotunda-arriba': { x: -199, z: 820, dist: 330, yaw: 0, pitch: 1.2 },
  'rotunda-costado': { x: -199, z: 806, dist: 300, yaw: 2.5, pitch: 0.42 },
  'circo-arriba': { x: -555, z: 535, dist: 240, yaw: 0, pitch: 1.2 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.EFIMEROS_EPOCA), lista(process.env.EFIMEROS_VISTA)]
const args = process.env.EFIMEROS_GPU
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
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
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
      await page.screenshot({ path: `${carpeta}/${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
