// Capturas comparables del la Gobernación y Fomento (#260):
//   node tests/e2e/capturas-civiles-1935.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas: la Gobernación desde arriba y desde el suroeste (el frente de la plaza), y
// Fomento desde arriba y desde el noroeste (el frente norte y la esquina curva). CIVILES_EPOCA=1936 saca solo esa
// época; CIVILES_VISTA=fomento-costado, solo esa vista; CIVILES_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/civiles-260'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// Los centros de las dos plantas, en metros del mundo: (8926, 6697) y (8743, 6452) en píxeles del plano.
const GOBERNACION = { x: -21, z: -71 }
const FOMENTO = { x: -113, z: -194 }
const VISTAS = {
  'gobernacion-arriba': { ...GOBERNACION, dist: 150, yaw: 0, pitch: 1.1 },
  'gobernacion-costado': { ...GOBERNACION, dist: 105, yaw: -0.6, pitch: 0.62 },
  'fomento-arriba': { ...FOMENTO, dist: 170, yaw: 0, pitch: 1.1 },
  'fomento-costado': { ...FOMENTO, dist: 110, yaw: Math.PI + 0.7, pitch: 0.45 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.CIVILES_EPOCA), lista(process.env.CIVILES_VISTA)]
const args = process.env.CIVILES_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const browser = await chromium.launch({ args })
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
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS).filter(([nombre]) => !soloVista || soloVista.includes(nombre))) {
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      await page.screenshot({ path: `${carpeta}/civiles-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura civiles ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
