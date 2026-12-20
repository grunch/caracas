// Capturas de control de la avenida San Martín al suroeste de la plazoleta, de x 4790 a x 4355 (#275; no es un test):
//   node tests/e2e/capturas-san-martin-suroeste.mjs [url] [carpeta] [prefijo]
// La misma cámara, desde arriba, en 1911, 1936 y 1946, antes (main) y después (la rama). La franja nueva va de
// x 4790 a x 4355 del mosaico de 1936 (docs/san-martin-suroeste-275.md).
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { esperar } from './capturas-epocas-lib.mjs'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-san-martin-suroeste'
const prefijo = process.argv[4] ?? 'despues'
const ESPERA_DEL_PLANO_MS = 120000 // tope: si el plano de la época no llega, la captura falla en vez de salir sin él
const PLAZA = [8968.2, 6839]
const METRO = 0.5
const arriba = ([px, py], dist, pitch = 1.45) => ({
  x: (px - PLAZA[0]) * METRO,
  z: (py - PLAZA[1]) * METRO,
  dist,
  yaw: 0,
  pitch,
})
// Centro del tramo nuevo, entre x 4790 y x 4355.
const VISTAS = [
  ['cerca', arriba([4575, 9400], 190)],
  ['oblicua', arriba([4575, 9400], 210, 0.75)],
]
// [época, año, plano en uPlanoA]: sin ?planos, el visor solo pone en la ranura el de 1946 (src/main.js, planoDe); 1911
// va sin plano y 1936 lleva el mosaico en el suelo
const EPOCAS = [
  [4, '1911', false],
  [5, '1936', false],
  [6, '1946', true],
]

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await pagina.goto(`${url}?capture&sinintro&sinsw`)
await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, {
  timeout: 180000,
})
await pagina.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
})
await pagina.waitForTimeout(4000)

async function capturar(epoca, año, conPlano, vista, nombre) {
  await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
  await pagina.waitForFunction(
    (e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000,
    epoca,
    { timeout: 300000 },
  )
  await pagina.evaluate((v) => {
    window.lab.cam.jump(v)
    window.lab.pedirCuadro(6)
  }, vista)
  // el plano de la época se baja aparte y entra después de las casas: sin él, el visor muestra la ranura vacía
  if (conPlano) {
    await esperar(pagina, `el plano de ${año} en uPlanoA`,
      (a) => window.lab.ciudad.U.uPlanoA.value.image?.src?.includes(`plano/${a}/`), año, { timeout: ESPERA_DEL_PLANO_MS })
  }
  await pagina.evaluate(() => window.lab.pedirCuadro(6))
  await pagina.waitForTimeout(1500)
  await pagina.screenshot({ path: `${carpeta}/${prefijo}-${nombre}.png`, timeout: 400000 })
  console.log(`captura ${prefijo} ${nombre}`)
}

for (const [epoca, año, conPlano] of EPOCAS) {
  for (const [nombre, vista] of VISTAS) await capturar(epoca, año, conPlano, vista, `${año}-${nombre}`)
}
await navegador.close()
