// Capturas comparables de El Cuño frente a Caja de Agua (#604):
//   node tests/e2e/capturas-el-cuno-604.mjs [url] [carpeta] [prefijo]
// Misma cámara en 1889, 1911 y 1936: desde arriba y de costado desde el sureste, en color y sin marcas.
// CAPTURAS_GPU=1, con la tarjeta de video en vez del render por software. Las del repo se pasaron a webp
// (calidad 82) para que pesen menos.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/el-cuno-604'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[3, '1889'], [4, '1911'], [5, '1936']]
// el centro del bloque n.º 37 de 1911 en metros del mundo (src/hitos/datos/el-cuno.js, ORIGEN_1911)
const CENTRO = { x: -19, z: -683 }
const VISTAS = {
  arriba: { ...CENTRO, dist: 220, yaw: 0, pitch: 1.2 },
  costado: { ...CENTRO, dist: 150, yaw: 0.7, pitch: 0.45 },
}
const GPU = process.env.CAPTURAS_GPU === '1'

const browser = await chromium.launch({ args: GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await page.goto(`${url}?capture&sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas?.(false)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  // la textura del suelo de las manzanas (src/suelo-manzanas.js): sin ella, la captura sale con el suelo de reserva
  await page.waitForFunction(() => window.lab.ciudad.U.uManzanasOn?.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS)) {
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      await page.screenshot({ path: `${carpeta}/el-cuno-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
