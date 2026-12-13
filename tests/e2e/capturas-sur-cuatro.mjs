// node tests/e2e/capturas-sur-cuatro.mjs [url] [carpeta] [prefijo]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/continental-660'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[5, '1936'], [6, '1946']]
const VISTAS = {
  frente: { x: -230, z: 91, dist: 85, yaw: 1.33, pitch: .46 },
  costado: { x: -230, z: 91, dist: 155, yaw: 1.6, pitch: .6 },
  arriba: { x: -230, z: 77, dist: 155, yaw: 0, pitch: 1.38 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const soloEpoca = lista(process.env.SUR4_EPOCA)
const args = process.env.SUR4_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const browser = await chromium.launch({ args })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 680 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  destino.searchParams.set('sombras', '0')
  await page.goto(destino.href)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 900000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas?.(true)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS)) {
      await page.evaluate(ver => {
        window.lab.alternarMarcas(ver)
        for (const panel of document.querySelectorAll('#buscar, #epocas')) panel.style.visibility = ver ? '' : 'hidden'
      }, nombre !== 'frente')
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      await page.screenshot({ path: `${carpeta}/${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura Sur 4 ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
