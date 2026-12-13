// Comparar el palco del Nuevo Circo (#625) a igual escala. URL, carpeta y prefijo opcionales.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'tmp/palco'
const prefijo = process.argv[4] ?? 'despues'
// TR_GPU=1 usa la GPU de la máquina (rápido); sin él, SwiftShader, como el CI
const gpu = process.env.TR_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
// [nombre, época (índice), cámara]: x y z en metros desde la Plaza Bolívar
const interior = { x: 685.1, z: 714.1, dist: 59, yaw: -2.548, pitch: 0.57 }
const VISTAS = [[1936, 5, interior], [1946, 6, interior], ['1936-vuelta', 5, interior], [1911, 4, interior]]
const browser = await chromium.launch({ args: gpu })
const page = await browser.newPage({ viewport: { width: 960, height: 680 } })
page.on('pageerror', (e) => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
const destino = new URL(url) // conserva lo que traiga la URL (?arreglos, #vista…)
for (const bandera of ['capture', 'sinintro', 'sinsw', 'liviano']) destino.searchParams.set(bandera, '')
await page.goto(destino.href)
await page.addStyleTag({ content: "body > :not(canvas):not(:has(canvas)) { visibility: hidden !important }" })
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
