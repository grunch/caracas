import { test, expect } from '@playwright/test'

test('el desglose solo llega con medir', async ({ page }) => {
  const rutas = []
  page.on('request', r => rutas.push(r.url()))
  await page.goto('/?sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready)
  expect(rutas.some(r => r.includes('/graficos/medicion.js'))).toBe(false)
})

test('las llamadas y triángulos coinciden con WebGL2 al volver del laboratorio', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 })
  await page.goto('/?sinintro&medir&laboratorio=1&graficos=experimental&pesado&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab.laboratorio)
  await expect(page.locator('#medir')).toBeVisible()
  await expect(page.locator('#medir')).toContainText('friso')
  const lecturas = await page.evaluate(async () => {
    const { cam, medicion, renderer, laboratorio } = window.lab
    const gl = renderer.getContext()
    const traza = { llamadas: 0, triangulos: 0 }
    for (const nombre of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const original = gl[nombre].bind(gl)
      gl[nombre] = (...args) => {
        traza.llamadas++
        const n = args[nombre.includes('Arrays') ? 2 : 1]
        if (args[0] === gl.TRIANGLES) traza.triangulos += n * (nombre.endsWith('Instanced') ? args.at(-1) : 1) / 3
        return original(...args)
      }
    }
    const iniciar = medicion.iniciar
    medicion.iniciar = () => {
      iniciar()
      traza.llamadas = traza.triangulos = 0
    }
    async function leer() {
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
      return { traza: { ...traza }, ...medicion.leer() }
    }
    const datos = [await leer()]
    laboratorio.cerrar()
    for (const dist of [1500, 7000, 35]) {
      cam.jump({ x: 0, z: 0, dist, yaw: 0, pitch: 0.8 })
      datos.push(await leer())
    }
    return datos
  })
  for (const [i, { total, traza, categorias, pases }] of lecturas.entries()) {
    expect(total.llamadas).toBeGreaterThan(0)
    expect(total).toMatchObject(traza)
    expect(pases.escena.llamadas).toBeGreaterThan(0)
    if (!i) {
      expect(categorias.friso.texturas).toBeGreaterThan(0)
      expect(categorias.sombra.texturas).toBeGreaterThan(0)
      expect(pases.sombra.llamadas).toBeGreaterThan(0)
    } else {
      expect(categorias.friso).toBeUndefined()
      expect(categorias.teja).toBeUndefined()
    }
  }
  await expect(page.locator('#medir')).toContainText('MiB est.')
})
