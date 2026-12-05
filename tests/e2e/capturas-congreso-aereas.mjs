import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
const url = process.argv[2] || 'http://localhost:5297/'
const destino = process.argv[3] || 'docs/evidencias/congreso-aereas/despues'
await mkdir(destino, { recursive: true })
const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 900 } }), errores = []
  pagina.on('pageerror', e => errores.push(e.message))
  await pagina.goto(`${url}?capture&sinintro&sinsw`)
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.lineaDeTiempo && window.lab.relieve, null, { timeout: 300000 })
  await pagina.evaluate(() => { const l = window.lab; l.levantar(true); l.alternarColor(true); l.alternarMarcas(false); l.ciudad.U.uOla.value = 1e5 })
  for (const [i, anio] of [1772, 1843, 1889, 1911, 1936, 1946].entries()) {
    await pagina.evaluate(e => window.lab.lineaDeTiempo.elegir(e), i + 1)
    await pagina.waitForFunction(e => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, i + 1, { timeout: 180000 })
    for (const lado of [-1, 0, 1]) {
      await pagina.evaluate(lado => {
        const l = window.lab, p = l.coords.aMundo(8686.2, 7020.6)
        l.cam.jump({ ...p, dist: 230, yaw: lado * Math.PI / 2, pitch: lado === 0 ? 1.50 : 0.85 }); l.pedirCuadro(4)
      }, lado)
      await pagina.waitForTimeout(1200)
      if ((anio === 1772 && lado === -1) || anio === 1936) await pagina.screenshot({ path: `${destino}/${anio}-${lado < 0 ? 'oeste' : lado > 0 ? 'este' : 'planta'}.png`, timeout: 180000 })
    }
  }
  await pagina.evaluate(() => { window.lab.alternarColor(false); window.lab.pedirCuadro(4) })
  await pagina.waitForTimeout(1500)
  await pagina.screenshot({ path: `${destino}/1946-tinta.png`, timeout: 180000 })
  await writeFile(`${destino}/resultado.json`, JSON.stringify({ errores, url, epocas: [1772, 1843, 1889, 1911, 1936, 1946], laterales: ['oeste', 'este'], tinta: 1946 }, null, 2))
  if (errores.length) throw new Error(errores.join('\n'))
  console.log('Seis épocas, ambos laterales y tinta capturados sin errores de página')
} finally { await navegador.close() }
