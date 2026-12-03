// Capturas comparables de los tres complejos industriales (#361, #362, #363) en las seis épocas:
// node tests/e2e/capturas-industria.mjs [url] [carpeta] [prefijo]   (IND_GPU=1 usa la GPU de la máquina)
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/industria-361'
const prefijo = process.argv[4] ?? 'despues'
const años = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// mundo = metros desde la Plaza Bolívar (src/coords.js): x = (px − 8968,2) · 0,5, z = (py − 6839) · 0,5
const lugares = [
  ['san-martin', { x: 693, z: 703, dist: 330, yaw: 0.35, pitch: 0.95 }],
  ['empedrado', { x: -2607, z: 1018, dist: 520, yaw: 0.35, pitch: 0.95 }],
  ['cerveceria', { x: 1568, z: 245, dist: 200, yaw: 0.35, pitch: 0.9 }],
]
const gpu = process.env.IND_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const browser = await chromium.launch({ args: gpu })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
page.on('pageerror', e => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await page.goto(`${url}?capture&sinintro&sinsw`)
await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo, null, { timeout: 240000 })
await page.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
  window.lab.alternarColor(true)
})
await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
for (const [lugar, vista] of lugares) {
  await page.evaluate(v => window.lab.cam.jump(v), vista)
  await page.waitForTimeout(4000)
  for (const [epoca, año] of años) {
    await page.evaluate(e => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction(e => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 90000 })
    await page.evaluate(() => window.lab.pedirCuadro(4))
    await page.waitForTimeout(2500)
    await page.screenshot({ path: `${carpeta}/${lugar}-${prefijo}-${año}.png`, timeout: 150000 })
    console.log(`captura ${lugar} ${año}`)
  }
}
await browser.close()
