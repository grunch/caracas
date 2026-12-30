// Las capturas del README (docs/capturas/readme/): node tests/e2e/capturas-readme.mjs [url] [carpeta]
// CON_GPU=1 dibuja con la GPU (con el render por software tarda varios minutos). SOLO=portada,tinta saca solo esas.
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/readme'
const solo = process.env.SOLO?.split(',').map((s) => s.trim())
const args = process.env.CON_GPU
  ? ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const CALIDAD_WEBP = 82
const ESPERA_MS = 4000 // las teselas y los planos finos de cada vista

const CENTRO = { x: 60, z: 60, dist: 900, yaw: -0.45, pitch: 0.55 }
const VALLE = { x: 0, z: 100, dist: 3300, yaw: 0, pitch: 0.62 }
// `limpia`: sin controles ni nombres, para comparar la misma vista entre épocas
const TOMAS = [
  { nombre: 'portada', año: 1936, vista: CENTRO },
  { nombre: 'tinta', año: 1936, vista: CENTRO, tinta: true, limpia: true },
  { nombre: '1772', año: 1772, vista: VALLE, limpia: true },
  { nombre: '1889', año: 1889, vista: VALLE, limpia: true },
  { nombre: '1911', año: 1911, vista: VALLE, limpia: true },
  { nombre: '1946', año: 1946, vista: VALLE, limpia: true },
  { nombre: 'a-pie', año: 1911, vista: { x: -30, z: 0, dist: 60, yaw: -1.57, pitch: 0.9 }, limpia: true, modo: { boton: 'caminar', lab: 'aPie' } },
  { nombre: 'manejar', año: 1936, vista: { x: 0, z: -50, dist: 60, yaw: 1.5, pitch: 0.9 }, limpia: true, modo: { boton: 'manejar', lab: 'enCoche' } },
]

const EPOCAS = [1578, 1772, 1843, 1889, 1911, 1936, 1946] // los índices de la línea de tiempo (crece.json y 1946)

async function ponerEpoca(pagina, año) {
  const indice = EPOCAS.indexOf(año)
  await pagina.evaluate((i) => window.lab.lineaDeTiempo.elegir(i), indice)
  await pagina.waitForFunction((i) => {
    const { uEpocaA, uOlaEpoca } = window.lab.ciudad.U
    return uEpocaA.value === i && uOlaEpoca.value >= 9000
  }, indice, { timeout: 300000 })
}

async function sacar(pagina, { nombre, año, vista, tinta = false, limpia = false, modo }) {
  await ponerEpoca(pagina, año)
  await pagina.evaluate(({ vista, tinta, limpia }) => {
    const { lab } = window
    lab.alternarColor(!tinta)
    lab.alternarMarcas(!limpia)
    document.body.classList.toggle('captura-limpia', limpia)
    lab.cam.jump(vista)
    lab.pedirCuadro(6)
  }, { vista, tinta, limpia })
  await pagina.waitForFunction((c) => window.lab.ciudad.U.uColor.value === c, tinta ? 0 : 1, { timeout: 120000 })
  if (modo) {
    await pagina.evaluate((b) => document.getElementById(b).click(), modo.boton)
    await pagina.waitForFunction((m) => window.lab[m].activo, modo.lab, { timeout: 120000 })
  }
  await pagina.waitForTimeout(ESPERA_MS)
  const png = await pagina.screenshot({ timeout: 180000 })
  await sharp(png).webp({ quality: CALIDAD_WEBP }).toFile(`${carpeta}/${nombre}.webp`)
  if (modo) await pagina.evaluate((m) => window.lab[m].salir(), modo.lab)
  console.log('captura', nombre)
}

await mkdir(carpeta, { recursive: true })
const navegador = await chromium.launch({ args })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 810 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await pagina.goto(`${url}?sinintro&sinsw`, { timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo && window.lab.casasListas && window.lab.arboles && window.lab.relieve, null, { timeout: 300000 })
  await pagina.addStyleTag({ content: '.captura-limpia > *:not(#view) { visibility: hidden !important }' })
  await pagina.evaluate(() => { window.lab.levantar(true); window.lab.ciudad.U.uOla.value = 1e5 })
  for (const toma of TOMAS.filter((t) => !solo || solo.includes(t.nombre))) await sacar(pagina, toma)
} finally {
  await navegador.close()
}
