// Capturas comparables de las líneas de tranvía de 1911 (#274): el centro en 1889, 1911 y 1936, y en 1911 Caño
// Amarillo, El Paraíso con El Portachuelo y la Avenida Este de cerca.
// node tests/e2e/capturas-tranvias.mjs [url] [carpeta] [prefijo]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/tranvias-274'
const prefijo = process.argv[4] ?? 'despues'
// TR_GPU=1 usa la GPU de la máquina (rápido); sin él, SwiftShader, como el CI
const gpu = process.env.TR_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
// [nombre, época (índice), cámara]: x y z en metros desde la Plaza Bolívar
const VISTAS = [
  ['centro-1889', 3, { x: 150, z: 0, dist: 520, yaw: 0, pitch: 1.15 }],
  ['centro-1911', 4, { x: 150, z: 0, dist: 520, yaw: 0, pitch: 1.15 }],
  ['centro-1936', 5, { x: 150, z: 0, dist: 520, yaw: 0, pitch: 1.15 }],
  ['cano-amarillo-1911', 4, { x: -800, z: -110, dist: 420, yaw: 0, pitch: 1.15 }],
  ['paraiso-1911', 4, { x: 60, z: 1560, dist: 760, yaw: 0, pitch: 1.15 }],
  ['avenida-este-1911', 4, { x: 330, z: 60, dist: 140, yaw: 0.6, pitch: 0.55 }],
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
