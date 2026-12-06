// Capturas comparables de las cocheras de tranvía (#570): el edificio n.º 40 «Tranvías Bolívar» de 1889 y las
// oficinas y la cochera de los Tranvías Eléctricos de Caracas de 1911, en la avenida Este.
// node tests/e2e/capturas-cocheras-tranvia.mjs [url] [carpeta] [prefijo]   (COCHERAS_GPU=1 usa la GPU de la máquina)
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/cocheras-tranvia-570'
const prefijo = process.argv[4] ?? 'despues'
const años = [[3, '1889'], [4, '1911'], [5, '1936']]
// mundo = metros desde la Plaza Bolívar (src/coords.js): x = (px − 8968,2) · 0,5, z = (py − 6839) · 0,5
const lugares = [
  ['avenida-este', { x: 1566, z: 225, dist: 300, yaw: 0.35, pitch: 0.95 }],
  ['cerca', { x: 1568, z: 205, dist: 150, yaw: -0.4, pitch: 0.75 }],
]
const gpu = process.env.COCHERAS_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const browser = await chromium.launch({ args: gpu })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
page.on('pageerror', e => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await page.goto(`${url}?capture&sinintro&sinsw`)
await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 240000 })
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
