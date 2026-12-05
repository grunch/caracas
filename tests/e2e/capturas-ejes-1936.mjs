// Capturas de control de los ejes de 1936 (#269; no es un test):
//   node tests/e2e/capturas-ejes-1936.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, desde arriba: los nueve tramos de docs/vialidad-1936-ejes.md en 1936 y una vista general
// del centro en cada época, con la misma cámara antes (main) y después (la rama).
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-ejes-1936'
const prefijo = process.argv[4] ?? 'despues'
const ESPERA_DEL_PLANO_MS = 20000
const PLAZA = [8968.2, 6839]
const METRO = 0.5
// Centro de cada tramo de hoy, px del mosaico de 1936 (tools/geo/ejes_1936.py: NUEVE_TRAMOS).
const TRAMOS = [
  ['urdaneta-1', [10932, 6809]], ['urdaneta-2', [7805, 6238]], ['fuerzas-armadas', [10513, 5134]],
  ['baralt-1', [7952, 8626]], ['baralt-2', [8015, 8335]], ['lecuna-1', [11740, 8645]], ['lecuna-2', [11267, 8563]],
  ['sucre-1', [6974, 5640]], ['sucre-2', [6840, 5622]],
]
const EPOCAS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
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

for (const [nombre, centro] of TRAMOS) await capturar(5, arriba(centro, 260), `1936-${nombre}`)
for (const [epoca, año] of EPOCAS) await capturar(epoca, GENERAL, `${año}-general`)
await navegador.close()
