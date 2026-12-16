// Capturas de control del frente de 1936 que se perdía en el quiebre del eje (#269; no es un test):
//   node tests/e2e/capturas-frente-quiebre.mjs [url] [carpeta] [prefijo]
// El frente M5-07586-07513-F1 (centro en x 7976, y 7569 del mosaico de 1936), desde arriba en 1936 y 1946, con la
// misma cámara antes (main) y después (la rama).
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { esperar } from './capturas-epocas-lib.mjs'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-frente-quiebre'
const prefijo = process.argv[4] ?? 'despues'
const ESPERA_DE_TEXTURA_MS = 60000 // tope de la textura de manzanas modernas: si no llega, la captura falla
const ESPERA_DEL_PLANO_MS = 120000 // tope: si el plano de la época no llega, la captura falla en vez de salir sin él
const PLAZA = [8968.2, 6839]
const METRO = 0.5
const FRENTE = [7976, 7569]  // px del mosaico de 1936: el centro del frente
// [época, año, plano en uPlanoA]: sin ?planos, el visor solo pone en la ranura el de 1946 (src/main.js, planoDe); 1936
// lleva el mosaico en el suelo
const VISTAS = [[5, '1936', false], [6, '1946', true]]
const arriba = ([px, py], dist) => ({ x: (px - PLAZA[0]) * METRO, z: (py - PLAZA[1]) * METRO, dist, yaw: 0, pitch: 1.45 })

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await pagina.goto(`${url}?capture&sinintro&sinsw`)
await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
await pagina.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
})
await pagina.waitForTimeout(4000)

for (const [epoca, nombre, conPlano] of VISTAS) {
  await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
  await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
  await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, arriba(FRENTE, 110))
  // el plano de la época se baja aparte y entra después de las casas: sin él, el visor muestra la ranura vacía
  if (conPlano) {
    await esperar(pagina, `el plano de ${nombre} en uPlanoA`,
      (a) => window.lab.ciudad.U.uPlanoA.value.image?.src?.includes(`plano/${a}/`), nombre, { timeout: ESPERA_DEL_PLANO_MS })
  }
  // la textura de las manzanas modernas tiene su propio tope en el cambio de época (src/main.js): sin esperarla, la
  // captura puede salir sin esa capa
  await esperar(pagina, `las manzanas modernas en ${nombre}`,
    () => window.lab.ciudad.U.uManzanasModernas.value?.image?.width > 1, null, { timeout: ESPERA_DE_TEXTURA_MS })
  await pagina.evaluate(() => window.lab.pedirCuadro(6))
  await pagina.waitForTimeout(1500)
  await pagina.screenshot({ path: `${carpeta}/${prefijo}-${nombre}.png`, timeout: 400000 })
  console.log(`captura ${prefijo} ${nombre}`)
}
await navegador.close()
