import { test, expect } from '@playwright/test'

test('Club Paraíso tiene volumen y ficha desde 1936, nunca en la sede de 1911', async ({ page }) => {
  test.setTimeout(180000)
  await page.route('**/datos/crece.json', r => r.fulfill({ status: 404 }))
  await page.goto('/?sinintro&capture&sinsw&liviano&sombras=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab.hitos?.userData.rangos && window.lab.fichas)
  const rango = await page.evaluate(() => window.lab.hitos.userData.rangos.find(r => r.id === 'club-paraiso'))
  expect(rango.hasta).toBeGreaterThan(rango.desde)
  const cartel = page.locator('#marcas .marca.ver .tag', { has: page.locator('b', { hasText: /^Club Paraíso$/ }) })
  for (const e of [4, 5, 6, 4]) {
    await page.evaluate(e => {
      const { ciudad: { U }, cam, pedirCuadro } = window.lab
      U.uEpocaDe.value = U.uEpocaA.value = e
      U.uOlaEpoca.value = 9000
      cam.jump({ x: -2106, z: 1890, dist: 190, yaw: 0, pitch: 1.1 })
      pedirCuadro(4)
    }, e)
    await expect(cartel).toHaveCount(e === 4 ? 0 : 1, { timeout: 20000 })
    if (e === 4) continue
    await cartel.click()
    await expect(page.locator('#ficha h2')).toHaveText('Club Paraíso')
    await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText(e === 5 ? 'Jahn López' : '1946')
    await page.keyboard.press('Escape')
  }
})
