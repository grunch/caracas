// Capturas comparables de la Quinta Las Acacias de El Paraíso (#377):
//   node tests/e2e/capturas-quinta-las-acacias.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas, con los rótulos encendidos: lo único que cambia es que desde 1936 aparece
// la marca de la quinta, al norte de la plaza 19 de Abril. 1772, 1843, 1889 y **1911** son la regresión: la
// obra se terminó en 1912 o 1913 y el plano de Razetti de 1911 no dibuja nada en el solar, así que en 1911 no
// debe salir el rótulo.
// ACACIAS_EPOCA=1936 saca solo esa época; ACACIAS_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir, unlink } from 'node:fs/promises'
import sharp from 'sharp'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/quinta-las-acacias-377'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo: la marca va en el píxel (7260 · 10030) del mosaico, o sea (−854 · 1596).
const VISTAS = {
  arriba: { x: -854, z: 1596, dist: 340, yaw: 0, pitch: 1.15 },
  costado: { x: -854, z: 1630, dist: 280, yaw: 0, pitch: 0.5 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const soloEpoca = lista(process.env.ACACIAS_EPOCA)
const args = process.env.ACACIAS_GPU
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
      const png = `${carpeta}/acacias-${prefijo}-${año}-${nombre}.png`
      await page.screenshot({ path: png, timeout: 400000 })
      await sharp(png).webp({ quality: 80 }).toFile(png.replace(/\.png$/, '.webp'))
      await unlink(png) // el repo versiona webp, no png
      console.log(`captura las acacias ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
