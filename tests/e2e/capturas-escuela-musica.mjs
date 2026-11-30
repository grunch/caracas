// Capturas comparables de la Escuela de Música (#267):
//   node tests/e2e/capturas-escuela-musica.mjs [url] [carpeta] [prefijo]
// Misma cámara en 1936 y 1946, desde arriba y desde el norte (la calle Oeste 1, hacia la fachada).
// EM_EPOCA=1946 saca solo esa época; EM_VISTA=arriba, solo esa vista; EM_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir, unlink } from 'node:fs/promises'
import sharp from 'sharp'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/escuela-musica-267'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[5, '1936'], [6, '1946']]
// El centro del recuadro rayado de 1936 en metros del mundo (docs/escuela-musica-georreferencia.json:
// píxel 9028,2 · 6511,3, con la Plaza Bolívar en 8968,2 · 6839 y 0,5 m por píxel). La fachada mira al norte.
const CENTRO = { x: 30, z: -164 }
const VISTAS = {
  arriba: { ...CENTRO, dist: 170, yaw: 0, pitch: 1.1 },
  // desde el norte, sobre la calle Oeste 1, mirando la fachada: el mismo criterio que las capturas de la Casa Natal
  fachada: { ...CENTRO, dist: 75, yaw: Math.PI, pitch: 0.42 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.EM_EPOCA), lista(process.env.EM_VISTA)]
const args = process.env.EM_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const browser = await chromium.launch({ args })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await page.goto(`${url}?capture&sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS).filter(([nombre]) => !soloVista || soloVista.includes(nombre))) {
      await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await page.waitForTimeout(4500)
      const png = `${carpeta}/escuela-musica-${prefijo}-${año}-${nombre}.png`
      await page.screenshot({ path: png, timeout: 400000 })
      await sharp(png).webp({ quality: 82 }).toFile(png.replace(/\.png$/, '.webp'))
      await unlink(png)
      console.log(`captura escuela-musica ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await browser.close()
}
