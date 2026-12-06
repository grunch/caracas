// Capturas comparables del tranvía de La Pastora (#274): el recorrido entero, el zigzag de Jesuitas a Caja de Agua y
// la Plaza La Pastora en 1936 y 1946, y el recorrido en 1911 y 1889 (regresión: esas épocas no cambian).
// node tests/e2e/capturas-tranvia-la-pastora.mjs [url] [carpeta] [prefijo]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/tranvias-274'
const prefijo = process.argv[4] ?? 'despues'
// TR_GPU=1 usa la GPU de la máquina (rápido); sin él, SwiftShader, como el CI
const gpu = process.env.TR_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
// [nombre, época (índice), cámara]: x y z en metros desde la Plaza Bolívar
const RECORRIDO = { x: -300, z: -650, dist: 2400, yaw: 0, pitch: 1.35 }
const ZIGZAG = { x: -150, z: -600, dist: 800, yaw: 0, pitch: 1.2 }
const PLAZA = { x: -420, z: -880, dist: 330, yaw: 0, pitch: 1.0 }
const VISTAS = [
  ['recorrido-1936', 5, RECORRIDO], ['zigzag-1936', 5, ZIGZAG], ['plaza-la-pastora-1936', 5, PLAZA],
  ['recorrido-1946', 6, RECORRIDO], ['zigzag-1946', 6, ZIGZAG], ['plaza-la-pastora-1946', 6, PLAZA],
  ['recorrido-1911', 4, RECORRIDO], ['recorrido-1889', 3, RECORRIDO],
]
const browser = await chromium.launch({ args: gpu })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => console.error('pageerror:', e.message))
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
await page.waitForTimeout(4000)
for (const [nombre, epoca, camara] of VISTAS) {
  await page.evaluate(([e, c]) => { window.lab.lineaDeTiempo.elegir(e); window.lab.cam.jump(c) }, [epoca, camara])
  await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 60000 })
  await page.waitForTimeout(2500)
  await page.evaluate(() => window.lab.pedirCuadro(4))
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${carpeta}/${prefijo}-${nombre}.png`, timeout: 150000 })
  console.log(`captura ${prefijo}-${nombre}`)
}
await browser.close()
