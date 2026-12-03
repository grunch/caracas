// Capturas del plano de cada época (no es un test):
//   node tests/e2e/capturas-epocas.mjs [url] [carpeta] [vistas-json] [años, p. ej. 1889,1946]
// Chromium headless con SwiftShader; la ciudad levantada, en tinta, la misma cámara en cada época.
// Cada época se elige por su año y, antes de escribir cada archivo, se comprueba que el año del nombre es el que el
// sitio dice tener puesto (#493); si una espera no llega, el error dice cuál era.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import {
  PARAMETROS, añoPuesto, añosACapturar, comprobarRotulo, esperar, leerBotonera, leerSitio, planoEsperado, ponerEpoca,
} from './capturas-epocas-lib.mjs'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'test-results/capturas-epocas'
const VISTAS = process.argv[4] ? JSON.parse(process.argv[4]) : {
  centro: { x: 0, z: 100, dist: 1700, yaw: 0, pitch: 0.95 },
  cerca: { x: 0, z: 0, dist: 650, yaw: 0.35, pitch: 0.7 },
}

await mkdir(carpeta, { recursive: true })
const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
pagina.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.log('consola:', m.text()) })
try {
  await pagina.goto(`${url}${PARAMETROS}`)
  await esperar(pagina, 'window.lab listo, con el relieve y la línea de tiempo',
    () => window.lab?.ready && window.lab.relieve && window.lab.lineaDeTiempo, null, { timeout: 120000 })
  await pagina.evaluate(() => window.lab.levantar(true))
  // la ola termina cuando el suelo de la esquina más lejana de la hoja ya se hinchó entero (como capturas.mjs)
  await esperar(pagina, 'el fin de la ola de levantar (el suelo de la esquina más lejana, hinchado)', () => {
    const { relieve, relieveU, sueloEn, coords: { hoja } } = window.lab
    const [x, z] = [hoja.x0 + hoja.ancho, hoja.z0 + hoja.alto]
    return Math.abs(sueloEn(x, z) - relieve.alturaEn(x, z) * relieveU.uExageracion.value) < 1e-6
  }, null, { polling: 2000, timeout: 900000 })
  const dosCuadros = () => pagina.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))

  const epocas = await leerBotonera(pagina)
  const planos = await pagina.evaluate(() => fetch('plano/epocas.json').then((r) => (r.ok ? r.json() : { planos: [] })))
    .then((j) => j.planos ?? [])
  for (const año of añosACapturar(epocas, process.argv[5])) {
    await ponerEpoca(pagina, año, epocas)
    // el plano de la época en la ranura «a» del shader; 1936 no tiene plano propio: la ranura queda vacía
    const plano = planoEsperado(año, planos)
    await esperar(pagina, plano ? `el plano de ${año} en uPlanoA (${plano})` : `la ranura de plano vacía en ${año}`,
      (p) => {
        const src = window.lab.ciudad.U.uPlanoA.value.image?.src
        return p ? src?.includes(p) : !src
      }, plano, { timeout: 120000 })
    // con SwiftShader cada cuadro tarda: se adelanta la ola hasta casi el final y se la deja terminar
    await pagina.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 8999 })
    await pagina.waitForTimeout(6000) // el nivel mejor del plano
    for (const [nombre, v] of Object.entries(VISTAS)) {
      await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(4) }, v)
      await dosCuadros()
      comprobarRotulo(año, añoPuesto(await leerSitio(pagina)))
      await pagina.screenshot({ path: `${carpeta}/${año}-${nombre}.png`, timeout: 150000 })
      console.log('captura', año, nombre)
    }
  }
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  await navegador.close()
}
