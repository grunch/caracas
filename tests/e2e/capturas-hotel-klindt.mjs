// Capturas comparables del Hotel Klindt / Edificio Washington (#373):
//   node tests/e2e/capturas-hotel-klindt.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas, con los rótulos encendidos: lo único que cambia es que desde 1911
// aparece la marca del edificio de la esquina de La Torre, en el frente norte de la Plaza Bolívar.
// KLINDT_EPOCA=1936 saca solo esa época; KLINDT_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/hotel-klindt-373'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo: la marca está en (40 · −58); la cámara mira el frente norte de la Plaza Bolívar.
const VISTAS = {
  arriba: { x: 30, z: -40, dist: 260, yaw: 0, pitch: 1.1 },
  costado: { x: 30, z: -20, dist: 230, yaw: 3.1, pitch: 0.5 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const soloEpoca = lista(process.env.KLINDT_EPOCA)
const args = process.env.KLINDT_GPU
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
    window.lab.alternarMarcas?.(true) // los rótulos encendidos: el cambio de este PR es una marca
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS)) {
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      await page.screenshot({ path: `${carpeta}/klindt-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura klindt ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
