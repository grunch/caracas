import { test, expect } from '@playwright/test'

// La Plaza La República de El Paraíso (#396): hito de suelo, marca y ficha desde 1911; la estatua de Páez no. La marca
// y el suelo en la malla de hitos (vértices que nacen en 1911) los comprueba tests/unit/plaza-republica-paraiso.test.js (#672).
const ID = 'plaza-republica-paraiso'

test('la ficha cuenta la plaza y la estatua, y dice que la estatua no se levanta', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.fichas)
  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)

  await enEpoca(4)
  await page.evaluate((id) => window.lab.fichas.abrir(id), ID)
  await expect(page.locator('#ficha h2')).toHaveText('Plaza La República')
  const rige = page.locator('#ficha .texto p.epoca.rige')
  await expect(rige).toContainText('Andrés Pérez Mujica')
  await expect(rige).toContainText('23 de mayo de 1905')
  await expect(rige).toContainText('no se levanta')
  await enEpoca(5)
  await expect(rige).toContainText('Plaza la República')
  await enEpoca(6)
  await expect(rige).toContainText('1946')
})
