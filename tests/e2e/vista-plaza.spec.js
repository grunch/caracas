import { test, expect } from '@playwright/test'

test.use({ reducedMotion: 'reduce', viewport: { width: 1024, height: 640 } })

test('explora la plaza, gira el móvil y vuelve al valle conservando el año', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('caracas:intro-vista', '1'))
  await page.goto('/?sombras=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)
  const boton = page.locator('#visitar-plaza')
  const vista = () => page.evaluate(() => [lab.camera.fov, lab.cam.goal.dist, lab.cam.goal.yaw])
  const original = await vista()
  await expect(boton).toHaveText('Explorar el mercado')
  await boton.click()
  expect((await vista())[0]).toBe(24)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(async () => (await vista())[1]).toBeGreaterThan(600)
  await page.evaluate(() => lab.lineaDeTiempo.elegir(3))
  await page.waitForFunction(() => lab.ciudad.U.uEpocaA.value === 3)
  await boton.click()
  await expect(boton).toHaveText('Explorar la Plaza Bolívar')
  expect(await vista()).toEqual(original)
})
