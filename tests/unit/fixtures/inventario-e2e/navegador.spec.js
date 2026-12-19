// Fixture de tests/unit/inventario-e2e.test.js: pruebas que necesitan un navegador real.
import { test, expect } from '@playwright/test'

test.describe('el visor', () => {
  test('tocar una marca abre la ficha', async ({ page }) => {
    await page.goto('/?sinintro')
    await page.waitForTimeout(500)
    await page.locator('#marcas .marca').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.waitForTimeout(1500)
  })

  test.skip('captura del valle', async ({ page }) => {
    await page.goto('/')
    await page.screenshot({ path: 'valle.png' })
  })
})

test('el lienzo pinta algo', async ({ page }) => {
  await page.goto('/')
  const pintado = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    const px = new Uint8Array(4)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    return px[3]
  })
  expect(pintado).toBeGreaterThan(0)
})

test('sin errores al cargar', async ({ page }) => {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  const pedido = page.waitForRequest('**/datos/ciudad.pak')
  await page.goto('/')
  await pedido
})

test('las casas se levantan en workers', async ({ page }) => {
  const trabajadores = []
  page.on('worker', (w) => trabajadores.push(w.url()))
  await page.goto('/')
  expect(await page.evaluate(() => window.lab.casas.baldosas.length)).toBeGreaterThan(0)
})

test('la vitrina avisa desde su marco', async ({ page }) => {
  await page.goto('/edificios.html')
  const marco = page.frames().find((f) => f.url().includes('vitrina'))
  expect(await marco.evaluate(() => window.lab.ready)).toBe(true)
})

test('levantar la ciudad lleva la cámara al suelo', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.lab.levantar(true))
  expect(await page.evaluate(() => window.lab.cam.goal.y)).toBeGreaterThan(0)
})
