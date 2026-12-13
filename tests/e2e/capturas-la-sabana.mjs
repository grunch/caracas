// node tests/e2e/capturas-la-sabana.mjs [url] [directorio] [base|rama]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const [url = 'http://localhost:5199/', dir = 'docs/capturas/sabana-681', version = 'rama'] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1120, height: 720 } })
  page.setDefaultTimeout(240000)
  await mkdir(dir, { recursive: true })
  await page.goto(url + '?sinintro&capture&sinsw&sombras=0&liviano')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.hitos && window.lab.lineaDeTiempo)
  await page.addStyleTag({ content: 'body > :not(#view) {visibility:hidden!important}' })
  await page.evaluate(() => {
    window.lab.cam.jump({ x: -650, z: -803, dist: 260, yaw: -.16, pitch: .97 })
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.alternarMarcas(false)
  })
  const vistas = {
    plaza: { dist: 260, yaw: -.16, pitch: .97 },
    detalle: { dist: 166, yaw: .6, pitch: .72, x: -655 },
  }
  const cortes = version === 'base' ? [[3, 1889], [4, 1911]] : [[3, 1889], [4, 1911], [5, 1936]]
  for (const [e, año] of cortes) {
    await page.evaluate(e => window.lab.lineaDeTiempo.elegir(e), e)
    // Dejar que la línea de tiempo cargue el plano y termine la transición.
    await page.waitForFunction(e => window.lab.ciudad.U.uEpocaA.value === e, e)
    await page.evaluate(() => {
      const ola = window.lab.ciudad.U.uOlaEpoca
      if (ola.value < 8999) ola.value = 8999
      window.lab.pedirCuadro(3)
    })
    await page.waitForFunction(() => window.lab.ciudad.U.uOlaEpoca.value >= 9000)
    for (const [nombre, vista] of Object.entries(vistas)) {
      if ((version === 'base' || e === 5) && nombre !== 'plaza') continue
      await page.evaluate(vista => {
        window.lab.cam.jump({ x: -650, z: -803, ...vista })
        window.lab.alternarColor(true)
        window.lab.ciudad.U.uColor.value = 1
        window.lab.pedirCuadro(4)
      }, vista)
      // El color pide aparte las máscaras y el verde de las manzanas. Si algo no llega, falla en vez de guardar la captura incompleta.
      await page.waitForFunction(e => {
        const U = window.lab.ciudad.U
        const lista = t => t.value?.image?.width > 1
        return lista(U.uSuelo) && lista(U.uRotulos) && (e < 4 ? U.uManzanasOn.value === 1 : lista(U.uManzanasModernas))
      }, e, { timeout: 60000 })
      await page.evaluate(() => window.lab.pedirCuadro(4))
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      const path = dir + '/' + version + '-' + año + '-' + nombre + '.png'
      await page.screenshot({ path })
      console.log(path)
    }
  }
} finally {
  await browser.close()
}
