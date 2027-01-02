// Los tranvías de cerca, con la misma cámara en dos ramas:
//   node tests/e2e/capturas-tranvia-modelo.mjs <url> <carpeta> <prefijo> [1911|1889] [tomas]
// La cámara se pone a la altura de una persona, delante del coche en un punto fijo de su recorrido. Usa la GPU.
// `tomas`: cuáles, separadas por comas; «lejos» corta la descarga de los modelos de Blender para ver el sencillo.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const [url = 'http://localhost:5199/', carpeta = 'capturas', prefijo = 'despues', año = '1911', cuales = 'color,tinta'] = process.argv.slice(2)
const EPOCA = { 1889: 3, 1911: 4 }[año]
if (!EPOCA) throw new Error(`no hay tranvías en ${año}`)
// segundo del recorrido, ángulo respecto de la marcha, metros, alto de la cámara y del punto que mira
const VISTA = { 1911: { segundo: 62, giro: 0.42, d: 9.5, alto: 1.9, mira: 1.9, adelante: 0 }, 1889: { segundo: 62, giro: 0.5, d: 8.5, alto: 1.8, mira: 1.3, adelante: 2 } }[año]
const TOMAS = {
  color: {}, tinta: { color: false },
  costado: { giro: 1.57, d: 9 }, izquierda: { giro: -0.75, d: 8 }, caballos: { giro: 0.35, d: 5, alto: 1.6 }, detras: { giro: 2.6, d: 8, alto: 2.2 },
  parado: { segundo: 5 }, curva: { enCurva: true, giro: 0.9, d: 9, alto: 6.5 }, lejos: { sencillo: true },
}
const tomas = cuales.split(',').map((id) => ({ id, color: true, ...VISTA, ...TOMAS[id] }))
const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] })

async function abrir(sencillo) {
  const page = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  if (sencillo) await page.route(/tranvias-mov\/modelo\/.*\.pak|(caballos-)?(cerca|media)[^/]*\.pak/, (r) => r.abort())
  await page.goto(`${url}?sinintro&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo && window.lab.casasListas, null, { timeout: 60000 })
  await page.addStyleTag({ content: 'body > :not(#view) { visibility: hidden }' })
  await page.evaluate((e) => { window.lab.levantar(true); window.lab.ciudad.U.uOla.value = 1e5; window.lab.alternarMarcas?.(false); window.lab.lineaDeTiempo.elegir(e) }, EPOCA)
  await page.waitForFunction((e) => window.lab.tranvias?.epoca === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, EPOCA, { timeout: 60000 })
  return page
}

async function tomar(page, { id, color, ...v }) {
  await page.evaluate(async ({ segundo, enCurva }) => {
    const { lab } = window
    const { ruta } = lab.tranvias.tranvias[0]
    const poner = async (s) => { lab.fijarTranvia(ruta, s); lab.pedirCuadro(3); await new Promise((ok) => setTimeout(ok, 60)) }
    await poner(segundo)
    for (let s = segundo; enCurva && s < 400; s += 3) { // la primera curva cerrada del recorrido
      await poner(s)
      const [a, b] = lab.tranvias.tranvias[0].vehiculos
      if (b && Math.abs(Math.sin(a.rumbo - b.rumbo)) > 0.25) break
    }
  }, v)
  await page.evaluate(({ giro, d, alto, mira, adelante }) => {
    const { lab } = window
    const { vehiculos } = lab.tranvias.tranvias[0]
    const c = vehiculos.find((x) => x.tipo === 'coche') ?? vehiculos[0]
    const [x, z, a] = [c.x + Math.cos(c.rumbo) * adelante, c.z + Math.sin(c.rumbo) * adelante, c.rumbo + giro]
    lab.cielo.deLejos ??= lab.cielo.mostrar
    lab.cielo.mostrar = (_, modo) => lab.cielo.deLejos(1, modo) // como a pie: el mapa de lejos no lleva cielo
    lab.cam.update = () => {
      const camara = lab.camera
      Object.assign(camara, { fov: 42, near: 0.1 })
      camara.position.set(x + Math.cos(a) * d, c.y + alto, z + Math.sin(a) * d)
      camara.lookAt(x, c.y + mira, z)
      camara.updateProjectionMatrix()
      camara.updateMatrixWorld()
      return true
    }
  }, v)
  await page.evaluate((si) => { window.lab.alternarColor(si); window.lab.pedirCuadro(5) }, color)
  await page.waitForTimeout(3000)
  await page.screenshot({ path: `${carpeta}/${prefijo}-${id}.png` })
}

try {
  await mkdir(carpeta, { recursive: true })
  for (const sencillo of [false, true]) {
    const suyas = tomas.filter((t) => Boolean(t.sencillo) === sencillo)
    if (!suyas.length) continue
    const page = await abrir(sencillo)
    for (const t of suyas) await tomar(page, t)
    await page.close()
  }
} finally {
  await navegador.close()
}
