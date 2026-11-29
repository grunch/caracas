// Capturas comparables de los templos (Santa Rosalía, San Juan y San José, #259; La Candelaria, #243; Las Mercedes, #244;
// San Pablo, #246) y de las plazuelas del registro de 1772 (`plazuela-1772-001` y `-002`, #245; las otras dos entran en
// la vista de Santa Rosalía) y de dos cuadras que una calle de 1936 parte (`calle-1936-…`, #245):
//   node tests/e2e/capturas-templos.mjs [url] [carpeta] [prefijo]
// Misma cámara en las seis épocas, desde arriba y de costado (hacia la fachada). TEMPLO=san-jose saca solo ese;
// TEMPLO_EPOCA=1911, solo esa época; TEMPLO_VISTA=arriba, solo esa vista; TEMPLO_MODO=tinta, sin color;
// TEMPLO_GPU=1, con la tarjeta de video en vez del render por software (mucho más rápido donde la hay).
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/templos-259'
const prefijo = process.argv[4] ?? 'despues'
const AÑOS = [[1, '1772'], [2, '1843'], [3, '1889'], [4, '1911'], [5, '1936'], [6, '1946']]
// El centro de cada templo en metros del mundo (su contorno en docs/templos-259-georreferencia.json) y el rumbo
// desde el que se ve la fachada: Santa Rosalía mira al oeste, San Juan al norte y San José al sur.
const TEMPLOS = {
  // San Jacinto (#245): el solar del convento y del mercado (docs/san-jacinto-georreferencia.json); la iglesia y el
  // frente del mercado miran al norte
  'san-jacinto': { x: 236, z: 140, yaw: Math.PI - 0.45, dist: [230, 150] },
  'santa-rosalia': { x: 74, z: 853, yaw: -Math.PI / 2 + 0.45 },
  'san-juan': { x: -1020, z: 762, yaw: Math.PI - 0.45 },
  'san-jose': { x: 831, z: -758, yaw: 0.45 },
  'las-mercedes': { x: 51, z: -498, yaw: 0.45 }, // docs/la-merced-georreferencia.json; mira al sur
  'san-pablo': { x: -289, z: 431, yaw: Math.PI - 0.45 }, // docs/san-pablo-georreferencia.json; miraba al norte, a su plazuela
  candelaria: { x: 1133, z: 79, yaw: -Math.PI / 2 + 0.45 }, // docs/candelaria-georreferencia.json; mira al oeste, a su plaza
  // Las plazuelas del registro de 1772 (tools/geo/referencias/1772-plazuelas.json; docs/plazas-manzanas.md, #245): P1772-003
  // y P1772-004 entran en la vista de Santa Rosalía
  'plazuela-1772-001': { x: -105, z: -325, yaw: 0.45 },
  'plazuela-1772-002': { x: 187, z: 96, yaw: 0.45 },
  // Cuadras que una calle del plano de 1936 parte (docs/calles-1936-manzanas.md, #245): las dos donde más casas
  // heredadas mueren sobre la franja (10 y 8), y dos que la calle solo roza por el borde corrido y quedan como estaban
  'calle-1936-u1843-0310': { x: -1639, z: 884, yaw: 0.45, dist: [230, 150] },
  'calle-1936-u1843-0055': { x: 11, z: -868, yaw: 0.45, dist: [230, 150] },
  'calle-1936-u1772-0140': { x: 535, z: 120, yaw: 0.45, dist: [230, 150] },
  'calle-1936-u1772-0160': { x: 759, z: -509, yaw: 0.45, dist: [230, 150] },
}
const vistasDe = ({ x, z, yaw, dist = [170, 105] }) => ({
  arriba: { x, z, dist: dist[0], yaw: 0, pitch: 1.1 },
  costado: { x, z, dist: dist[1], yaw, pitch: 0.36 },
})
const lista = (valor) => valor?.split(',').map((v) => v.trim()).filter(Boolean)
const [soloTemplo, soloEpoca, soloVista] = [lista(process.env.TEMPLO), lista(process.env.TEMPLO_EPOCA), lista(process.env.TEMPLO_VISTA)]
const enTinta = process.env.TEMPLO_MODO === 'tinta'
for (const id of soloTemplo ?? []) if (!TEMPLOS[id]) throw new Error(`TEMPLO desconocido: ${id}`)

const GPU = process.env.TEMPLO_GPU === '1'
const browser = await chromium.launch({ args: GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await mkdir(carpeta, { recursive: true })
  await page.goto(`${url}?capture&sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 180000 })
  await page.evaluate((tinta) => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 8999
    window.lab.alternarColor(!tinta)
    window.lab.alternarMarcas?.(false)
  }, enTinta)
  await page.waitForFunction((tinta) => window.lab.ciudad.U.uColor.value === (tinta ? 0 : 1), enTinta, { timeout: 60000 })
  await page.waitForTimeout(4000)
  for (const [epoca, año] of AÑOS.filter(([, año]) => !soloEpoca || soloEpoca.includes(año))) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 300000 })
    for (const [id, templo] of Object.entries(TEMPLOS).filter(([id]) => !soloTemplo || soloTemplo.includes(id))) {
      for (const [nombre, vista] of Object.entries(vistasDe(templo)).filter(([nombre]) => !soloVista || soloVista.includes(nombre))) {
        await page.evaluate((v) => { window.lab.cam.jump(v); window.lab.pedirCuadro(6) }, vista)
        await page.waitForTimeout(4500)
        await page.screenshot({ path: `${carpeta}/${id}-${prefijo}-${año}-${nombre}${enTinta ? '-tinta' : ''}.png`, timeout: 400000 })
        console.log(`captura ${id} ${prefijo} ${año} ${nombre}`)
      }
    }
  }
} finally {
  await browser.close()
}
