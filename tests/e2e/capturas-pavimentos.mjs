// Vistas del pavimento de las calles (no es un test; #1003):
//   node tests/e2e/capturas-pavimentos.mjs [url] [carpeta] [año] [parámetros de la página]
// Las mismas cámaras en cada corrida, para comparar dos ramas. Usa la GPU del equipo. FILTRO=expresión elige las tomas.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const [url = 'http://localhost:5199/', carpeta = 'test-results/capturas-pavimentos', año = '1772', extra = ''] = process.argv.slice(2)
const EPOCA = [1772, 1843, 1889, 1911, 1936, 1946].indexOf(Number(año)) + 1
if (EPOCA < 1) throw new Error(`${año} no está en la línea de tiempo`)
const ERRORES = []
const VISTAS = {
  ciudad: { x: 0, z: 150, dist: 2600, yaw: 0, pitch: 0.95 },
  centro: { x: 20, z: 60, dist: 700, yaw: 0.35, pitch: 0.75 },
  cuadras: { x: 60, z: -42, dist: 190, yaw: 0.5, pitch: 0.7 },
  esquina: { x: 60, z: -42, dist: 45, yaw: 0.6, pitch: 0.75 },
  piedra: { x: 60, z: -42, dist: 14, yaw: 0.6, pitch: 1.1 },
  rasante: { x: 78, z: -120, dist: 60, yaw: 0.17, pitch: 0.22 },
  orilla: { x: -535, z: 350, dist: 170, yaw: 0.3, pitch: 0.8 }, // el puente del Caroata: de piedra a tierra
  // a la altura de los ojos
  calle: { x: 182, z: 43, yaw: -0.19, apie: true },
  cruce: { x: 170, z: -24, yaw: -1.75, apie: true },
  barrio: { x: 700, z: -330, dist: 260, yaw: 0.4, pitch: 0.7 },
}

mkdirSync(carpeta, { recursive: true })
const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] })
const pagina = await navegador.newPage({ viewport: { width: 1600, height: 1000 } })
pagina.on('pageerror', (e) => ERRORES.push(e.message))
pagina.on('console', (m) => { if (/shader error|validate_status/i.test(m.text())) ERRORES.push(m.text().slice(0, 1500)) })
await pagina.goto(`${url}?capture&sinintro&sinsw&pesado${extra ? `&${extra}` : ''}`)
await pagina.waitForFunction(() => window.lab?.ready && window.lab.relieve && window.lab.lineaDeTiempo && window.lab.hitos, null, { timeout: 120000 })
await pagina.addStyleTag({ content: '#epocas, #botones, #leyenda { visibility: hidden !important; }' })
await pagina.evaluate((k) => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.alternarColor(true)
  window.lab.ciudad.U.uColor.value = 1
  window.lab.lineaDeTiempo.elegir(k)
}, EPOCA)
await pagina.waitForTimeout(1500)
await pagina.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 8999 })
await pagina.waitForTimeout(3500)
const filtro = new RegExp(process.env.FILTRO ?? '')
for (const [nombre, vista] of Object.entries(VISTAS).filter(([n]) => filtro.test(n))) {
  await pagina.evaluate(async ({ apie, ...v }) => {
    window.lab.cam.jump({ dist: 60, pitch: 0.6, ...v })
    if (apie) (window.lab.aPie.entrar ? window.lab.aPie : await window.lab.aPie.pedir()).entrar()
    window.lab.pedirCuadro(4)
  }, vista)
  await pagina.waitForTimeout(1800)
  await pagina.evaluate(() => window.lab.pedirCuadro(4))
  await pagina.waitForTimeout(300)
  await pagina.screenshot({ path: `${carpeta}/${nombre}-${año}.png`, timeout: 60000 })
  if (vista.apie) await pagina.evaluate(() => window.lab.aPie.salir?.())
}
await navegador.close()
if (ERRORES.length) { console.error(ERRORES.join('\n')); process.exitCode = 1 }
