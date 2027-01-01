// Capturas comparables de los postes y la catenaria del tranvía (#274): los cuatro lugares de las postales en cada época.
// node tests/e2e/capturas-tendido-tranvia.mjs [url] [carpeta] [prefijo] [lugar…]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const [url = 'http://localhost:5199/', carpeta = 'docs/capturas/tendido-tranvia-274', prefijo = 'despues', ...solo] = process.argv.slice(2)
// TR_GPU=1 usa la GPU de la máquina (rápido); sin él, SwiftShader, como el CI
const gpu = process.env.TR_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
// x y z en metros desde la Plaza Bolívar
const LUGARES = {
  'plaza-bolivar': { x: -12, z: 46, dist: 60, yaw: 3.5, pitch: 0.3 },
  'estacion-caracas': { x: -880, z: -92, dist: 80, yaw: 0.5, pitch: 0.45 },
  'puente-hierro': { x: 235, z: 1301, dist: 85, yaw: 0.9, pitch: 0.35 },
  'las-flores': { x: 215, z: 1560, dist: 75, yaw: 0.5, pitch: 0.45 },
}
const ÉPOCAS = { 1772: 1, 1843: 2, 1889: 3, 1911: 4, 1936: 5, 1946: 6 }
const navegador = await chromium.launch({ args: gpu })
const page = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
page.on('pageerror', (e) => { console.error('pageerror:', e.message); process.exitCode = 1 })
await mkdir(carpeta, { recursive: true })
await page.goto(`${url}?capture&sinintro&sinsw`)
await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo, null, { timeout: 180000 })
await page.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
  window.lab.alternarColor(true)
})
await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
for (const [año, epoca] of Object.entries(ÉPOCAS)) {
  for (const [lugar, camara] of Object.entries(LUGARES).filter(([l]) => !solo.length || solo.includes(l))) {
    await page.evaluate(([e, c]) => { window.lab.lineaDeTiempo.elegir(e); window.lab.cam.jump(c) }, [epoca, camara])
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 60000 })
    await page.waitForTimeout(2500)
    await page.evaluate(() => window.lab.pedirCuadro(4))
    await page.waitForTimeout(700)
    await page.screenshot({ path: `${carpeta}/${prefijo}-${lugar}-${año}.png`, timeout: 150000 })
  }
}
await navegador.close()
