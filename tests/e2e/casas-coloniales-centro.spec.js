import { test, expect } from '@playwright/test'

// Las tres casas coloniales del casco (#381, #379 y #380) entran como marca y ficha, sin volumen: ningún
// plano de época trae su planta acotada y ninguna fuente da una altura en metros. Que tengan marca sin hito y no
// sumen geometría lo comprueba tests/unit/casas-coloniales-centro.test.js (#672); acá queda lo que pinta la ficha.

const enEpoca = (page, e) => page.evaluate((e) => {
  const l = window.lab
  l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e
  l.pedirCuadro(3)
}, e)

test('la Casa de los Jesuitas se llama Casa Mendoza desde 1911 y dice que no se dibuja', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.fichas && window.lab?.lineaDeTiempo)
  await enEpoca(page, 1)
  await page.evaluate(() => window.lab.fichas.abrir('casa-jesuitas'))
  await expect(page.locator('#ficha h2')).toHaveText('Casa de los Jesuitas')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Batallón de Veteranos')
  await enEpoca(page, 4)
  await expect(page.locator('#ficha h2')).toHaveText('Casa Mendoza')
  await enEpoca(page, 6)
  await expect(page.locator('#ficha h2')).toHaveText('Casa Mendoza')
})

test('la casa de la familia Miranda vive de 1772 a 1946 y no dice que Miranda naciera allí', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.fichas && window.lab?.lineaDeTiempo)
  await enEpoca(page, 1)
  await page.evaluate(() => window.lab.fichas.abrir('casa-miranda'))
  await expect(page.locator('#ficha h2')).toHaveText('Casa de la familia Miranda')
  const todo = page.locator('#ficha .texto')
  await expect(todo).not.toContainText('casa natal')
  await enEpoca(page, 6)
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1948')
})

test('la Casa del Conde de San Javier está en 1911 y ya no en 1936', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.fichas && window.lab?.lineaDeTiempo)
  await enEpoca(page, 4)
  await page.evaluate(() => window.lab.fichas.abrir('casa-conde-san-javier'))
  await expect(page.locator('#ficha h2')).toHaveText('Ministerio de Fomento e Imprenta Nacional')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Razetti')
  await enEpoca(page, 5)
  await expect(page.locator('#ficha .era')).toContainText('Ya no figura en 1936')
})
