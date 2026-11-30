// Capturas del panel de la ficha de la Plaza 19 de Abril (#395; no es un test):
//   node tests/e2e/capturas-ficha-19-de-abril.mjs [url] [carpeta] [prefijo]
// Lo que cambia este PR es el TEXTO que lee el visitante, así que la captura es del panel abierto, no de la
// vista 3D: la ficha en la época pedida, entera, con las dudas incluidas.
// ABRIL_EPOCA=1936 saca otra época; ABRIL_ESPERA='texto' cambia la frase que se espera antes de capturar.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/ficha-19-de-abril-395'
const prefijo = process.argv[4] ?? 'despues'
const ID = 'plaza-19-de-abril'
const AÑOS = (process.env.ABRIL_EPOCA ?? '1911').split(',').map((a) => a.trim()).filter(Boolean)
// índice de época por año, como los usa la línea de tiempo
const INDICE = { 1772: 1, 1843: 2, 1889: 3, 1911: 4, 1936: 5, 1946: 6 }
// una frase que solo está en el texto histórico: sirve para no capturar el panel a medias. Desde #429 las
// fichas viajan en su propio bloque, así que `lab.ready` no garantiza que ese texto haya llegado.
const ESPERA = process.env.ABRIL_ESPERA ?? 'Emilio Gariboldi'

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1000, height: 1600 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await pagina.goto(`${url}?capture&sinintro&sinsw`)
  await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.fichas, null, { timeout: 180000 })

  for (const año of AÑOS) {
    const k = INDICE[año]
    await pagina.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, k)
    await pagina.evaluate((id) => window.lab.fichas.abrir(id), ID)
    await pagina.waitForSelector('#ficha h2', { timeout: 30000 })
    // el texto histórico llega en su propio bloque: se espera a que esté y se rechaza el panel a medias
    await pagina.waitForFunction((frase) => {
      const c = document.querySelector('#ficha .cuerpo')?.textContent ?? ''
      if (/buscando|no llegó/i.test(c)) return false
      return c.includes(frase)
    }, ESPERA, { timeout: 60000 })
    // el panel tiene `max-height` y el cuerpo hace scroll (src/fichas.css): sin soltar los dos, la captura
    // corta las dudas, que son justo una de las cosas que cambian. Se sueltan solo para la foto.
    await pagina.addStyleTag({ content: '#ficha{max-height:none !important} #ficha .cuerpo{overflow:visible !important;max-height:none !important}' })
    await pagina.waitForTimeout(600)
    const panel = await pagina.$('#ficha')
    const caja = await panel.boundingBox()
    await panel.screenshot({ path: `${carpeta}/ficha-${prefijo}-${año}.png`, timeout: 120000 })
    const titulo = await pagina.evaluate(() => document.querySelector('#ficha h2')?.textContent)
    const dudas = await pagina.evaluate(() => /Por verificar/i.test(document.querySelector('#ficha .cuerpo')?.textContent ?? ''))
    console.log(`captura ficha ${prefijo} ${año}: «${titulo}» · ${Math.round(caja.height)} px de alto · dudas a la vista: ${dudas}`)
  }
} finally {
  await navegador.close()
}
