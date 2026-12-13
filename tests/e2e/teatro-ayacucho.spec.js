import { test, expect } from '@playwright/test'

test('la marca nace en 1936 con su hito y ficha', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas && window.lab?.hitos?.userData?.rangos)

  const marca = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => m.id === 'teatro-ayacucho')
    .map((m) => [m.id, m.hito, m.nace, m.muere]))
  expect(marca).toEqual([['teatro-ayacucho', 'teatro-ayacucho', 5, 0]])
  const rango = await page.evaluate(() => window.lab.hitos.userData.rangos.some((r) => r.id === 'teatro-ayacucho'))
  expect(rango).toBe(true)

  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)
  await enEpoca(5)
  await page.evaluate(() => window.lab.fichas.abrir('teatro-ayacucho'))
  await expect(page.locator('#ficha h2')).toHaveText('Teatro Ayacucho')
  const texto = page.locator('#ficha .texto p.epoca.rige')
  await expect(texto).toContainText('Chataing')
  await expect(texto).toContainText('Avenida Sur 4')
  await expect(texto).toContainText('1600')
  await expect(texto).toContainText('mil 300')
  await expect(texto).toContainText('ningún plano del repo dibuja su huella')
})
