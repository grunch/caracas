// Capturas de control de la Plaza El Venezolano y el mercado de San Jacinto (#639; no es un test): la misma cámara en
// main y en la rama, en 1936, desde arriba y a pie de calle, en tinta y en color.
// node tests/e2e/capturas-plaza-venezolano.mjs [url] [carpeta]   (PV_GPU=1 usa la GPU de la máquina)
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5241/'
const carpeta = process.argv[3] ?? 'docs/capturas/plaza-venezolano-1936'
// metros del mundo: el pedestal del plano de 1936, píxel (9340,5; 7077,5), en el centro de la plaza de ese plano
const PLAZA = { x: 186, z: 119 }
const VISTAS = [
  // desde arriba, con la cuadra entera: la plaza, el mercado en L, el pasaje y las casas del sur
  { nombre: 'cenital', x: PLAZA.x + 45, z: PLAZA.z + 25, dist: 300, yaw: 0, pitch: 1.5 },
  // casi a pie de calle (unos 7 m), desde la esquina de la calle del oeste: la plaza, el escalón y el mercado detrás
  { nombre: 'calle', x: PLAZA.x, z: PLAZA.z, dist: 55, yaw: 5.6, pitch: 0.12 },
  // a unos 4 m del suelo, al norte de la estatua y mirándola de frente: la figura, el pedestal y las jaulas (#639)
  { nombre: 'estatua', x: PLAZA.x, z: PLAZA.z + 2, dist: 24, yaw: 2.92, pitch: 0.16 },
]
// PV_EPOCAS=4:1911,5:1936 elige otras épocas (índice de la línea de tiempo y año del archivo)
const EPOCAS = process.env.PV_EPOCAS
  ? process.env.PV_EPOCAS.split(',').map((par) => { const [e, año] = par.split(':'); return [Number(e), año] })
  : [[5, '1936'], [6, '1946']]
const gpu = process.env.PV_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const navegador = await chromium.launch({ args: gpu })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 900 } })
  const errores = []
  pagina.on('pageerror', (e) => errores.push(e.message))
  await mkdir(carpeta, { recursive: true })
  await pagina.goto(`${url}?capture&sinintro&sinsw`, { timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.lineaDeTiempo, null, { timeout: 300000 })
  await pagina.evaluate(() => { const l = window.lab; l.levantar(true); l.alternarMarcas(false); l.ciudad.U.uOla.value = 1e5 })
  for (const [epoca, año] of EPOCAS) {
    await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca, { timeout: 180000 })
    for (const color of [true, false]) {
      await pagina.evaluate((c) => window.lab.alternarColor(c), color)
      await pagina.waitForFunction((c) => window.lab.ciudad.U.uColor.value === (c ? 1 : 0), color, { timeout: 60000 })
      for (const { nombre, ...camara } of VISTAS) {
        await pagina.evaluate((c) => { window.lab.cam.jump(c); window.lab.pedirCuadro(4) }, camara)
        await pagina.waitForTimeout(2500)
        const archivo = `${carpeta}/${año}-${nombre}-${color ? 'color' : 'tinta'}.png`
        await pagina.screenshot({ path: archivo, timeout: 180000 })
        console.log(`captura ${archivo}`)
      }
    }
  }
  await writeFile(`${carpeta}/resultado.json`, JSON.stringify({ errores, url }, null, 2))
  if (errores.length) throw new Error(errores.join('\n'))
} finally {
  await navegador.close()
}
