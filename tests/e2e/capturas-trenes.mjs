// Capturas de los trenes (#554, T82.TREN.4): cada tren de cerca sobre su vía y una vista general de 1911.
//   node tests/e2e/capturas-trenes.mjs [url] [carpeta] [prefijo]
// En la rama la cámara sale de la posición del tren (window.lab.trenes) y se guarda en <carpeta>/vistas.json; en
// main, que no tiene trenes, se usa esa misma cámara y se ve la vía sola. TRENES_GPU=1 usa la GPU del equipo;
// TRENES_SOLO=lg-1889,… saca solo esas. Las de docs/capturas/trenes-554 se pasaron a WebP (calidad 88) con Pillow.
import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/trenes-554'
const prefijo = process.argv[4] ?? 'despues'

// ruta y, si hace falta, el momento: { fase: 'parada' } la deja a mitad de su parada intermedia (Palo Grande)
const TOMAS = [
  { id: 'lg-1889', epoca: 3, ruta: 'la-guaira-1889', giro: -0.6, dist: 60 },
  { id: 'lg-1889-tinta', epoca: 3, tinta: true, ruta: 'la-guaira-1889', giro: -0.6, dist: 60 },
  { id: 'central-1889', epoca: 3, ruta: 'central-1889' },
  { id: 'gf-1911-palo-grande', epoca: 4, ruta: 'gran-ferrocarril-1911', momento: { fase: 'parada' }, dist: 95 },
  { id: 'lg-1936-electrica', epoca: 5, ruta: 'la-guaira-1936', dist: 55 },
  // los tres trenes de 1911 están a kilómetros: de lejos son unos puntos; La Guaira y el Gran Ferrocarril, a 1 km
  // uno del otro alrededor de Caño Amarillo, se ven juntos de más cerca
  { id: 'general-1911', epoca: 4, vista: { x: 650, z: 0, dist: 4600, yaw: 0, pitch: 1.0 } },
  { id: 'cano-amarillo-1911', epoca: 4, vista: { x: -1095, z: -10, dist: 1500, yaw: 0.3, pitch: 0.85 } },
]
const solo = process.env.TRENES_SOLO?.split(',').map((s) => s.trim())
const args = process.env.TRENES_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const archivoVistas = `${carpeta}/vistas.json`
const vistas = await readFile(archivoVistas, 'utf8').then(JSON.parse).catch(() => ({}))

/** De tres cuartos sobre la locomotora y lo que la sigue: de costado y un poco adelante. */
function vistaDelTren(tren, { dist = 70, pitch = 0.42, giro = 0.55 }) {
  const vs = tren.vehiculos.slice(0, 3)
  const x = vs.reduce((a, v) => a + v.x / vs.length, 0)
  const z = vs.reduce((a, v) => a + v.z / vs.length, 0)
  return { x, z, dist, pitch, yaw: -tren.vehiculos[0].rumbo + giro }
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
  })
  const conTrenes = await page.evaluate(() => typeof window.lab.fijarTren === 'function')
  for (const toma of TOMAS.filter((x) => !solo || solo.includes(x.id))) {
    await page.evaluate(({ epoca, tinta }) => {
      window.lab.alternarColor(!tinta)
      window.lab.lineaDeTiempo.elegir(epoca)
    }, toma)
    await page.waitForFunction(({ epoca, tinta }) => window.lab.ciudad.U.uEpocaA.value === epoca
      && window.lab.ciudad.U.uOlaEpoca.value >= 9000 && window.lab.ciudad.U.uColor.value === (tinta ? 0 : 1)
      && (!window.lab.fijarTren || window.lab.trenes?.epoca === epoca), toma, { timeout: 300000 })
    if (conTrenes && toma.ruta) {
      await page.evaluate(({ ruta, momento }) => window.lab.fijarTren(ruta, momento ?? null), toma)
      await page.waitForTimeout(300)
      const tren = await page.evaluate((ruta) => window.lab.trenes.trenes.find((t) => t.ruta === ruta), toma.ruta)
      vistas[toma.id] = vistaDelTren(tren, toma)
    }
    const vista = toma.vista ?? vistas[toma.id]
    if (!vista) throw new Error(`${toma.id}: sin vista (saca primero las de la rama, que guardan ${archivoVistas})`)
    await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
    await page.waitForTimeout(5000)
    await page.screenshot({ path: `${carpeta}/trenes-${prefijo}-${toma.id}.png`, timeout: 400000 })
    const trenes = await page.evaluate(() => window.lab.trenes?.trenes.map((t) => `${t.linea}${t.enVista ? ' (a la vista)' : ''}`) ?? 'sin capa')
    console.log(`captura ${prefijo} ${toma.id}: ${JSON.stringify(trenes)}`)
  }
  if (conTrenes) await writeFile(archivoVistas, `${JSON.stringify(vistas, null, 1)}\n`)
} finally {
  await browser.close()
}
