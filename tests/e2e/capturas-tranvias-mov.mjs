// Capturas de los tranvías en movimiento (#735).
//   node tests/e2e/capturas-tranvias-mov.mjs [url] [carpeta] [prefijo]
import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/tranvias-mov'
const prefijo = process.argv[4] ?? 'despues'

const TOMAS = [
  { id: 'caballos-1889', epoca: 3, ruta: null, dist: 55 },
  { id: 'electrico-1911', epoca: 4, ruta: null, dist: 55 },
  { id: 'plaza-1889', epoca: 3, vista: { x: 80, z: 40, dist: 420, yaw: 0.4, pitch: 0.7 } },
  { id: 'plaza-1911', epoca: 4, vista: { x: 80, z: 40, dist: 420, yaw: 0.4, pitch: 0.7 } },
]

const args = process.env.TRENES_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const archivoVistas = `${carpeta}/vistas.json`
const vistas = await readFile(archivoVistas, 'utf8').then(JSON.parse).catch(() => ({}))

function vistaDelCoche(coche, { dist = 55, pitch = 0.42, giro = 0.55 } = {}) {
  const v = coche.vehiculos.find((x) => x.tipo === 'coche') ?? coche.vehiculos[0]
  return { x: v.x, z: v.z, dist, pitch, yaw: -v.rumbo + giro }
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
  const con = await page.evaluate(() => typeof window.lab.fijarTranvia === 'function')
  for (const toma of TOMAS) {
    await page.evaluate(({ epoca }) => {
      window.lab.alternarColor(true)
      window.lab.lineaDeTiempo.elegir(epoca)
    }, toma)
    await page.waitForFunction(({ epoca }) => window.lab.ciudad.U.uEpocaA.value === epoca
      && window.lab.ciudad.U.uOlaEpoca.value >= 9000
      && (!window.lab.fijarTranvia || window.lab.tranvias?.epoca === epoca), toma, { timeout: 300000 })
    if (con && !toma.vista) {
      const ruta = await page.evaluate((epoca) => {
        const t = window.lab.tranvias?.tranvias?.[0]
        return t?.ruta ?? null
      }, toma.epoca)
      if (ruta) {
        await page.evaluate((r) => window.lab.fijarTranvia(r, null), ruta)
        await page.waitForTimeout(200)
        const coche = await page.evaluate((r) => window.lab.tranvias.tranvias.find((t) => t.ruta === r), ruta)
        vistas[toma.id] = vistaDelCoche(coche, toma)
      }
    }
    const vista = toma.vista ?? vistas[toma.id]
    if (!vista) throw new Error(`${toma.id}: sin vista`)
    await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
    await page.waitForTimeout(4000)
    await page.screenshot({ path: `${carpeta}/tranvias-${prefijo}-${toma.id}.png`, timeout: 400000 })
    const lista = await page.evaluate(() => window.lab.tranvias?.tranvias.map((t) => `${t.linea}${t.enVista ? ' (vista)' : ''}`) ?? 'sin capa')
    console.log(`captura ${prefijo} ${toma.id}: ${JSON.stringify(lista)}`)
  }
  if (con) await writeFile(archivoVistas, `${JSON.stringify(vistas, null, 1)}\n`)
} finally {
  await browser.close()
}
