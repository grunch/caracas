// Capturas de la Casa del Vínculo a la altura de los ojos (#1055), con la misma cámara en main y en la rama:
//   node tests/e2e/capturas-casa-vinculo.mjs [url] [carpeta] [prefijo]
// VINCULO_VISTA=1911-esquina,1936-esquina saca solo esas vistas; CON_GPU=1 dibuja con la GPU.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'docs/capturas/casa-vinculo'
const prefijo = process.argv[4] ?? 'despues'
// `ojo` y `mira`, en píxeles del mosaico de 1936: de dónde se mira y hacia dónde
const VISTAS = [
  { nombre: '1911-esquina', epoca: 4, ojo: [9041, 6971], mira: [9066, 6999] }, // de frente a la ochava, desde la plaza
  { nombre: '1911-muller', epoca: 4, ojo: [9042, 6984], mira: [9075, 6996] }, // como la postal: hacia San Jacinto
  { nombre: '1911-sociedad', epoca: 4, ojo: [9034, 7006], mira: [9058, 7016] }, // el frente hacia Sociedad
  { nombre: '1936-esquina', epoca: 5, ojo: [9029, 6941], mira: [9054, 6968] },
  { nombre: '1936-sociedad', epoca: 5, ojo: [9026, 6962], mira: [9046, 6988] },
  { nombre: '1946-esquina', epoca: 6, ojo: [9029, 6941], mira: [9054, 6968] },
]
const AEREAS = [4, 5].map((epoca) => ({ nombre: `${epoca === 4 ? 1911 : 1936}-aerea`, epoca, centro: [9085, 7010] }))
const solo = process.env.VINCULO_VISTA?.split(',')

await mkdir(carpeta, { recursive: true })
const navegador = await chromium.launch({ args: process.env.CON_GPU ? ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
  await pagina.goto(`${url}?capture&sinintro&sinsw`, { timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.lineaDeTiempo && window.lab.relieve, null, { timeout: 300000 })
  await pagina.evaluate(() => { const l = window.lab; l.levantar(true); l.alternarColor(true); l.alternarMarcas?.(false); l.ciudad.U.uOla.value = 1e5 })
  let actual = null
  for (const v of [...VISTAS, ...AEREAS].filter((v) => !solo || solo.includes(v.nombre))) {
    if (v.epoca !== actual) {
      await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), v.epoca)
      await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, v.epoca, { timeout: 300000 })
      actual = v.epoca
    }
    await pagina.evaluate(({ ojo, mira, centro }) => {
      const l = window.lab
      if (centro) { const c = l.coords.aMundo(...centro); l.cam.jump({ ...c, dist: 95, yaw: -0.6, pitch: 0.75 }); return }
      const [o, m] = [l.coords.aMundo(...ojo), l.coords.aMundo(...mira)]
      l.cam.jump({ ...o, dist: 40, yaw: Math.atan2(o.x - m.x, o.z - m.z), pitch: 0.9 })
    }, v)
    if (!v.centro) {
      await pagina.evaluate(() => document.getElementById('caminar').click())
      await pagina.waitForFunction(() => window.lab.aPie.activo, null, { timeout: 120000 })
    }
    await pagina.evaluate(() => window.lab.pedirCuadro(6))
    await pagina.waitForTimeout(4000)
    await pagina.screenshot({ path: `${carpeta}/${prefijo}-${v.nombre}.png`, timeout: 400000 })
    const { x, z } = await pagina.evaluate(() => window.lab.aPie.activo ? window.lab.aPie.estado : window.lab.cam)
    console.log(`${prefijo}-${v.nombre}`, x?.toFixed?.(2), z?.toFixed?.(2))
    if (!v.centro) await pagina.evaluate(() => window.lab.aPie.salir())
  }
} finally {
  await navegador.close()
}
