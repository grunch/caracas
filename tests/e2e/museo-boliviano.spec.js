import { test, expect } from '@playwright/test'

// El Museo Boliviano (#367), el edificio de Chataing del frente norte de la Plaza Bolívar, entra como marca
// y ficha, sin volumen: ningún plano del catálogo separa su huella de la de sus vecinos.
test('la marca nace en 1911 y no hay hito: solo rótulo y ficha', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas && window.lab?.hitos?.userData?.rangos)

  const marca = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => m.id === 'museo-boliviano')
    .map((m) => [m.id, m.hito, m.nace, m.muere]))
  expect(marca).toEqual([['museo-boliviano', null, 4, 0]])
  // no hay geometría suya en la malla de hitos
  const rango = await page.evaluate(() => window.lab.hitos.userData.rangos.some((r) => r.id === 'museo-boliviano'))
  expect(rango).toBe(false)

  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)
  await enEpoca(4)
  await page.evaluate(() => window.lab.fichas.abrir('museo-boliviano'))
  await expect(page.locator('#ficha h2')).toHaveText('Museo Boliviano')
  const texto = page.locator('#ficha .texto p.epoca.rige')
  await expect(texto).toContainText('Chataing')
  await expect(texto).toContainText('dos plantas')
  await expect(texto).toContainText('ningún plano del repo separa su huella')
  await enEpoca(6)
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Prefectura')
})
