// Capturas comparables de la esquina de Carmelitas, donde las marcas caían sobre un solar vacío (#565, #566):
//   node tests/e2e/capturas-solares-vacios.mjs [url] [carpeta] [prefijo]
// Misma cámara por caso y época, desde arriba y algo inclinada, con las marcas puestas. SOLARES_CASO=carmelitas saca
// solo ese caso; SOLARES_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir, readFile } from 'node:fs/promises'
import { crearCoords } from '../../src/coords.js'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/solares-vacios-566'
const prefijo = process.argv[4] ?? 'despues'
const EPOCA = { 1772: 1, 1843: 2, 1889: 3, 1911: 4, 1936: 5, 1946: 6 }
// el punto de cada caso en píxeles del mosaico de 1936 y las épocas en que se mira: el Ministerio de Hacienda
// (ángulo noreste) y, como regresión, la Comandancia y Guerra y Marina (ángulo suroeste)
const CASOS = [
  { caso: 'carmelitas', px: [8765, 6345], años: [1889, 1911, 1936, 1946] },
  { caso: 'correos', px: [8626, 6446], años: [1889, 1911] },
]
const solo = process.env.SOLARES_CASO?.split(',').map((v) => v.trim())
const args = process.env.SOLARES_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const coords = crearCoords(JSON.parse(await readFile('public/datos/ciudad.json', 'utf8')).plano)

const browser = await chromium.launch({ args })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await page.goto(`${url}?capture&sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas?.(true)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  const porAño = new Map()
  for (const c of CASOS.filter((c) => !solo || solo.includes(c.caso))) for (const año of c.años) porAño.set(año, [...(porAño.get(año) ?? []), c])
  for (const año of [...porAño.keys()].sort()) {
    const epoca = EPOCA[año]
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const { caso, px } of porAño.get(año)) {
      const { x, z } = coords.aMundo(px[0], px[1])
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, { x, z, dist: 170, yaw: 0.4, pitch: 0.95 })
      // los carteles de la vista anterior se apagan con una transición: se espera y se vuelve a dibujar
      await page.waitForTimeout(6000)
      await page.evaluate(() => window.lab.pedirCuadro(30))
      await page.waitForTimeout(3000)
      await page.screenshot({ path: `${carpeta}/${caso}-${prefijo}-${año}.png`, timeout: 400000 })
      console.log(`captura ${caso} ${prefijo} ${año}`)
    }
  }
} finally {
  await browser.close()
}
