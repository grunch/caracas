// Capturas de la ficha de los trenes (#554, T82.TREN.5): se toca el tren y se fotografía la ficha abierta.
//   node tests/e2e/capturas-trenes-ficha.mjs [url] [carpeta] [prefijo]
// En la rama la cámara sale de la posición del tren quieto (?capture) y se guarda en <carpeta>/vistas.json, con el
// punto tocado; en main, que no tiene ficha de trenes, se usa esa misma cámara y se toca el mismo punto (no se abre
// nada). TRENES_GPU=1 usa la GPU del equipo.
import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/trenes-ficha'
const prefijo = process.argv[4] ?? 'despues'

const TOMAS = [
  { id: 'ficha-1889-la-guaira', epoca: 3, linea: 'la-guaira', dist: 75, giro: -0.6 },
  { id: 'ficha-1946-central', epoca: 6, linea: 'central', dist: 75, giro: 0.55 },
]
const args = process.env.TRENES_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const archivoVistas = `${carpeta}/vistas.json`
const vistas = await readFile(archivoVistas, 'utf8').then(JSON.parse).catch(() => ({}))

/** De tres cuartos sobre la locomotora, corrida a la izquierda de la ficha. */
function vistaDelTren(tren, { dist, giro }) {
  const v = tren.vehiculos[0]
  return { x: v.x, z: v.z, dist, pitch: 0.55, yaw: -v.rumbo + giro }
}

const browser = await chromium.launch({ args })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await page.goto(destino.href)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 240000 })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.alternarMarcas?.(false)
    window.lab.alternarColor(true)
  })
  const conFicha = await page.evaluate(() => typeof window.lab.fichas?.abrirPropia === 'function') // main ya tiene fijarTren
  for (const toma of TOMAS) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), toma.epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000
      && (!window.lab.trenes || window.lab.trenes.epoca === e), toma.epoca, { timeout: 300000 })
    if (conFicha) {
      const tren = await page.evaluate((l) => window.lab.trenes.trenes.find((t) => t.linea === l), toma.linea)
      vistas[toma.id] = { vista: vistaDelTren(tren, toma) }
    }
    const guardada = vistas[toma.id]
    if (!guardada) throw new Error(`${toma.id}: sin vista (saca primero las de la rama, que guardan ${archivoVistas})`)
    await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, guardada.vista)
    await page.waitForTimeout(4000)
    if (conFicha) {
      guardada.toque = await page.evaluate((l) => {
        const { lab } = window
        const v = lab.trenes.trenes.find((t) => t.linea === l).vehiculos[0]
        const p = lab.camera.position.clone().set(v.x, v.y + 1.8, v.z).project(lab.camera)
        const caja = lab.renderer.domElement.getBoundingClientRect()
        return { x: caja.left + ((p.x + 1) / 2) * caja.width, y: caja.top + ((1 - p.y) / 2) * caja.height }
      }, toma.linea)
    }
    await page.mouse.click(guardada.toque.x, guardada.toque.y)
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${carpeta}/${prefijo}-${toma.id}.png`, timeout: 400000 })
    const abierta = await page.evaluate(() => document.querySelector('#ficha.ver h2')?.textContent ?? 'sin ficha')
    console.log(`captura ${prefijo} ${toma.id}: ${abierta}`)
    await page.evaluate(() => window.lab.fichas?.cerrar())
  }
  if (conFicha) await writeFile(archivoVistas, `${JSON.stringify(vistas, null, 1)}\n`)
} finally {
  await browser.close()
}
