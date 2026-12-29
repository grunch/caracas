// CON_GPU=1 dibuja con la GPU (con el render por software tarda varios minutos).
// La vista a pie en las plazas (1911): la altura de los ojos sobre el piso que se ve. Misma cámara en main y en la rama.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { HITOS } from '../../src/hitos/datos/index.js'

const url = process.argv[2] || 'http://localhost:4173/'
const destino = process.argv[3] || 'docs/capturas/ojos-a-pie/despues'
// (da, db): metros desde el centro del hito en su marco; `rumbo`: a dónde se mira, también en su marco
const VISTAS = [
  { nombre: 'plaza-bolivar', hito: 'plaza-bolivar', da: -8.95, db: 8.95, rumbo: Math.PI / 4 }, // a 1,35 m de un farol
  { nombre: 'plaza-panteon', hito: 'plaza-panteon', da: 0, db: 25, rumbo: 0 },
]
await mkdir(destino, { recursive: true })
const navegador = await chromium.launch({ args: process.env.CON_GPU ? ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const pagina = await navegador.newPage({ viewport: { width: 800, height: 800 } })
  const inicio = Date.now()
  await pagina.goto(`${url}?capture&sinintro&sinsw`, { timeout: 300000 })
  await pagina.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.lineaDeTiempo && window.lab.relieve, null, { timeout: 300000 })
  await pagina.evaluate(() => { const l = window.lab; l.levantar(true); l.alternarColor(true); l.alternarMarcas(false); l.ciudad.U.uOla.value = 1e5; l.lineaDeTiempo.elegir(4) })
  await pagina.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 4 && window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 180000 })
  console.log('listo en', Date.now() - inicio, 'ms ·', await pagina.evaluate(() => { const g = window.lab.renderer.getContext(); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) }))
  for (const v of VISTAS) {
    await pagina.evaluate(({ vista, h }) => {
      const l = window.lab
      const [n, o] = [Math.hypot(...h.eje), l.coords.aMundo(h.x, h.y)]
      const x = o.x + (vista.da * h.eje[0] - vista.db * h.eje[1]) / n
      const z = o.z + (vista.da * h.eje[1] + vista.db * h.eje[0]) / n
      l.cam.jump({ x, z, dist: 60, yaw: -vista.rumbo - Math.atan2(h.eje[1], h.eje[0]), pitch: 0.9 })
    }, { vista: v, h: (({ x, y, eje }) => ({ x, y, eje }))(HITOS.find((o) => o.id === v.hito)) })
    await pagina.evaluate(() => document.getElementById('caminar').click())
    await pagina.waitForFunction(() => window.lab.aPie.activo, null, { timeout: 120000 })
    await pagina.waitForTimeout(4000)
    const medida = await pagina.evaluate(() => { const { aPie, camera, sueloEn } = window.lab; const e = aPie.estado; return { ...e, ojosSobreElTerreno: camera.position.y - sueloEn(e.x, e.z) } })
    await pagina.screenshot({ path: `${destino}/${v.nombre}.jpg`, type: 'jpeg', quality: 85, timeout: 180000 })
    console.log(v.nombre, JSON.stringify(medida))
    await pagina.evaluate(() => window.lab.aPie.salir())
  }
} finally { await navegador.close() }
