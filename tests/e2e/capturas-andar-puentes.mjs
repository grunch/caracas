// Capturas comparables de #600 en el Puente de Hierro de 1911: node tests/e2e/capturas-andar-puentes.mjs [url] [carpeta] [prefijo]
// - tablero: a pie por el eje, a un cuarto del largo, mirando al sur;
// - costado: a pie 10 m al oeste del eje, después de caminar 45 s hacia el sur (¿cruzó el cauce?);
// - coche: el vehículo de 1911 a un cuarto del largo, visto desde atrás.
// Imprime, por cada una, dónde quedó (u: metros desde el centro a lo largo del eje, + al sur; lado: al costado) y la
// altura de la cámara contra la rasante y el terreno.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? 'http://localhost:5199/'
const carpeta = process.argv[3] ?? 'capturas-andar-puentes'
const prefijo = process.argv[4] ?? 'despues'
const CABEZAS = [[9447.5, 9364.8], [9430.3, 9518.7]] // CALCE_HIERRO (src/hitos/datos/puentes-guaire.js)

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
page.on('pageerror', (e) => console.error('pageerror:', e.message))
await mkdir(carpeta, { recursive: true })
await page.goto(`${url}?capture&sinintro&sinsw`)
await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.casasListas, null, { timeout: 300000 })
await page.evaluate(() => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5
  window.lab.ciudad.U.uOlaEpoca.value = 8999
  window.lab.alternarColor(true)
  window.lab.alternarMarcas?.(false)
  window.lab.lineaDeTiempo.elegir(4)
})
await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 4 && window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 300000 })

/** La cámara del mapa sobre el eje (`lado` metros al costado), `u` metros del centro, mirando al sur. */
const ponerCamara = (u, lado) => page.evaluate(({ cabezas, u, lado }) => {
  const [a, b] = cabezas.map(([px, py]) => window.lab.coords.aMundo(px, py))
  const largo = Math.hypot(b.x - a.x, b.z - a.z)
  const eje = { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo }
  const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
  window.lab.cam.jump({ x: c.x + eje.x * u - eje.z * lado, z: c.z + eje.z * u + eje.x * lado, dist: 5, yaw: -Math.atan2(eje.x, -eje.z), pitch: 0.5 })
}, { cabezas: CABEZAS, u, lado })
/** Dónde está el que anda (`modo`: aPie o enCoche) y a qué altura, contra la rasante y el terreno. */
const donde = (modo) => page.evaluate(({ cabezas, modo }) => {
  const { coords, sueloEn } = window.lab
  const [a, b] = cabezas.map(([px, py]) => coords.aMundo(px, py))
  const largo = Math.hypot(b.x - a.x, b.z - a.z)
  const eje = { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo }
  const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
  const { x, z } = window.lab[modo].estado
  const u = (x - c.x) * eje.x + (z - c.z) * eje.z
  const t = Math.min(1, Math.max(0, (u + largo / 2) / largo))
  const rasante = sueloEn(a.x, a.z) + (sueloEn(b.x, b.z) - sueloEn(a.x, a.z)) * t
  const r = (n) => Math.round(n * 100) / 100
  return { u: r(u), lado: r(-(x - c.x) * eje.z + (z - c.z) * eje.x), ojo: r(window.lab.camera.position.y), rasante: r(rasante), suelo: r(sueloEn(x, z)) }
}, { cabezas: CABEZAS, modo })
/** Entra al modo (aPie o enCoche) por window.lab: en ?capture los botones no están a la vista. */
async function entrar(modo) {
  for (let i = 0; i < 60; i++) {
    const dentro = await page.evaluate(async (m) => {
      const d = window.lab[m]
      const real = d.pedir ? await d.pedir() : d
      return real.entrar()
    }, modo)
    if (dentro) return
    await page.waitForTimeout(1000)
  }
  throw new Error(`no entró a ${modo}`)
}
/** Avanza `pasos` cuadros de 0,05 s con la tecla apretada, sin esperar al bucle de la página. */
async function andar(modo, tecla, pasos, hastaU = Infinity) {
  await page.keyboard.down(tecla)
  await page.evaluate(({ cabezas, modo, pasos, hastaU }) => {
    const [a, b] = cabezas.map(([px, py]) => window.lab.coords.aMundo(px, py))
    const largo = Math.hypot(b.x - a.x, b.z - a.z)
    const eje = { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo }
    const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
    for (let i = 0; i < pasos; i++) {
      window.lab[modo].update(0.05)
      const { x, z } = window.lab[modo].estado
      if ((x - c.x) * eje.x + (z - c.z) * eje.z >= hastaU) break
    }
  }, { cabezas: CABEZAS, modo, pasos, hastaU })
  await page.keyboard.up(tecla)
}
const sacar = async (nombre, datos) => {
  await page.evaluate(() => window.lab.pedirCuadro(6))
  await page.waitForTimeout(4000)
  await page.screenshot({ path: `${carpeta}/${prefijo}-1911-${nombre}.png`, timeout: 400000 })
  console.log(`${prefijo} ${nombre}`, JSON.stringify(datos))
}

// a pie por el eje, hasta un cuarto del largo
await ponerCamara(-54, 0)
await entrar('aPie')
await andar('aPie', 'KeyW', 900, -19.4)
await sacar('tablero', await donde('aPie'))
await page.evaluate(() => window.lab.aPie.salir())

// a pie, 10 m al oeste del eje, 45 s hacia el sur
await ponerCamara(-54, -10)
await entrar('aPie')
await andar('aPie', 'KeyW', 900)
await sacar('costado', await donde('aPie'))
await page.evaluate(() => window.lab.aPie.salir())

// en coche por el eje, hasta un cuarto del largo, y frena
await ponerCamara(-54, 0)
await entrar('enCoche')
await andar('enCoche', 'KeyW', 400, -25)
await page.keyboard.down('KeyS')
await page.evaluate(() => { for (let i = 0; i < 500 && window.lab.enCoche.estado.velocidad > 0.05; i++) window.lab.enCoche.update(0.01) })
await page.keyboard.up('KeyS')
await sacar('coche', await donde('enCoche'))
await browser.close()
