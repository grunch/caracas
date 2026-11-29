// Capturas de la Universidad (#254) con el extremo oeste en el encuadre: la torre hexagonal del observatorio,
// que las vistas de `capturas-convento-254.mjs` dejan fuera (de frente) o tapada por el panel (desde arriba).
//   node tests/e2e/capturas-universidad-254.mjs [url] [carpeta] [prefijo]
// UNIVERSIDAD_EPOCA=1936, solo esa época; UNIVERSIDAD_VISTA=torre, solo esa vista;
// UNIVERSIDAD_MODO=tinta, sin color; UNIVERSIDAD_GPU=1, con la tarjeta de video.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/universidad-254'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[3, '1889'], [5, '1936']]
// la torre del observatorio en metros del mundo: a = −52,5, b = 5 del marco del hito
// (docs/universidad-georreferencia.json), o sea el extremo oeste del frente
const TORRE = { x: -214.2, z: 172.7 }
const VISTAS = {
  // desde el noroeste y bajo, para que la torre se recorte contra el cielo y se vea su planta hexagonal
  torre: { ...TORRE, dist: 110, yaw: Math.PI + 0.9, pitch: 0.30 },
  // desde arriba y al oeste del panel de las épocas, que tapa el extremo oeste en la vista «arriba»
  'torre-arriba': { ...TORRE, dist: 170, yaw: Math.PI - 0.5, pitch: 0.85 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.UNIVERSIDAD_EPOCA), lista(process.env.UNIVERSIDAD_VISTA)]
const enTinta = process.env.UNIVERSIDAD_MODO === 'tinta'
const GPU = process.env.UNIVERSIDAD_GPU === '1'

const browser = await chromium.launch({ args: GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await page.goto(`${url}?capture&sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
  await page.evaluate((tinta) => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(!tinta)
    window.lab.alternarMarcas?.(false)
  }, enTinta)
  await page.waitForFunction((tinta) => window.lab.ciudad.U.uColor.value === (tinta ? 0 : 1), enTinta, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS).filter(([nombre]) => !soloVista || soloVista.includes(nombre))) {
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      await page.screenshot({ path: `${carpeta}/universidad-${prefijo}-${año}-${nombre}${enTinta ? '-tinta' : ''}.png`, timeout: 400000 })
      console.log(`captura ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
