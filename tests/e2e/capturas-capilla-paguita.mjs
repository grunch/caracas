// Capturas comparables de la Capilla de Pagüita (#342):
//   node tests/e2e/capturas-capilla-paguita.mjs [url] [carpeta] [prefijo]
// El cambio es un rótulo y su ficha, así que la cámara mira la cima de la colina con los nombres puestos.
// PAGUITA_EPOCA=1936 saca solo esa época; PAGUITA_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/capilla-paguita-342'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo (docs/capilla-paguita-georreferencia.json): la cima de la colina, en (−839, −216).
const VISTA = { x: -839, z: -200, dist: 320, yaw: 0, pitch: 0.85 }
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const soloEpoca = lista(process.env.PAGUITA_EPOCA)
const args = process.env.PAGUITA_GPU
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
    window.lab.alternarMarcas?.(true) // el cambio es el rótulo: tienen que verse los nombres
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, VISTA)
    await page.waitForTimeout(4500)
    await page.screenshot({ path: `${carpeta}/paguita-${prefijo}-${año}.png`, timeout: 400000 })
    console.log(`captura pagüita ${prefijo} ${año}`)
  }
} finally {
  await browser.close()
}
