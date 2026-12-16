// Capturas comparables de los caminos de salida de 1889 y de los de Catia y Sabana Grande de 1843 (#270) (no es un test):
//   node tests/e2e/capturas-caminos-1889.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, en color y con «Nombres» prendido, con la misma cámara en las seis épocas sobre cada camino.
// CAMINOS_EPOCA=1889 saca solo esa época; CAMINOS_LUGAR=petare, solo ese lugar; CAMINOS_GPU=1 usa la GPU del equipo;
// CAMINOS_TINTA=1 las saca en tinta en vez de en color.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/caminos-1889'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo, desde la Plaza Bolívar (src/coords.js): un punto del eje de cada camino
// (src/hitos/datos/caminos-1889.js), el de La Guaira entre (7720, 3700) y su final y el de Petare en (14350, 8034)
const LUGARES = {
  'la-guaira': { x: -600, z: -1470, dist: 520, yaw: 0.35, pitch: 0.8 },
  petare: { x: 2691, z: 598, dist: 260, yaw: 0.2, pitch: 0.8 },
  // el medio del camino de Catia de 1843 (src/hitos/datos/caminos-1843.js), entre (6589, 5100) y (7380, 5862)
  'catia-1843': { x: -992, z: -679, dist: 650, yaw: 0.35, pitch: 0.8 },
  // el medio del camino de Sabana Grande de 1843, en (12192,6, 7377), entre (11612, 7251) y (12732,8, 7546,3)
  'sabana-grande-1843': { x: 1612, z: 269, dist: 650, yaw: 0.35, pitch: 0.8 },
  // el camino de La Vega de 1843 entre las manzanas f y k del plano de Jesurún, hacia (6250, 8500) (docs/caminos-1843.md)
  'la-vega-1843': { x: -1359, z: 830, dist: 420, yaw: 0, pitch: 1.1 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloLugar] = [lista(process.env.CAMINOS_EPOCA), lista(process.env.CAMINOS_LUGAR)]
const color = !process.env.CAMINOS_TINTA
const args = process.env.CAMINOS_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const navegador = await chromium.launch({ args })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await pagina.goto(destino.href, { waitUntil: 'commit', timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 300000 })
  await pagina.evaluate((enColor) => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(enColor)
    window.lab.alternarMarcas(true)
  }, color)
  await pagina.waitForFunction((enColor) => window.lab.ciudad.U.uColor.value === (enColor ? 1 : 0), color, { timeout: 60000 })
  await pagina.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 900000 })
    for (const [nombre, vista] of Object.entries(LUGARES).filter(([nombre]) => !soloLugar || soloLugar.includes(nombre))) {
      await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await pagina.waitForTimeout(4500)
      await pagina.screenshot({ path: `${carpeta}/${nombre}-${prefijo}-${año}.png`, timeout: 400000 })
      console.log(`captura ${nombre} ${prefijo} ${año}`)
    }
  }
} finally {
  await navegador.close()
}
