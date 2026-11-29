import { test, expect } from '@playwright/test'

// La Plaza 19 de Abril de El Paraíso (#395): marca y ficha desde 1911, sin hito ni monumento.
const ID = 'plaza-19-de-abril'

test('la marca nace en 1911, no tiene hito y vive hasta 1946', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marca = await page.evaluate((id) => window.lab.marcasDelMapa.filter((m) => m.id === id).map((m) => [m.id, m.hito ?? null, m.nace, m.muere ?? 0]), ID)
  expect(marca).toEqual([[ID, null, 4, 0]])
  // sin hito: no hay geometría propia en ninguna época
  const enHitos = await page.evaluate((id) => (window.lab.hitos.userData.rangos ?? []).some((r) => r.id === id), ID)
  expect(enHitos).toBe(false)
})

test('la ficha cuenta lo del plano de cada época y dice que no se dibuja nada', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.fichas)
  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)

  await enEpoca(4)
  await page.evaluate((id) => window.lab.fichas.abrir(id), ID)
  await expect(page.locator('#ficha h2')).toHaveText('Plaza 19 de Abril')
  const rige = page.locator('#ficha .texto p.epoca.rige')
  await expect(rige).toContainText('edificada en 1910')
  await expect(rige).toContainText('Emilio Gariboldi')
  await expect(rige).toContainText('no se levanta nada')
  await enEpoca(5)
  await expect(rige).toContainText('sin rótulo')
  await enEpoca(6)
  await expect(rige).toContainText('Madariaga')
})
