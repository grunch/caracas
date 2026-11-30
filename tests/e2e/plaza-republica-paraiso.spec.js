import { test, expect } from '@playwright/test'

// La Plaza La República de El Paraíso (#396): hito de suelo, marca y ficha desde 1911; la estatua de Páez no.
const ID = 'plaza-republica-paraiso'

test('la marca nace en 1911, sale del hito y vive hasta 1946', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marca = await page.evaluate((id) => window.lab.marcasDelMapa.filter((m) => m.id === id).map((m) => [m.id, m.hito ?? null, m.nace, m.muere ?? 0]), ID)
  expect(marca).toEqual([[ID, ID, 4, 0]])
})

test('el suelo de la plaza llega a la escena, con vértices propios y vida desde 1911', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.hitos)
  const medido = await page.evaluate((id) => {
    const rango = (window.lab.hitos.userData.rangos ?? []).find((r) => r.id === id)
    if (!rango) return null
    // la vida de cada vértice viaja en el atributo `aVida` de la geometría (src/hitos.js)
    const vida = window.lab.hitos.geometry.getAttribute('aVida')
    const nace = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) nace.add(vida.getX(i))
    return { vertices: rango.hasta - rango.desde, nace: [...nace] }
  }, ID)
  expect(medido).not.toBeNull()
  expect(medido.vertices).toBeGreaterThan(0)
  expect(medido.nace).toEqual([4]) // 4 = 1911: ni antes, ni en dos tandas
})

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
