// Capturas comparables de los patios ferroviarios de Caño Amarillo, el Ferrocarril Central y Palo Grande, y de las vías
// de 1889, 1911 y 1936 fuera de ellos (#273):
//   node tests/e2e/capturas-ferrocarriles.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas: cada patio desde arriba, y el de Caño Amarillo también de costado.
// FERRO_EPOCA=1936 saca solo esa época; FERRO_VISTA=ca-arriba, solo esa vista; FERRO_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/ferrocarriles-273'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo (px del mosaico menos la plaza, por 0,5 m): Caño Amarillo en (7000, 6300) = (-984, -270); el
// Ferrocarril Central en (13500, 7690) = (2266, 425); Palo Grande en (4800, 8700) = (-2084, 930).
const VISTAS = {
  'ca-arriba': { x: -984, z: -270, dist: 420, yaw: 0, pitch: 1.2 },
  'ca-costado': { x: -984, z: -270, dist: 320, yaw: 0.5, pitch: 0.5 },
  'fc-arriba': { x: 2266, z: 425, dist: 380, yaw: 0, pitch: 1.2 },
  'pg-arriba': { x: -2084, z: 930, dist: 450, yaw: 0, pitch: 1.2 },
  // Fuera de los patios, las vías de 1936: Catia en (4000, 5580); la subida de Palo Grande a El Calvario en (6200, 8100);
  // Sabana Grande en (16400, 8560).
  'catia-arriba': { x: -2484, z: -630, dist: 700, yaw: 0, pitch: 1.2 },
  'calvario-arriba': { x: -1384, z: 630, dist: 700, yaw: 0, pitch: 1.2 },
  'sg-arriba': { x: 3716, z: 860, dist: 600, yaw: 0, pitch: 1.2 },
  // Los signos de puente de la vía de El Calvario en 1936: sobre el callejón «G» en (6436, 8163) y en la calle Sucre en
  // (5775, 8623).
  'callejon-g-arriba': { x: -1266, z: 662, dist: 70, yaw: 0, pitch: 1.2 },
  'sucre-arriba': { x: -1597, z: 892, dist: 45, yaw: 0, pitch: 1.2 },
  // Los de la vía de Catia en 1936: la curva de Blandín, con sus tres signos, hacia (3150, 1650), y el de la quebrada al
  // sureste de Agua Salud en (5255, 5204).
  'blandin-arriba': { x: -2909, z: -2595, dist: 140, yaw: 0, pitch: 1.2 },
  'agua-salud-puente-arriba': { x: -1857, z: -818, dist: 45, yaw: 0, pitch: 1.2 },
  // Las vías de 1889 fuera de los patios: La Guaira junto al río Caroata en (6700, 5820); el túnel de El Calvario en
  // (7010, 7120); El Guarataro en (6500, 7900); el Central al este en (14130, 7710); El Valle en (9050, 9850).
  'lg-norte-arriba': { x: -1134, z: -510, dist: 350, yaw: 0, pitch: 1.2 },
  'tunel-arriba': { x: -979, z: 141, dist: 320, yaw: 0, pitch: 1.2 },
  'guarataro-arriba': { x: -1234, z: 531, dist: 600, yaw: 0, pitch: 1.2 },
  'central-este-arriba': { x: 2581, z: 436, dist: 300, yaw: 0, pitch: 1.2 },
  'el-valle-arriba': { x: 41, z: 1506, dist: 400, yaw: 0, pitch: 1.2 },
  // Las vías de 1911 fuera de los patios (además de tunel, calvario y central-este): La Guaira bajo Agua Salud en
  // (5300, 5300) y bajo Porvenir en (6500, 5650); el Gran Ferrocarril al suroeste de Palo Grande en (3650, 9280).
  'agua-salud-arriba': { x: -1834, z: -770, dist: 600, yaw: 0, pitch: 1.2 },
  'porvenir-arriba': { x: -1234, z: -595, dist: 400, yaw: 0, pitch: 1.2 },
  'gfv-oeste-arriba': { x: -2659, z: 1220, dist: 600, yaw: 0, pitch: 1.2 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.FERRO_EPOCA), lista(process.env.FERRO_VISTA)]
const args = process.env.FERRO_GPU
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
      await page.screenshot({ path: `${carpeta}/ferro-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura ferrocarriles ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
