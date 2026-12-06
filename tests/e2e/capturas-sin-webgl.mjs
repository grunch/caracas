// Capturas del sitio sin WebGL (#594; no es un test): node tests/e2e/capturas-sin-webgl.mjs [url] [carpeta] [prefijo]
// El lienzo no da contexto WebGL (como en tests/e2e/sin-webgl.spec.js); se toca «Entrar» en la bienvenida y se
// captura en escritorio, en teléfono y en teléfono acostado. Con `prefijo` antes/despues se comparan main y la rama.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-sin-webgl'
const prefijo = process.argv[4] ?? 'sin-webgl'
const PANTALLAS = {
  escritorio: { viewport: { width: 1280, height: 800 } },
  telefono: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  acostado: { viewport: { width: 667, height: 320 }, hasTouch: true, isMobile: true },
}
const ESPERA_MS = 3000 // a que el aviso traiga los planos de época (plano/epocas.json)

const navegador = await chromium.launch()
await mkdir(carpeta, { recursive: true })
for (const [nombre, opciones] of Object.entries(PANTALLAS)) {
  const contexto = await navegador.newContext({ ...opciones, reducedMotion: 'reduce' })
  await contexto.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (tipo, ...resto) {
      return /webgl/i.test(String(tipo)) ? null : original.call(this, tipo, ...resto)
    }
  })
  const pagina = await contexto.newPage()
  await pagina.goto(`${url}?intro`)
  await pagina.getByRole('button', { name: 'Entrar' }).click()
  await pagina.waitForTimeout(ESPERA_MS)
  await pagina.screenshot({ path: `${carpeta}/${prefijo}-${nombre}.png` })
  await contexto.close()
}
await navegador.close()
