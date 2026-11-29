// Capturas comparables del Cementerio General del Sur (#250):
//   node tests/e2e/capturas-cementerio-sur.mjs [url] [carpeta] [prefijo]
// Misma cámara en `main` y en la rama: la fase de 1946 suma los campos del norte y del noreste del recinto de
// 1936, así que se saca 1946 desde arriba, 1946 en la punta norte y 1936 desde arriba (la regresión: esa época
// no cambia). Las cámaras se dan en píxeles del mosaico y se pasan a metros con coords.aMundo del propio sitio.
// SUR_GPU=1 usa la GPU del equipo; SUR_VISTA=1946-arriba saca solo esa.
import { chromium } from '@playwright/test'
import { mkdir, unlink } from 'node:fs/promises'
import sharp from 'sharp'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/cementerios-250'
const prefijo = process.argv[4] ?? 'despues'
// epoca: 5 = 1936, 6 = 1946 (src/epocas.js). px: el centro de la vista en píxeles del mosaico de 1936.
const VISTAS = {
  '1946-arriba': { epoca: 6, año: '1946', px: [7100, 12250], dist: 1400, yaw: 0, pitch: 1.2 },
  '1946-norte': { epoca: 6, año: '1946', px: [7400, 12000], dist: 700, yaw: 0, pitch: 0.85 },
  '1936-arriba': { epoca: 5, año: '1936', px: [7100, 12250], dist: 1400, yaw: 0, pitch: 1.2 },
}
const soloVista = process.env.SUR_VISTA?.split(',').map((v) => v.trim()).filter(Boolean)
const args = process.env.SUR_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const browser = await chromium.launch({ args })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await page.goto(destino.href)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 900000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  let epocaPuesta = null
  for (const [nombre, vista] of Object.entries(VISTAS)) {
    if (soloVista && !soloVista.includes(nombre)) continue
    if (epocaPuesta !== vista.epoca) {
      await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), vista.epoca)
      await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, vista.epoca, { timeout: 600000 })
      await page.waitForTimeout(6000)
      epocaPuesta = vista.epoca
    }
    await page.evaluate(({ px, dist, yaw, pitch }) => {
      const { x, z } = window.lab.coords.aMundo(px[0], px[1])
      window.lab.cam.jump({ x, z, dist, yaw, pitch })
      window.lab.pedirCuadro(6)
    }, vista)
    await page.waitForTimeout(5000)
    const png = `${carpeta}/sur-1946-fase-${prefijo}-${nombre}.png`
    const webp = `${carpeta}/sur-1946-fase-${prefijo}-${nombre}.webp`
    await page.screenshot({ path: png, timeout: 400000 })
    await sharp(png).webp({ quality: 82 }).toFile(webp)
    await unlink(png)
    console.log(`captura cementerio-sur ${prefijo} ${nombre}`)
  }
} finally {
  await browser.close()
}
