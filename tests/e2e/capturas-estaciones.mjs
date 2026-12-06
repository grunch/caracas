// Capturas comparables de las estaciones de ferrocarril (#563, #564): cada edificio de pasajeros de cerca, de
// tres cuartos desde la plaza, en cada época en que está en pie, y una vista desde arriba con el patio.
// node tests/e2e/capturas-estaciones.mjs [url] [carpeta] [prefijo]
// ESTACIONES_GPU=1 usa la GPU de la máquina; sin ella, SwiftShader, como el CI. ESTACIONES_SOLO=a,b saca solo esas.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/estaciones'
const prefijo = process.argv[4] ?? 'despues'
const gpu = process.env.ESTACIONES_GPU
  ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
// x y z en metros desde la Plaza Bolívar; la de Caño Amarillo, con la cámara al sur, como la foto DeGolyer
const LA_GUAIRA = { x: -997, z: -144 }
const CENTRAL = { x: 2184, z: 425 }
const VISTAS = [
  ['la-guaira-1889', 3, { ...LA_GUAIRA, dist: 170, yaw: 0.35, pitch: 0.45 }],
  ['la-guaira-1911', 4, { ...LA_GUAIRA, dist: 170, yaw: 0.35, pitch: 0.45 }],
  ['la-guaira-1936', 5, { ...LA_GUAIRA, dist: 170, yaw: 0.35, pitch: 0.45 }],
  ['la-guaira-1946', 6, { ...LA_GUAIRA, dist: 170, yaw: 0.35, pitch: 0.45 }],
  ['la-guaira-arriba-1936', 5, { x: -990, z: -220, dist: 520, yaw: 0, pitch: 1.15 }],
  // Santa Rosa: en 1889 el edificio de Mestre, donde lo pone su calce; desde 1911 el del plano de 1936
  ['central-1889', 3, { x: 2300, z: 410, dist: 130, yaw: 0.35, pitch: 0.3 }],
  ['central-1911', 4, { ...CENTRAL, dist: 150, yaw: 0.35, pitch: 0.45 }],
  ['central-1936', 5, { ...CENTRAL, dist: 150, yaw: 0.35, pitch: 0.45 }],
  ['central-1946', 6, { ...CENTRAL, dist: 150, yaw: 0.35, pitch: 0.45 }],
  ['central-arriba-1889', 3, { x: 2250, z: 420, dist: 620, yaw: 0, pitch: 1.15 }],
  ['central-arriba-1936', 5, { x: 2250, z: 420, dist: 620, yaw: 0, pitch: 1.15 }],
]
const solo = process.env.ESTACIONES_SOLO?.split(',').map((s) => s.trim())
// un nombre que no es de VISTAS no sacaría nada y saldría sin error: se rechaza antes de abrir el navegador
const desconocidas = (solo ?? []).filter((n) => !VISTAS.some(([nombre]) => nombre === n))
if (desconocidas.length) {
  console.error(`ESTACIONES_SOLO: no hay vistas ${desconocidas.join(', ')}; las que hay: ${VISTAS.map(([n]) => n).join(', ')}`)
  process.exit(1)
}
const browser = await chromium.launch({ args: gpu })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await page.goto(`${url}?capture&sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 240000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.alternarColor(true)
  })
  for (const [nombre, epoca, camara] of VISTAS.filter(([n]) => !solo || solo.includes(n))) {
    await page.evaluate(([e, c]) => { window.lab.lineaDeTiempo.elegir(e); window.lab.cam.jump(c) }, [epoca, camara])
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 120000 })
    await page.waitForTimeout(3000)
    await page.evaluate(() => window.lab.pedirCuadro(6))
    await page.waitForTimeout(2000)
    await page.screenshot({ path: `${carpeta}/${prefijo}-${nombre}.png`, timeout: 300000 })
    console.log(`captura ${prefijo}-${nombre}`)
  }
} finally {
  await browser.close()
}
