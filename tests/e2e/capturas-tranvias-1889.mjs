// Capturas comparables de las líneas de tranvía de caballos de 1889 (#274): la red entera, el centro, las dos
// estaciones, La Pastora y el Puente de Hierro en 1889, una calle de cerca y el centro en 1911 (regresión).
// node tests/e2e/capturas-tranvias-1889.mjs [url] [carpeta] [prefijo]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/tranvias-1889-274'
const prefijo = process.argv[4] ?? 'despues'
// TR_GPU=1 usa la GPU de la máquina (rápido); sin él, SwiftShader, como el CI
const gpu = process.env.TR_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
// [nombre, época (índice), cámara]: x y z en metros desde la Plaza Bolívar
const VISTAS = [
  ['red-1889', 3, { x: 900, z: 500, dist: 2600, yaw: 0, pitch: 1.2 }],
  ['centro-1889', 3, { x: 150, z: 0, dist: 520, yaw: 0, pitch: 1.15 }],
  ['estacion-la-guaira-1889', 3, { x: -960, z: -110, dist: 450, yaw: 0, pitch: 1.15 }],
  ['estacion-central-1889', 3, { x: 1900, z: 280, dist: 650, yaw: 0, pitch: 1.15 }],
  ['la-pastora-1889', 3, { x: -150, z: -480, dist: 820, yaw: 0, pitch: 1.15 }],
  ['puente-de-hierro-1889', 3, { x: 200, z: 1150, dist: 560, yaw: 0, pitch: 1.15 }],
  ['avenida-norte-1889', 3, { x: 50, z: -40, dist: 140, yaw: 0.6, pitch: 0.55 }],
  ['centro-1911', 4, { x: 150, z: 0, dist: 520, yaw: 0, pitch: 1.15 }],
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
