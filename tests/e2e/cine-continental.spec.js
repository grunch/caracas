import { test, expect } from '@playwright/test'

test('Sur 4 distingue las dos salas desde 1936 y encuentra el Continental con su alias', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 900, height: 640 })
  // Rótulos, ficha y búsqueda usan el catálogo local, sin depender del paquete publicado.
  await page.route(/\/datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin)(\?.*)?$/, r => r.fulfill({ status: 404 }))
  // Evitar que la carga de la línea de tiempo cambie los años fijados por la prueba.
  await page.route('**/datos/crece.json', r => r.fulfill({ status: 404 }))
  await page.goto('/?sinintro&capture&sinsw&liviano&sombras=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.marcasDelMapa)
  await page.evaluate(() => window.lab.buscador.listo)
  await page.waitForFunction(() => window.lab.hitos?.userData?.rangos)
  const edificios = await page.evaluate(() => window.lab.hitos.userData.rangos
    .filter(r => r.hasta > r.desde).map(r => r.id))
  expect(edificios).toEqual(expect.arrayContaining(['cine-continental', 'casa-sur-4-22', 'teatro-ayacucho']))
  const cine = page.locator('#marcas .marca.ver .tag', { hasText: 'Cine Continental' })
  const teatro = page.locator('#marcas .marca.ver .tag', { hasText: 'Teatro Ayacucho' })
  for (const e of [5, 6, 4]) {
    await page.evaluate(e => {
      const { ciudad: { U }, cam, pedirCuadro } = window.lab
      U.uEpocaDe.value = U.uEpocaA.value = e
      U.uOlaEpoca.value = 9000
      cam.jump({ x: -230, z: 91, dist: 145, yaw: 0, pitch: 1.25 })
      pedirCuadro(4)
    }, e)
    await expect(cine).toHaveCount(e === 4 ? 0 : 1, { timeout: 20000 })
    await expect(teatro).toHaveCount(e === 4 ? 0 : 1)
    if (e === 4) continue
    await cine.click()
    await expect(page.locator('#ficha h2')).toHaveText('Cine Continental')
    await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText(e === 5 ? 'Casa n.º 22' : '1944')
    await page.keyboard.press('Escape')
  }
  const campo = page.getByRole('combobox')
  await campo.fill('Metro’s Continental')
  await campo.press('Enter')
  await expect(page.locator('#hallazgo .titulo')).toHaveText('Cine Continental')
  await expect(page.locator('#hallazgo .texto')).toContainText('Ubicación aproximada')
})

test('sin el diccionario de esquinas, el buscador conserva los alias de los demás lugares', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 900, height: 640 })
  await page.route(/\/datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin|crece\.json)(\?.*)?$/, r => r.fulfill({ status: 404 }))
  await page.route(/1936-esquinas[^/]*$/, r => r.abort())
  await page.goto('/?sinintro&capture&sinsw&liviano&sombras=0')
  await page.waitForFunction(() => window.lab?.ready)
  await page.evaluate(() => window.lab.buscador.listo)
  expect(await page.evaluate(() => window.lab.buscador.indice.esquinas.length)).toBe(0)
  const campo = page.getByRole('combobox')
  for (const [texto, titulo] of [['Plaza Mayor', 'Plaza Bolívar'], ['Metro’s Continental', 'Cine Continental']]) {
    await campo.fill(texto)
    await campo.press('Enter')
    await expect(page.locator('#hallazgo .titulo')).toHaveText(titulo)
  }
})

test('las sugerencias abiertas se rehacen cuando llegan los alias', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 900, height: 640 })
  await page.route(/\/datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin|crece\.json)(\?.*)?$/, r => r.fulfill({ status: 404 }))
  let soltar
  const retenido = new Promise((ok) => { soltar = ok })
  await page.route(/\/buscador\/lugares\.js(\?.*)?$/, async r => { await retenido; await r.continue() })
  await page.goto('/?sinintro&capture&sinsw&liviano&sombras=0')
  await page.waitForFunction(() => window.lab?.ready)
  const campo = page.getByRole('combobox')
  const plaza = page.getByRole('option', { name: 'Plaza Bolívar' })
  await campo.fill('Plaza Mayor')
  await expect(plaza).toHaveCount(0)
  soltar()
  await page.evaluate(() => window.lab.buscador.listo)
  await expect(plaza).toHaveCount(1)
  await campo.press('ArrowDown')
  await campo.press('Enter')
  await expect(page.locator('#hallazgo .titulo')).toHaveText('Plaza Bolívar')
})
