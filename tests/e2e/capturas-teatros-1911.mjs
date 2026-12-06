// Capturas comparables del Teatro Calcaño, el Circo Teatro Olimpia y el Salón Apolo de 1911 (#571; no es un test):
//   node tests/e2e/capturas-teatros-1911.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, con «Nombres» prendido y la misma cámara en las seis épocas, sobre cada lugar.
// TEATROS_EPOCA=1911 saca solo esa época; TEATROS_LUGAR=olimpia, solo ese lugar; TEATROS_GPU=1 usa la GPU del equipo.
// Un rótulo de la vista anterior puede quedar en pantalla en la siguiente: para una captura limpia, saca un lugar por corrida
// (TEATROS_LUGAR); así se sacaron calcano-despues-1911 y las dos de olimpia de 1936.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/teatros-1911'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo, desde la Plaza Bolívar: el punto de cada marca (src/teatros-1911-datos.js) y el centro del Olimpia (src/hitos/datos/teatros-1911.js)
const LUGARES = {
  olimpia: { x: -287, z: 650, dist: 170, yaw: 0.2, pitch: 0.8 },
  calcano: { x: 48, z: 348, dist: 160, yaw: 0.2, pitch: 0.75 },
  apolo: { x: -257, z: 355, dist: 160, yaw: 0.2, pitch: 0.75 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloLugar] = [lista(process.env.TEATROS_EPOCA), lista(process.env.TEATROS_LUGAR)]
const args = process.env.TEATROS_GPU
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
