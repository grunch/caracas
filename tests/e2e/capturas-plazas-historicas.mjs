// Capturas comparables de las plazas del Panteón, La Pastora y La Candelaria (#386, #387, #388) y de Capuchinos,
// Washington y Falcón (#389, #390, #391), Aclamación, Guzmán Blanco, Macuro y España (#392–#394; no es un test):
//   node tests/e2e/capturas-plazas-historicas.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, con «Nombres» prendido y la misma cámara en las seis épocas, sobre cada plaza.
// PLAZAS_EPOCA=1911 saca solo esa época; PLAZAS_LUGAR=panteon, solo esa plaza; PLAZAS_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/plazas-historicas-386'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo, desde la Plaza Bolívar: el centro de cada cuadro (src/hitos/datos/plazas-historicas.js)
const LUGARES = {
  panteon: { x: 236, z: -712, dist: 260, yaw: 0.2, pitch: 0.75 },
  pastora: { x: -429, z: -938, dist: 200, yaw: 0.2, pitch: 0.75 },
  candelaria: { x: 1064, z: 92, dist: 240, yaw: -0.5, pitch: 0.75 },
  // #389–#391 (src/hitos/datos/plazas-centro.js): PLAZAS_LUGAR=capuchinos,washington,falcon
  capuchinos: { x: -1028, z: 716, dist: 200, yaw: 0.2, pitch: 0.75 },
  washington: { x: -80, z: 521, dist: 200, yaw: 0.2, pitch: 0.75 },
  falcon: { x: 99, z: -466, dist: 200, yaw: 0.2, pitch: 0.75 },
  // #392–#394 (src/hitos/datos/plazas-estatuas.js): PLAZAS_LUGAR=aclamacion,guzman,lopez (Macuro y España)
  aclamacion: { x: 620, z: 485, dist: 180, yaw: 0.2, pitch: 0.75 },
  guzman: { x: -165, z: 165, dist: 240, yaw: 0.2, pitch: 0.75 },
  lopez: { x: 595, z: -40, dist: 220, yaw: 0.2, pitch: 0.75 },
  espana: { x: 571, z: -71, dist: 160, yaw: 0.2, pitch: 1.3 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloLugar] = [lista(process.env.PLAZAS_EPOCA), lista(process.env.PLAZAS_LUGAR)]
const args = process.env.PLAZAS_GPU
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
  await pagina.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas(true)
  })
  await pagina.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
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
