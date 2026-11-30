// Capturas del panel de la ficha de la Plaza 19 de Abril (#395; no es un test):
//   node tests/e2e/capturas-ficha-19-de-abril.mjs [url] [carpeta] [prefijo]
// Lo que cambia este PR es el TEXTO que lee el visitante, así que la captura es del panel abierto, no de la
// vista 3D: la ficha en 1911, con el párrafo de la época y las dudas desplegadas.
// ABRIL_EPOCA=1936 saca otra época.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/ficha-19-de-abril-395'
const prefijo = process.argv[4] ?? 'despues'
const ID = 'plaza-19-de-abril'
const AÑOS = (process.env.ABRIL_EPOCA ?? '1911').split(',').map((a) => a.trim()).filter(Boolean)
// índice de época por año, como los usa la línea de tiempo
const INDICE = { 1772: 1, 1843: 2, 1889: 3, 1911: 4, 1936: 5, 1946: 6 }

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1000, height: 1100 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await pagina.goto(`${url}?capture&sinintro&sinsw`)
  await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.fichas, null, { timeout: 180000 })

  for (const año of AÑOS) {
    const k = INDICE[año]
    await pagina.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, k)
    await pagina.evaluate((id) => window.lab.fichas.abrir(id), ID)
    await pagina.waitForSelector('#ficha h2', { timeout: 30000 })
    // las dudas van en un <details>: se abren, que es justo lo que este PR cambia
    await pagina.evaluate(() => document.querySelectorAll('#ficha details').forEach((d) => { d.open = true }))
    await pagina.waitForTimeout(800)
    const panel = await pagina.$('#ficha')
    await panel.screenshot({ path: `${carpeta}/ficha-${prefijo}-${año}.png`, timeout: 120000 })
    const titulo = await pagina.evaluate(() => document.querySelector('#ficha h2')?.textContent)
    console.log(`captura ficha ${prefijo} ${año}: «${titulo}»`)
  }
} finally {
  await navegador.close()
}
