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
  expect((await vista())[0]).toBe(14)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(async () => (await vista())[1]).toBeGreaterThan(600)
  await page.evaluate(() => lab.lineaDeTiempo.elegir(3))
  await page.waitForFunction(() => lab.ciudad.U.uEpocaA.value === 3)
  await boton.click()
  await expect(boton).toHaveText('Explorar la Plaza Bolívar')
  expect(await vista()).toEqual(original)
})

test('en teléfonos angostos, la leyenda de lo de hoy no pisa los botones ni los años', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('caracas:intro-vista', '1'))
  await page.goto('/?sombras=0&contorno=0&grano=0&minimo')
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)
  await page.evaluate(() => document.getElementById('hoy').click())
  await expect(page.locator('#leyenda')).toBeVisible()
  for (const [width, height] of [[320, 568], [360, 740], [375, 667]]) {
    await page.setViewportSize({ width, height })
    // la altura de los botones llega por un ResizeObserver: se espera a que la leyenda se acomode
    await expect.poll(() => page.evaluate(() => {
      const caja = (id) => document.getElementById(id).getBoundingClientRect()
      const leyenda = caja('leyenda')
      return { sobreLosBotones: leyenda.bottom <= caja('botones').top, bajoLosAnios: leyenda.top >= caja('epocas').bottom }
    }), { message: `${width}×${height}` }).toEqual({ sobreLosBotones: true, bajoLosAnios: true })
  }
})

test('la opción clásica conserva la perspectiva y el perfil previos', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('caracas:intro-vista', '1'))
  await page.goto('/?luz=clasica&sombras=0')
  await page.waitForFunction(() => window.lab?.ready)
  await page.locator('#visitar-plaza').click()
  expect(await page.evaluate(() => [lab.camera.fov,lab.estadoLuz()])).toEqual([24,null])
  const altura = await page.evaluate(() => lab.ciudad.U.uSol.value.y)
  expect(altura).toBeGreaterThan(0.55)
  expect(altura).toBeLessThan(0.65)
})
