// node tests/e2e/capturas-plaza-venezuela.mjs [url] [directorio] [base|rama]
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const [url = 'http://localhost:5199/', dir = 'docs/capturas/plaza-683', version = 'rama'] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1120, height: 720 } })
  page.setDefaultTimeout(240000)
  await mkdir(dir, { recursive: true })
  await page.goto(url + '?sinintro&capture&sinsw&sombras=0&liviano')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.hitos && window.lab.lineaDeTiempo)
  await page.addStyleTag({ content: 'body > :not(#view) {visibility:hidden!important}' })
  await page.evaluate(() => {
    window.lab.cam.jump({ x: 3220, z: 972, dist: 148, yaw: -.36, pitch: .98 })
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.alternarMarcas(false)
  })
  const vistas = {
    redoma: { dist: 148, yaw: -.36, pitch: .98 },
    fuentes: { dist: 47, yaw: -.44, pitch: .57 },
    venados: { dist: 40, yaw: -.83, pitch: .39 },
    tinta: { dist: 65, yaw: -.44, pitch: .8 },
  }
  for (const [e, año] of [[5, 1936], [6, 1946]]) {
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
      if ((version === 'base' || e === 5) && nombre !== 'redoma') continue
      const color = nombre !== 'tinta'
      await page.evaluate(({ vista, color, nombre }) => {
        window.lab.cam.jump({ x: 3220, z: 972, ...vista })
        const camara = window.lab.camera
        camara.zoom = nombre === 'venados' ? 3.3 : 1
        if (nombre === 'venados') camara.setViewOffset(1120, 720, 0, -525, 1120, 720)
        else camara.clearViewOffset()
        window.lab.alternarColor(color)
        window.lab.ciudad.U.uColor.value = Number(color)
        window.lab.pedirCuadro(4)
      }, { vista, color, nombre })
      await page.waitForFunction(c => window.lab.ciudad.U.uColor.value === Number(c), color)
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      const path = dir + '/' + version + '-' + año + '-' + nombre + '.png'
      await page.screenshot({ path })
      console.log(path)
    }
  }
} finally {
  await browser.close()
}
