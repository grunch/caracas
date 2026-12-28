import { test, expect } from '@playwright/test'

test.use({ reducedMotion: 'reduce', viewport: { width: 640, height: 440 } })
test('la luz permanece fija durante una vuelta de la plaza', async ({ page }) => {
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  page.on('console', m => {
    if (/shader error|VALIDATE_STATUS false|INVALID_OPERATION|too many texture/i.test(m.text())) errores.push(m.text())
  })
  await page.addInitScript(() => localStorage.setItem('caracas:intro-vista','1'))
  await page.goto('/?luz=fisica&quieto&sombras=1024')
  await page.waitForFunction(() => window.lab?.ready && lab.casasListas && lab.hitos)
  await page.locator('#visitar-plaza').click()
  await page.evaluate(() => {
    lab.alternarColor(true)
    lab.ciudad.U.uColor.value = 1
    lab.ciudad.U.uOla.value = 1e5
    lab.pedirCuadro(2)
  })
  const leer = () => page.evaluate(() => lab.estadoLuz())
  const inicio = await leer()
  await expect.poll(() => page.evaluate(() => lab.estadoAtlas().texturas), { timeout: 30000 }).toBe(1)
  expect(inicio.intensidad).toBe(3.38)
  expect(inicio.entorno).toBe(.24)
  for (let i = 1; i <= 4; i++) {
    await page.evaluate(async n => {
      lab.cam.jump({ yaw: -.72 + n*Math.PI/2 })
      lab.pedirCuadro(2)
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    }, i)
    expect((await leer()).direccion).toEqual(inicio.direccion)
  }
  expect(await page.evaluate(() => lab.renderer.getContext().getError())).toBe(0)
  await page.evaluate(() => lab.reflejos(false))
  expect((await leer()).reflejos).toBe(false)
  await page.evaluate(() => lab.reflejos(true))
  expect((await leer()).reflejos).toBe(true)
  expect(errores).toEqual([])
})
