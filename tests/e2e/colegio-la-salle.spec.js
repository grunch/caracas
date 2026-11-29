import { test, expect } from '@playwright/test'

// El Colegio La Salle de Tienda Honda (#358) entra como marca y ficha, sin volumen: no hay alturas
// publicadas y la figura que el plano de 1936 dibuja en la cuadra no está rotulada.
const ID = 'colegio-la-salle-tienda-honda'

test('la marca nace en 1936 y no hay hito: solo rótulo y ficha', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas && window.lab?.hitos?.userData?.rangos)

  const marca = await page.evaluate((id) => window.lab.marcasDelMapa.filter((m) => m.id === id)
    .map((m) => [m.id, m.hito, m.nace, m.muere]), ID)
  expect(marca).toEqual([[ID, null, 5, 0]])
  const rango = await page.evaluate((id) => window.lab.hitos.userData.rangos.some((r) => r.id === id), ID)
  expect(rango).toBe(false)

  await page.evaluate(() => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = 5; l.pedirCuadro(3) })
  await page.evaluate((id) => window.lab.fichas.abrir(id), ID)
  await expect(page.locator('#ficha h2')).toHaveText('Colegio La Salle de Tienda Honda')
  const texto = page.locator('#ficha .texto p.epoca.rige')
  await expect(texto).toContainText('Hermano Juan')
  await expect(texto).toContainText('planta de colegio en U')
  await expect(texto).toContainText('no la rotula')
})
