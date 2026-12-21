// Genera los cuatro pares a cámara fija. La lectura síncrona al terminar el dibujo evita
// capturar la interfaz o un búfer de WebGL ya descartado por el navegador.
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { CAMARAS } from '../../tools/capturas-referencia-lib.mjs'
import { abrirPagina, argumentosDeChromium } from './capturas-referencia-pagina.mjs'

const [base = 'http://localhost:5199/', carpeta = 'test-results/laboratorio'] = process.argv.slice(2)
const url = new URL(base)
url.search = '?laboratorio=1&semilla=1&capture&pesado&sinsw'
await mkdir(carpeta, { recursive: true })
const navegador = await chromium.launch({ args: argumentosDeChromium(false) })
try {
  const { pagina } = await abrirPagina(navegador, { ancho: 960, alto: 600, semilla: 1 })
  await pagina.goto(url.href)
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.laboratorio, null, { timeout: 120000 })
  for (const camara of Object.keys(CAMARAS)) {
    let anterior
    for (const modo of ['clasico', 'experimental']) {
      const toma = await pagina.evaluate(cambios => {
        const { laboratorio, renderer } = window.lab
        laboratorio.configurar(cambios)
        laboratorio.dibujar()
        return renderer.domElement.toDataURL()
      }, { camara, modo })
      if (!toma.startsWith('data:image/png;base64,') || anterior === toma) throw new Error(`Par inválido en ${camara}`)
      await writeFile(join(carpeta, `${camara}-${modo}.png`), Buffer.from(toma.split(',')[1], 'base64'))
      anterior = toma
    }
  }
} finally {
  await navegador.close()
}
