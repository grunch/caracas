import { test, expect } from '@playwright/test'

// Las tres casas coloniales del casco (#381, #379 y #380) entran como marca y ficha, sin volumen: ningún
// plano de época trae su planta acotada y ninguna fuente da una altura en metros.
const CASAS = [
  { id: 'casa-jesuitas', nace: 1, muere: 0 },
  { id: 'casa-miranda', nace: 1, muere: 0 },
  { id: 'casa-conde-san-javier', nace: 1, muere: 5 },
]

const enEpoca = (page, e) => page.evaluate((e) => {
  const l = window.lab
  l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e
  l.pedirCuadro(3)
}, e)

test('las tres casas tienen marca sin hito y no suman geometría', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.marcasDelMapa && window.lab?.fichas
    && window.lab?.hitos?.userData?.rangos)

  const marcas = await page.evaluate((ids) => ids.map((id) => {
    const m = window.lab.marcasDelMapa.find((x) => x.id === id)
    return m ? [m.id, m.hito, m.nace, m.muere] : [id, 'FALTA']
  }), CASAS.map((c) => c.id))
  expect(marcas).toEqual(CASAS.map((c) => [c.id, null, c.nace, c.muere]))

  const conGeometria = await page.evaluate((ids) =>
    window.lab.hitos.userData.rangos.filter((r) => ids.includes(r.id)).map((r) => r.id), CASAS.map((c) => c.id))
  expect(conGeometria, 'ninguna de las tres se modela').toEqual([])
})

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
