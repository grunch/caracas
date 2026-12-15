// Capturas de control de la avenida San Martín entre la esquina de Alcabala y la Maternidad (#275; no es un test):
//   node tests/e2e/capturas-san-martin-alcabala.mjs [url] [carpeta] [prefijo]
// La misma cámara, desde arriba, en 1911, 1936 y 1946, antes (main) y después (la rama). La franja nueva va de
// x 5500 a x 5200 del mosaico de 1936 (docs/san-martin-alcabala-275.md).
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-san-martin-alcabala'
const prefijo = process.argv[4] ?? 'despues'
const ESPERA_DEL_PLANO_MS = 20000
const PLAZA = [8968.2, 6839]
const METRO = 0.5
const arriba = ([px, py], dist, pitch = 1.45) => ({
  x: (px - PLAZA[0]) * METRO,
  z: (py - PLAZA[1]) * METRO,
  dist,
  yaw: 0,
  pitch,
})
// Centro entre la esquina de Alcabala y el vértice medido de x 5200.
const VISTAS = [
  ['cerca', arriba([5330, 9050], 240)],
  ['oblicua', arriba([5330, 9050], 260, 0.75)],
]
const EPOCAS = [
  [4, '1911'],
  [5, '1936'],
  [6, '1946'],
]

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await pagina.goto(`${url}?capture&sinintro&sinsw`)
await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, {
  timeout: 180000,
})
await pagina.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
})
await pagina.waitForTimeout(4000)

async function capturar(epoca, vista, nombre) {
  await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
  await pagina.waitForFunction(
    (e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000,
    epoca,
    { timeout: 300000 },
  )
  await pagina.evaluate((v) => {
    window.lab.cam.jump(v)
    window.lab.pedirCuadro(6)
  }, vista)
  // el plano de la época se baja aparte y entra después de las casas
  await pagina.waitForTimeout(ESPERA_DEL_PLANO_MS)
  await pagina.evaluate(() => window.lab.pedirCuadro(6))
  await pagina.waitForTimeout(1500)
  await pagina.screenshot({ path: `${carpeta}/${prefijo}-${nombre}.png`, timeout: 400000 })
  console.log(`captura ${prefijo} ${nombre}`)
}

for (const [epoca, año] of EPOCAS) for (const [nombre, vista] of VISTAS) await capturar(epoca, vista, `${año}-${nombre}`)
await navegador.close()
