import { test, expect } from '@playwright/test'

// La Plaza La República de El Paraíso (#396): hito de suelo, marca y ficha desde 1911; la estatua de Páez no.
const ID = 'plaza-republica-paraiso'

test('la marca nace en 1911, sale del hito y vive hasta 1946', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marca = await page.evaluate((id) => window.lab.marcasDelMapa.filter((m) => m.id === id).map((m) => [m.id, m.hito ?? null, m.nace, m.muere ?? 0]), ID)
  expect(marca).toEqual([[ID, ID, 4, 0]])
})

test('el suelo de la plaza está desde 1911 y no antes, y no crece después', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.hitos)
  const vivos = await page.evaluate((id) => {
    const d = window.lab.hitos.userData
    const r = (d.rangos ?? []).find((x) => x.id === id)
    if (!r) return null
    const cuenta = (epoca) => {
      let n = 0
      for (let i = r.desde; i < r.hasta; i++) {
        const [nace, muere] = [d.vidas[i * 2], d.vidas[i * 2 + 1]]
        if (nace <= epoca && !(muere && muere <= epoca)) n++
      }
      return n
    }
    return [1, 2, 3, 4, 5, 6].map(cuenta)
  }, ID)
  expect(vivos).not.toBeNull()
  const [e1772, e1843, e1889, e1911, e1936, e1946] = vivos
  expect([e1772, e1843, e1889]).toEqual([0, 0, 0])
  expect(e1911).toBeGreaterThan(0)
  expect([e1936, e1946]).toEqual([e1911, e1911])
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
