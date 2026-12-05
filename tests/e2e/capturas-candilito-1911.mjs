// Capturas de control de Candilito (#269; no es un test):
//   node tests/e2e/capturas-candilito-1911.mjs [url] [carpeta] [prefijo]
// La manzana del norte de la plaza de Candilito en 1911, 1936 y 1946 y la plaza San Martín en 1936 y 1946, desde
// arriba, con la misma cámara antes (main) y después (la rama).
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-candilito-1911'
const prefijo = process.argv[4] ?? 'despues'
const ESPERA_DEL_PLANO_MS = 20000
const PLAZA = [8968.2, 6839]
const METRO = 0.5
// px del mosaico de 1936
const VISTAS = [
  [4, '1911-candilito', [11130, 6930]], [5, '1936-candilito', [11130, 6930]], [6, '1946-candilito', [11130, 6930]],
  [5, '1936-san-martin', [10350, 8020]], [6, '1946-san-martin', [10350, 8020]],
]
const arriba = ([px, py], dist) => ({ x: (px - PLAZA[0]) * METRO, z: (py - PLAZA[1]) * METRO, dist, yaw: 0, pitch: 1.45 })
const GENERAL = { x: 0, z: 100, dist: 1700, yaw: 0, pitch: 0.95 }

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await pagina.goto(`${url}?capture&sinintro&sinsw`)
await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
await pagina.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
})
await pagina.waitForTimeout(4000)

async function capturar(epoca, vista, nombre) {
  await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
  await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
  await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
  // el plano de la época se baja aparte y entra después de las casas
  await pagina.waitForTimeout(ESPERA_DEL_PLANO_MS)
  await pagina.evaluate(() => window.lab.pedirCuadro(6))
  await pagina.waitForTimeout(1500)
  await pagina.screenshot({ path: `${carpeta}/${prefijo}-${nombre}.png`, timeout: 400000 })
  console.log(`captura ${prefijo} ${nombre}`)
}

for (const [epoca, nombre, centro] of VISTAS) await capturar(epoca, arriba(centro, 220), nombre)
await capturar(4, GENERAL, '1911-general')
await navegador.close()
