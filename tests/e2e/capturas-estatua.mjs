// Capturas de la estatua de Bolívar (specs/19-estatua-bolivar.md; no es un test):
//   node tests/e2e/capturas-estatua.mjs [url] [carpeta] [prefijo] [época,época…] [--gpu] [--tinta]
// La misma cámara antes (main) y después (la rama): de cerca por cuatro lados, el escudo de atrás, a la altura de quien pasea y desde lejos.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const [url = 'http://localhost:5290/', carpeta = 'test-results/capturas-estatua', prefijo = 'despues', epocas = '3'] = args
const conGpu = process.argv.includes('--gpu'), enTinta = process.argv.includes('--tinta')
// Desde dónde se mira, en metros en el marco del monumento (x al este, z al sur, y desde el piso), y a qué altura se apunta
const VISTAS = {
  frente: { ojo: [2.5, 3.2, 17], mira: 4.6 }, oeste: { ojo: [-15, 3.4, 5], mira: 4.6 }, este: { ojo: [15, 3.4, 4], mira: 4.6 },
  atras: { ojo: [-5, 4, -15], mira: 4.4 }, escudo: { ojo: [-0.9, 2.5, -4.9], mira: 3.05 }, peaton: { ojo: [-4.5, 1.65, -9.5], mira: 3.1 }, busto: { ojo: [-4.2, 7.6, 5.6], mira: 6.6 }, media: { ojo: [-60, 45, 90], mira: 3 }, lejos: { ojo: [-170, 190, 270], mira: 0 },
}
const elegidas = process.env.VISTAS?.split(',') ?? Object.keys(VISTAS)
const navegador = await chromium.launch({ args: conGpu ? ['--use-angle=gl', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], headless: true })
const pagina = await navegador.newPage({ viewport: { width: 1100, height: 900 } })
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
pagina.on('console', (m) => { if (["error", "warning"].includes(m.type()) && !m.text().includes("INVALID_OPERATION")) console.log(`consola ${m.type()}: ${m.text().slice(0, 1200)}`) })
await mkdir(carpeta, { recursive: true })
await pagina.goto(`${url}?capture&sinintro&sinsw`)
await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
await pagina.evaluate((color) => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.alternarColor(color)
  window.lab.alternarMarcas(false)
  document.head.insertAdjacentHTML('beforeend', '<style>body > :not(canvas):not(:has(canvas)) { visibility: hidden !important }</style>')
}, !enTinta)
await pagina.waitForFunction((v) => window.lab.ciudad.U.uColor.value === v, enTinta ? 0 : 1, { timeout: 60000 })
for (const epoca of epocas.split(',').map(Number)) {
  await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
  await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 120000 })
  for (const nombre of elegidas) {
    // la cámara se pone a mano: la de la ciudad no baja de 40 m
    const poner = () => pagina.evaluate(async ({ ojo, mira }) => {
      const { plazaBolivar: p } = await import('/src/hitos/datos/plaza-bolivar.js')
      const { lab } = window, { x, z } = lab.coords.aMundo(p.x, p.y), n = Math.hypot(...p.eje), [ex, ez] = p.eje.map((v) => v / n)
      const suelo = lab.sueloEn(x, z)
      lab.cam.update = () => false
      lab.camera.position.set(x + ojo[0] * ex - ojo[2] * ez, suelo + ojo[1], z + ojo[0] * ez + ojo[2] * ex)
      lab.camera.near = 0.3
      lab.camera.updateProjectionMatrix()
      lab.camera.lookAt(x, suelo + mira, z)
      lab.camera.updateMatrixWorld()
      lab.pedirCuadro(12)
    }, VISTAS[nombre])
    await poner()
    await pagina.waitForTimeout(2200)
    await poner()
    await pagina.waitForTimeout(700)
    await pagina.screenshot({ path: `${carpeta}/${prefijo}-${epoca}-${nombre}.png` })
    console.log(prefijo, epoca, nombre, await pagina.evaluate(() => ({ nivel: window.lab.estatua?.nivel, u: window.lab.ciudad.U.uEstatua?.value })))
  }
}
await navegador.close()
