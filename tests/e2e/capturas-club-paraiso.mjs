// node tests/e2e/capturas-club-paraiso.mjs [url] [directorio] [base|rama]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const [url = 'http://localhost:5199/', dir = 'docs/capturas/club-634', version = 'rama'] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1120, height: 720 } })
  page.setDefaultTimeout(240000)
  await mkdir(dir, { recursive: true })
  await page.goto(url + '?sinintro&capture&sinsw&sombras=0&liviano')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.hitos && window.lab.lineaDeTiempo)
  await page.addStyleTag({ content: 'body > :not(#view) {visibility:hidden!important}' })
  await page.evaluate(() => {
    window.lab.cam.jump({ x: -2101, z: 1889, dist: 65, yaw: -1.91, pitch: .44 })
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.alternarMarcas(false)
  })
  const vistas = {
    fachada: { dist: 65, yaw: -1.91, pitch: .44 },
    patio: { dist: 104, yaw: -2.16, pitch: .93, x: -2090, z: 1890 },
    tinta: { dist: 74, yaw: -.85, pitch: .47 },
  }
  for (const [e, año] of [[5, 1936], [6, 1946], [4, 1911]]) {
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
      if ((version === 'base' || e === 4) && nombre !== 'fachada') continue
      const color = nombre !== 'tinta'
      await page.evaluate(({ vista, color }) => {
        window.lab.cam.jump({ x: -2101, z: 1889, ...vista })
        window.lab.alternarColor(color)
        window.lab.ciudad.U.uColor.value = Number(color)
        window.lab.pedirCuadro(4)
      }, { vista, color })
      await page.waitForFunction(c => window.lab.ciudad.U.uColor.value === Number(c), color)
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      const path = dir + '/' + version + '-' + año + '-' + nombre + '.png'
      await page.screenshot({ path })
      console.log(path)
    }
    if (version === 'base') break
  }
} finally {
  await browser.close()
}
