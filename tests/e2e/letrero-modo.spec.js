import { test, expect } from '@playwright/test'

// El letrero del modo (#modo .titulo) dice la velocidad del coche y la altura del avión también la segunda vez
// que se entra: sin eso, al volver a subir quedaba solo el nombre del vehículo hasta que cambiaba la velocidad
// (el E2E de manejar fallaba en main cuando su sondeo entraba, salía y volvía a entrar).
test.use({ viewport: { width: 900, height: 560 } })

/** Entra al modo con su botón (abre «Recorrer» si hace falta; repite hasta que lleguen las casas). */
async function entrar(page, nombre, activo) {
  const boton = page.locator(`#${nombre}`)
  await expect.poll(async () => {
    if (!(await boton.isVisible())) await page.locator('#recorrer').click()
    if (!(await page.evaluate(activo))) await boton.click()
    return page.evaluate(activo)
  }, { timeout: 60000 }).toBe(true)
}

test('al bajarse del coche y volver a subir, el letrero dice el vehículo y su velocidad', async ({ page }) => {
  test.setTimeout(150000)
  await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000 })
  const activo = () => window.lab.enCoche.activo
  const titulo = page.locator('#modo .titulo')

  await entrar(page, 'manejar', activo)
  await expect(titulo).toHaveText(/^.+ · \d+ km\/h$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/modo-manejar/)

  await entrar(page, 'manejar', activo)
  const vehiculo = await page.evaluate(() => window.lab.enCoche.vehiculo.nombre)
  await expect(titulo).toHaveText(new RegExp(`^${vehiculo} · \\d+ km/h$`))
})

test('al aterrizar y volver a despegar, el letrero dice la altura', async ({ page }) => {
  test.setTimeout(150000)
  await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000 })
  const activo = () => window.lab.enAvion.activo
  const titulo = page.locator('#modo .titulo')

  await entrar(page, 'volar', activo)
  await expect(titulo).toHaveText(/^En avión · \d+ m sobre el suelo$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/modo-volar/)

  await entrar(page, 'volar', activo)
  await expect(titulo).toHaveText(/^En avión · \d+ m sobre el suelo$/)
})
