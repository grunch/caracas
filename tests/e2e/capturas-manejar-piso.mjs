// CON_GPU=1 dibuja con la GPU (con el render por software tarda varios minutos).
// El vehículo sobre el piso que se ve (1911), desde el mismo sitio en main y en la rama.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { HITOS } from '../../src/hitos/datos/index.js'

const url = process.argv[2] || 'http://localhost:4173/'
const destino = process.argv[3] || 'docs/capturas/manejar-piso/despues'
// (da, db): metros desde el centro del hito en su marco; `rumbo`: a dónde apunta el vehículo, también en su marco
const VISTAS = [
  { nombre: 'plaza-bolivar', hito: 'plaza-bolivar', da: -13, db: 0, rumbo: 0 },
  { nombre: 'plaza-bolivar-bordillo', hito: 'plaza-bolivar', da: 0, db: 42.5, rumbo: 0 },
  { nombre: 'plaza-panteon', hito: 'plaza-panteon', da: 0, db: 25, rumbo: 0 },
  { nombre: 'calle', hito: 'plaza-bolivar', da: 0, db: -140, rumbo: 0 },
]
await mkdir(destino, { recursive: true })
const navegador = await chromium.launch({ args: process.env.CON_GPU ? ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const pagina = await navegador.newPage({ viewport: { width: 800, height: 600 } })
  pagina.on('pageerror', (e) => console.log('ERROR', e.message))
  await pagina.goto(`${url}?capture&sinintro&sinsw`, { timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.lineaDeTiempo && window.lab.relieve, null, { timeout: 300000 })
  await pagina.evaluate(() => { const l = window.lab; l.levantar(true); l.alternarColor(true); l.alternarMarcas(false); l.ciudad.U.uOla.value = 1e5; l.lineaDeTiempo.elegir(4) })
  await pagina.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 4 && window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 180000 })
  for (const v of VISTAS) {
    await pagina.evaluate(({ vista, h }) => {
      const l = window.lab
      const [n, o] = [Math.hypot(...h.eje), l.coords.aMundo(h.x, h.y)]
      const x = o.x + (vista.da * h.eje[0] - vista.db * h.eje[1]) / n
      const z = o.z + (vista.da * h.eje[1] + vista.db * h.eje[0]) / n
      l.cam.jump({ x, z, dist: 60, yaw: -vista.rumbo - Math.atan2(h.eje[1], h.eje[0]), pitch: 0.9 })
    }, { vista: v, h: (({ x, y, eje }) => ({ x, y, eje }))(HITOS.find((o) => o.id === v.hito)) })
    await pagina.evaluate(() => document.getElementById('manejar').click())
    await pagina.waitForFunction(() => window.lab.enCoche.activo, null, { timeout: 120000 })
    await pagina.waitForTimeout(4000)
    await pagina.screenshot({ path: `${destino}/${v.nombre}.jpg`, type: 'jpeg', quality: 85, timeout: 180000 })
    console.log(v.nombre, JSON.stringify(await pagina.evaluate(() => {
      const { enCoche, camera, sueloEn } = window.lab
      const e = enCoche.estado
      return { ...e, camaraSobreElTerreno: camera.position.y - sueloEn(e.x, e.z) }
    })))
    await pagina.evaluate(() => window.lab.enCoche.salir())
  }
} finally { await navegador.close() }
