// El tranvía de 1911 de cerca, con la misma cámara en dos ramas:
//   node tests/e2e/capturas-tranvia-modelo.mjs <url> <carpeta> <prefijo>
// La cámara se pone a la altura de una persona, delante del coche en un punto fijo de su recorrido. Usa la GPU.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const [url = 'http://localhost:5199/', carpeta = 'capturas', prefijo = 'despues'] = process.argv.slice(2)
const SEGUNDO = 62
const TOMAS = [{ id: 'color', color: true }, { id: 'tinta', color: false }]
const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const page = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await page.goto(`${url}?sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo && window.lab.casasListas, null, { timeout: 60000 })
  await page.addStyleTag({ content: 'body > :not(#view) { visibility: hidden }' })
  await page.evaluate(() => { window.lab.levantar(true); window.lab.ciudad.U.uOla.value = 1e5; window.lab.alternarMarcas?.(false); window.lab.lineaDeTiempo.elegir(4) })
  await page.waitForFunction(() => window.lab.tranvias?.epoca === 4 && window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 60000 })
  await page.evaluate((s) => { const { lab } = window; lab.fijarTranvia(lab.tranvias.tranvias[0].ruta, s); lab.pedirCuadro(5) }, SEGUNDO)
  await page.waitForTimeout(500)
  await page.evaluate(() => {
    const { lab } = window
    const v = lab.tranvias.tranvias[0].vehiculos[0]
    const [a, d] = [v.rumbo + 0.42, 9.5]
    lab.cielo.mostrar = ((mostrar) => (_, modo) => mostrar(1, modo))(lab.cielo.mostrar) // como a pie: el mapa de lejos no lleva cielo
    lab.cam.update = () => {
      const c = lab.camera
      Object.assign(c, { fov: 42, near: 0.1 })
      c.position.set(v.x + Math.cos(a) * d, v.y + 1.9, v.z + Math.sin(a) * d)
      c.lookAt(v.x, v.y + 1.9, v.z)
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
      return true
    }
  })
  for (const { id, color } of TOMAS) {
    await page.evaluate((si) => { window.lab.alternarColor(si); window.lab.pedirCuadro(5) }, color)
    await page.waitForTimeout(4000)
    await page.screenshot({ path: `${carpeta}/${prefijo}-${id}.png` })
  }
} finally {
  await navegador.close()
}
