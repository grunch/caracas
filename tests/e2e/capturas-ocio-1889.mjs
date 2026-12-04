// Capturas comparables del Hipódromo (#365) y del Circo de Puente Nuevo (#366) de 1889 (no es un test):
//   node tests/e2e/capturas-ocio-1889.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, con «Nombres» prendido y la misma cámara en las seis épocas, sobre cada huella.
// OCIO_EPOCA=1889 saca solo esa época; OCIO_LUGAR=circo, solo ese lugar; OCIO_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/ocio-365'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo, desde la Plaza Bolívar: el centro de cada huella (src/hitos/datos/ocio-1889.js)
const LUGARES = {
  hipodromo: { x: 1906, z: -222, dist: 520, yaw: 0.6, pitch: 0.8 },
  circo: { x: -568, z: 698, dist: 200, yaw: 0.2, pitch: 0.75 },
  calvario: { x: -805, z: 85, dist: 480, yaw: 0.3, pitch: 0.85 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloLugar] = [lista(process.env.OCIO_EPOCA), lista(process.env.OCIO_LUGAR)]
const args = process.env.OCIO_GPU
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
