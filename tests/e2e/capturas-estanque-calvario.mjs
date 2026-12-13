// Capturas comparables del estanque del acueducto en El Calvario (#596) (no es un test):
//   node tests/e2e/capturas-estanque-calvario.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, en color y sin etiquetas sobre la obra, con la misma cámara en las seis épocas sobre el estanque.
// CAMINOS_EPOCA=1889 saca solo esa época; CAMINOS_GPU=1 usa la GPU del equipo; CAMINOS_TINTA=1 las saca en tinta.
// CAMINOS_TINTA=ambos guarda los dos modos y distingue los archivos por su sufijo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/abastecimiento-agua'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo, desde la Plaza Bolívar (src/coords.js): el centro aproximado de la V en los planos del siglo XX.
const LUGARES = {
  estanque: { x: -1125, z: 232, dist: 295, yaw: 0.2, pitch: 0.95 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloLugar] = [lista(process.env.CAMINOS_EPOCA), lista(process.env.CAMINOS_LUGAR)]
const modos = process.env.CAMINOS_TINTA === 'ambos' ? [true, false] : [!process.env.CAMINOS_TINTA]
const args = process.env.CAMINOS_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

// El verde de las manzanas se baja aparte: el colonial recién al prender el color y el moderno desde 1911, con un tope
// tras el que el sitio sigue sin él. Es opcional: si no llega, se avisa y la captura sale sin ese verde.
const ESPERA_SUELO_MS = 60000
async function esperarSueloDeManzanas(pagina, epoca, año) {
  try {
    await pagina.waitForFunction((e) => {
      const U = window.lab.ciudad.U
      return e < 4 ? U.uManzanasOn.value === 1 : U.uManzanasModernas.value?.image?.width > 1
    }, epoca, { timeout: ESPERA_SUELO_MS })
  } catch (e) {
    if (e.name !== 'TimeoutError') throw e
    console.warn(`${año}: el suelo de manzanas no llegó en ${ESPERA_SUELO_MS / 1000} s; la captura en color sale sin su verde`)
  }
}

const navegador = await chromium.launch({ args })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await pagina.goto(destino.href, { waitUntil: 'commit', timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 300000 })
  await pagina.addStyleTag({ content: 'body > :not(#view) {visibility:hidden!important}' })
  await pagina.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarMarcas(false)
  })
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e, epoca, { timeout: 300000 })
    await pagina.evaluate(() => {
      const ola = window.lab.ciudad.U.uOlaEpoca
      if (ola.value < 8999) ola.value = 8999
      window.lab.pedirCuadro(3)
    })
    await pagina.waitForFunction(() => window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 120000 })
    for (const [nombre, vista] of Object.entries(LUGARES).filter(([nombre]) => !soloLugar || soloLugar.includes(nombre))) {
      await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await pagina.waitForTimeout(4500)
      for (const color of modos) {
        await pagina.evaluate((enColor) => {
          window.lab.alternarColor(enColor)
          window.lab.ciudad.U.uColor.value = Number(enColor)
        }, color)
        if (color) await esperarSueloDeManzanas(pagina, epoca, año)
        await pagina.evaluate(() => {
          window.lab.pedirCuadro(4)
          return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
        })
        const sufijo = modos.length === 1 ? '' : color ? '-color' : '-tinta'
        const path = `${carpeta}/${nombre}-${prefijo}-${año}${sufijo}.png`
        await pagina.screenshot({ path, timeout: 400000 })
        console.log(path)
      }
    }
  }
} finally {
  await navegador.close()
}
