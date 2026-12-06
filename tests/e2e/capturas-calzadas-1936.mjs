// Capturas de control de las dos calzadas de hoy sobre una calle de 1936 (#269, paso 2, y #275; no es un test):
//   node tests/e2e/capturas-calzadas-1936.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, desde arriba, en 1936: los tres tramos de la avenida Sucre, la San Martín y otros dos tramos
// de dos calzadas (la Urdaneta de Las Ibarras a La Pelota y la calle de Palo Negro) (docs/vialidad-1936-ejes.md § Paso 2), y una vista general por época, con la misma cámara antes
// (main) y después (la rama).
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-calzadas-1936'
const prefijo = process.argv[4] ?? 'despues'
const ESPERA_DEL_PLANO_MS = 20000
const PLAZA = [8968.2, 6839]
const METRO = 0.5
// Centro de cada vista, px del mosaico de 1936, y distancia de la cámara (m).
const TRAMOS = [
  ['sucre-catia', [3500, 4700], 320], ['sucre-tinajitas-oeste', [6450, 5440], 320], ['sucre-tinajitas', [6900, 5630], 320],
  ['san-martin', [5000, 9170], 320], ['urdaneta-ibarras-pelota', [9560, 6560], 320], ['palo-negro', [10660, 5709], 320],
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

for (const [nombre, centro, dist] of TRAMOS) await capturar(5, arriba(centro, dist), `1936-${nombre}`)
for (const [epoca, año] of EPOCAS) await capturar(epoca, GENERAL, `${año}-general`)
await navegador.close()
