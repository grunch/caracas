// Capturas comparables del Hotel Majestic y su manzana en las seis épocas (#103; solo existe en 1936 y 1946):
// node tests/e2e/capturas-majestic-103.mjs [url] [carpeta]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/majestic-103'
const años = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
const solo = process.env.HM_CAPTURA
// HM_GPU=1 usa la GPU de la máquina (rápido); sin él, SwiftShader, como el CI
const gpu = process.env.HM_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const browser = await chromium.launch({ args: gpu })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', e => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await page.goto(`${url}?capture&sinintro&sinsw`)
await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo, null, { timeout: 180000 })
await page.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
  window.lab.alternarColor(true)
  // El centro del lote del Majestic: píxel (8388, 7557) → mundo (-290, 359)
  window.lab.cam.jump({ x: -290, z: 359, dist: 420, yaw: 0.1, pitch: 1.12 })
})
await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
await page.waitForTimeout(5000)
for (const [epoca, año] of años.filter(([, año]) => !solo || solo === año)) {
  await page.evaluate(e => window.lab.lineaDeTiempo.elegir(e), epoca)
  await page.waitForFunction(e => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 60000 })
  await page.evaluate(() => window.lab.pedirCuadro(4))
  await page.waitForTimeout(1800)
  await page.screenshot({ path: `${carpeta}/${año}.png`, timeout: 150000 })
  console.log(`captura ${año}`)
}
if (!solo || solo === 'perspectiva') {
  // Vista baja desde el lado del teatro, hacia la fachada de la plaza y la torre de la esquina.
  await page.evaluate(() => {
    window.lab.lineaDeTiempo.elegir(5)
    window.lab.cam.jump({ x: -290, z: 359, dist: 260, yaw: 0.65, pitch: 0.55 })
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 5 && window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 60000 })
  await page.evaluate(() => window.lab.pedirCuadro(4))
  await page.waitForTimeout(1800)
  await page.screenshot({ path: `${carpeta}/perspectiva-1936.png`, timeout: 150000 })
  console.log('captura perspectiva 1936')
}
await browser.close()
