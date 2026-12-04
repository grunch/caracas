// Capturas comparables de los parques Carabobo y Los Caobos (#265) y de las plazas de La India en El Paraíso (#266):
//   node tests/e2e/capturas-parques.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas: cada parque desde arriba y de costado.
// PARQUES_EPOCA=1936 saca solo esa época; PARQUES_VISTA=arriba, solo esa vista; PARQUES_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/parques-265'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo (docs/parques-georreferencia.json): Parque Carabobo en (1058, 496); Los Caobos, en (2166, 756).
const VISTAS = {
  'carabobo-arriba': { x: 1058, z: 496, dist: 260, yaw: 0, pitch: 1.2 },
  'carabobo-costado': { x: 1058, z: 480, dist: 260, yaw: 0.4, pitch: 0.5 },
  'caobos-arriba': { x: 2166, z: 756, dist: 900, yaw: 0, pitch: 1.1 },
  'caobos-costado': { x: 2166, z: 720, dist: 700, yaw: 0.3, pitch: 0.45 },
  // La India, en el pedestal de 1936 (-1792, 1866)
  'india-arriba': { x: -1792, z: 1866, dist: 260, yaw: 0, pitch: 1.2 },
  'india-costado': { x: -1792, z: 1850, dist: 200, yaw: 0.4, pitch: 0.5 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.PARQUES_EPOCA), lista(process.env.PARQUES_VISTA)]
const args = process.env.PARQUES_GPU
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
      await page.screenshot({ path: `${carpeta}/parques-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura parques ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
