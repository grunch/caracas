import { expect, test } from '@playwright/test'

test('la redoma de Los Caobos se incorpora al pasar de 1936 a 1946', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw&liviano&sombras=0')
  await page.waitForFunction(() => window.lab?.hitos && window.lab.lineaDeTiempo)
  await page.evaluate(() => {
    const l = window.lab
    l.levantar(true)
    l.ciudad.U.uOla.value = 1e5
    l.alternarMarcas(true)
  })
  const cartel = page.locator('#marcas .marca.ver .tag', { hasText: 'Plaza Monumental' })
  for (const e of [5, 6]) {
    await page.evaluate(e => window.lab.lineaDeTiempo.elegir(e), e)
    await page.waitForFunction(e => window.lab.ciudad.U.uEpocaA.value === e, e)
    await page.evaluate(() => {
      const l = window.lab
      l.cam.jump({ x: 3220, z: 972, dist: 148, yaw: -.36, pitch: .98 })
      const ola = l.ciudad.U.uOlaEpoca
      if (ola.value < 8999) ola.value = 8999
      l.pedirCuadro(4)
    })
    await page.waitForFunction(() => window.lab.ciudad.U.uOlaEpoca.value >= 9000)
    if (e === 5) await expect(cartel).toHaveCount(0)
  }
  expect(await page.evaluate(() => window.lab.hitosSilencio.userData.rangos.some(
    r => r.id === 'plaza-venezuela' && r.hasta > r.desde,
  ))).toBe(true)
  await cartel.click()
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('venados')
})
