import { test, expect } from '@playwright/test'

// El Hotel Klindt / Edificio Washington (#373) entra como marca y ficha, sin volumen: ningún plano del
// catálogo dibuja su huella.
test('la marca nace en 1911, cambia de nombre en 1936 y no hay hito: solo rótulo y ficha', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas && window.lab?.hitos?.userData?.rangos)

  const marca = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => m.id === 'hotel-klindt')
    .map((m) => [m.id, m.hito, m.nace, m.muere]))
  expect(marca).toEqual([['hotel-klindt', null, 4, 0]])
  // no hay geometría suya en la malla de hitos
  const rango = await page.evaluate(() => window.lab.hitos.userData.rangos.some((r) => r.id === 'hotel-klindt'))
  expect(rango).toBe(false)

  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)
  await enEpoca(4)
  await page.evaluate(() => window.lab.fichas.abrir('hotel-klindt'))
  await expect(page.locator('#ficha h2')).toHaveText('Hotel Klindt')
  const texto = page.locator('#ficha .texto p.epoca.rige')
  await expect(texto).toContainText('tres pisos')
  await expect(texto).toContainText('1920')
  await expect(texto).toContainText('ningún plano del repo dibuja su huella')
  await enEpoca(5)
  await expect(page.locator('#ficha h2')).toHaveText('Edificio Washington')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Edificio Washington')
  await enEpoca(6)
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1957')
})
