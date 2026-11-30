// Capturas comparables de la Plaza La República de El Paraíso (#396; no es un test):
//   node tests/e2e/capturas-plaza-republica.mjs [url] [carpeta] [prefijo]
// La ciudad levantada, con «Nombres» prendido y la misma cámara en las seis épocas: el jardín de ocho puntas
// entre las avenidas de El Paraíso, desde arriba y de costado.
// REPUBLICA_EPOCA=1911 saca solo esa época; REPUBLICA_VISTA=arriba, solo esa vista; REPUBLICA_GPU=1 usa la GPU.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/plaza-republica-396'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// En metros del mundo: el centro del jardín está en (6649,75 · 10429,25) px del mosaico
// (docs/plaza-republica-paraiso-georreferencia.json), o sea 1.159 m al oeste y 1.795 m al sur de la Plaza Bolívar.
const VISTAS = {
  arriba: { x: -1159, z: 1790, dist: 300, yaw: 0, pitch: 1.3 },
  costado: { x: -1159, z: 1840, dist: 300, yaw: -0.4, pitch: 0.55 },
}
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloEpoca, soloVista] = [lista(process.env.REPUBLICA_EPOCA), lista(process.env.REPUBLICA_VISTA)]
const args = process.env.REPUBLICA_GPU
  ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']

const navegador = await chromium.launch({ args })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 900 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  const destino = new URL(url)
  for (const bandera of ['capture', 'sinintro', 'sinsw']) destino.searchParams.set(bandera, '')
  await pagina.goto(destino.href)
  await pagina.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
  await pagina.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(true)
    window.lab.alternarMarcas(true) // la marca es parte de lo que cambia: va prendida
  })
  await pagina.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1, null, { timeout: 60000 })
  await pagina.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [nombre, vista] of Object.entries(VISTAS).filter(([nombre]) => !soloVista || soloVista.includes(nombre))) {
      await pagina.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
      await pagina.waitForTimeout(4500)
      await pagina.screenshot({ path: `${carpeta}/republica-${prefijo}-${año}-${nombre}.png`, timeout: 400000 })
      console.log(`captura plaza-republica ${prefijo} ${año} ${nombre}`)
    }
  }
} finally {
  await navegador.close()
}
