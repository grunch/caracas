import { test, expect } from '@playwright/test'

// Toca un cartel y una ficha, sin mirar píxeles: ventana de 961 px, con la interfaz de escritorio y casi la mitad de
// píxeles por cuadro. La pantalla decide la calidad y no cambia (docs/visor-672.md)
test.use({ viewport: { width: 961, height: 541 }, screen: { width: 1280, height: 720 } })

test('La Sabana solo tiene marca en 1889 y 1911 y cambia la ficha al retroceder', async ({ page }) => {
  test.setTimeout(180000)
  // Sin la línea de tiempo automática, como en club-paraiso.spec.js.
  await page.route('**/datos/crece.json', r => r.fulfill({ status: 404 }))
  await page.goto('/?sinintro&capture&sinsw&liviano&sombras=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab.hitos?.userData.rangos && window.lab.fichas)
  const rango = await page.evaluate(() => window.lab.hitos.userData.rangos.find(r => r.id === 'plaza-la-sabana'))
  expect(rango.hasta).toBeGreaterThan(rango.desde)
  const cartel = page.locator('#marcas .marca.ver .tag', { has: page.locator('b', { hasText: /^Plaza La Sabana$/ }) })
  for (const e of [1, 2, 3, 4, 5, 6, 4, 3]) {
    await page.evaluate(e => {
      const { ciudad: { U }, cam, pedirCuadro } = window.lab
      U.uEpocaDe.value = U.uEpocaA.value = e
      U.uOlaEpoca.value = 9000
      cam.jump({ x: -664, z: -810, dist: 190, yaw: 0, pitch: 1.1 })
      pedirCuadro(4)
    }, e)
    const viva = e === 3 || e === 4
    await expect(cartel).toHaveCount(viva ? 1 : 0, { timeout: 20000 })
    if (!viva) continue
    await cartel.click()
    await expect(page.locator('#ficha h2')).toHaveText('Plaza La Sabana')
    await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText(e === 3 ? 'Mestre' : 'Razetti')
    await page.keyboard.press('Escape')
  }
})
