import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

// Manejar (T62): sube al vehículo de la época, anda, cambia la vista y de vehículo, y se baja con Esc.
test.use({ viewport: { width: 900, height: 560 } })

test('«Manejar» sube al vehículo de la época; anda, V cambia la vista, N cambia de vehículo y Esc se baja', async ({ page }) => {
  test.setTimeout(360000) // espera a que lleguen las casas y maneja unos segundos: la entrada sola puede llevar 120 s
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  // en el paseo de la Plaza Bolívar, al oeste del monumento
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000; window.lab.cam.jump({ x: -13, z: 0, dist: 200, yaw: 0, pitch: 0.9 }) })
  const boton = page.locator('#manejar')
  // las casas llegan después de ready: se sube cuando están
  await entrarAlModo(page, { boton: 'manejar', modo: 'enCoche' })

  await expect(page.locator('body')).toHaveClass(/modo-manejar/)
  await expect(boton).toHaveText('Volver al mapa')
  await expect(page.locator('#caminar')).toBeHidden()
  const vehiculo = await page.evaluate(() => window.lab.enCoche.vehiculo.nombre)
  await expect(page.locator('#modo .titulo')).toHaveText(new RegExp(`^${vehiculo} · \\d+ km/h$`))

  // va sobre el pavimento de la plaza, que se dibuja 0,37 m sobre el terreno (los pisos llegan aparte): desde la cabina,
  // la vista queda a 1,70 m de él
  await page.keyboard.press('KeyV')
  await expect.poll(() => page.evaluate(() => {
    const { enCoche, camera, sueloEn } = window.lab
    return camera.position.y - sueloEn(enCoche.estado.x, enCoche.estado.z)
  }), { timeout: 30000 }).toBeCloseTo(2.07, 1)
  await page.keyboard.press('KeyV')

  // anda: hacia adelante o, si arrancó contra una pared, marcha atrás
  const antes = await page.evaluate(() => window.lab.enCoche.estado)
  async function avanzar(tecla) {
    await page.keyboard.down(tecla)
    try {
      // Con WebGL por software, 2,5 segundos pueden ser un solo cuadro. Esperar
      // el desplazamiento real o varios cuadros detenido contra una pared.
      return await page.evaluate(async ({ x, z }) => {
        let detenido = 0
        while (detenido < 4) {
          await new Promise(fin => requestAnimationFrame(fin))
          const e = window.lab.enCoche.estado
          if (Math.hypot(e.x - x, e.z - z) > 0.1) return true
          detenido = e.velocidad === 0 ? detenido + 1 : 0
        }
        return false
      }, antes)
    } finally {
      await page.keyboard.up(tecla)
    }
  }
  if (!await avanzar('KeyW')) await avanzar('KeyS')
  const ahora = await page.evaluate(() => window.lab.enCoche.estado)
  expect(Math.hypot(ahora.x - antes.x, ahora.z - antes.z)).toBeGreaterThan(0.1)

  await page.keyboard.press('KeyV')
  expect(await page.evaluate(() => window.lab.enCoche.vista)).toBe('cabina')
  await page.keyboard.press('KeyN')
  await page.keyboard.press('KeyB') // la bocina no rompe nada

  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/modo-manejar/)
  await expect(boton).toHaveText('Manejar')
  expect(await page.evaluate(() => window.lab.camera.near)).toBe(5)
  expect(errores).toEqual([])
})

test.describe('mando táctil de Manejar', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('acelera y gira con el disco, lo centra al soltar y lo comparte con Caminar', async ({ page }) => {
    test.setTimeout(360000)
    await page.goto('/?sinintro&minimo&sombras=0&contorno=0&grano=0')
    await page.waitForFunction(() => window.lab?.ready)
    await entrarAlModo(page, { boton: 'manejar', modo: 'enCoche' })
    const mando = page.getByRole('group', { name: 'Dirección del vehículo' })
    await expect(mando).toBeVisible()
    for (const [width, height] of [[320, 568], [740, 360], [390, 844]]) {
      await page.setViewportSize({ width, height })
      const r = await mando.boundingBox()
      const botones = await page.locator('#botones').boundingBox()
      expect(r.x + r.width).toBeLessThanOrEqual(botones.x)
      expect(r.y + r.height).toBeLessThanOrEqual(height)
    }
    const cdp = await page.context().newCDPSession(page)
    const r = await mando.boundingBox()
    const punto = { x: r.x + r.width / 2, y: r.y + 15, id: 0 }
    const estado = () => page.evaluate(() => window.lab.enCoche.estado)
    const antes = await estado()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [punto] })
    await expect.poll(async () => (await estado()).velocidad, { timeout: 30000 }).toBeGreaterThan(0)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...punto, x: punto.x + 30 }] })
    await expect.poll(async () => (await estado()).rumbo, { timeout: 30000 }).toBeGreaterThan(antes.rumbo)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(mando.locator('i')).toHaveCSS('transform', 'none')
    await page.locator('#manejar').tap()
    await expect(page.locator('#mando-pie')).toBeHidden()
    await entrarAlModo(page, { boton: 'caminar', modo: 'aPie' })
    await expect(page.getByRole('group', { name: 'Dirección de la caminata' })).toBeVisible()
  })
})
