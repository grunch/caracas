// Capturas comparables de El Calvario (#251): la capilla de Lourdes y el Arco de la Federación:
//   node tests/e2e/capturas-calvario.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas: el conjunto desde arriba, y la capilla y el arco de costado.
// CALVARIO_EPOCA=1911 saca solo esa época; CALVARIO_VISTA=arco, solo esa vista; CALVARIO_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/calvario-251'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo (docs/calvario-georreferencia.json): la capilla en (-798, 41) y el arco en (-700, -2).
// La cámara apunta al suelo; en la ladera el objetivo va corrido para que el edificio quede en cuadro.
const VISTAS = {
  arriba: { x: -750, z: 20, dist: 260, yaw: 0, pitch: 1.1 },
  capilla: { x: -801, z: 15, dist: 120, yaw: 0.4, pitch: 0.8 },
  arco: { x: -700, z: -60, dist: 130, yaw: 0, pitch: 0.3 }, // desde el sur, como la foto de hacia 1903
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.CALVARIO_EPOCA), lista(process.env.CALVARIO_VISTA)]
const args = process.env.CALVARIO_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const browser = await chromium.launch({ args })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url) // conserva lo que traiga la URL (?planos…)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await page.goto(destino.href)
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
      await page.screenshot({ path: `${carpeta}/calvario-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura calvario ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
