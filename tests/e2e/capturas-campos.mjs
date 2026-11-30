// node tests/e2e/capturas-campos.mjs URL CARPETA: mismas cámaras y épocas, modo liviano.
import { chromium } from '@playwright/test'
const [url, carpeta] = process.argv.slice(2)
if (!url || !carpeta) throw new Error('uso: capturas-campos.mjs URL CARPETA')
const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  pagina.on('pageerror', e => { throw e })
  await pagina.goto(`${url}?capture&sinintro&liviano&sinsw`)
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.lineaDeTiempo, null, { timeout: 120000 })
  for (const epoca of [1, 2, 3, 4, 5, 6]) {
    await pagina.evaluate(e => {
      const l = window.lab
      l.lineaDeTiempo.elegir(e)
      l.levantar(true)
      l.alternarColor(true)
      l.ciudad.U.uOla.value = 50000
      l.cam.jump({ x: 0, z: 0, dist: 1500, yaw: 0, pitch: 0.8 })
      l.pedirCuadro(4)
    }, epoca)
    await pagina.waitForFunction(e => window.lab.ciudad.U.uEpocaA.value === e, epoca, { timeout: 60000 })
    // Dejar que el último cuadro termine la transición y avise al secuenciador.
    await pagina.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 8999; window.lab.pedirCuadro(4) })
    await pagina.waitForFunction(() => window.lab.ciudad.U.uOlaEpoca.value >= 9000)
    await pagina.waitForFunction(e => {
      const U = window.lab.ciudad.U
      return U.uColor.value === 1 && (e < 4 ? U.uManzanasOn.value === 1 : U.uManzanasModernas.value?.image?.width > 1)
    }, epoca, { timeout: 60000 })
    await pagina.waitForTimeout(2500)
    await pagina.screenshot({ path: `${carpeta}/liviano-${epoca}.png` })
  }
} finally { await navegador.close() }
