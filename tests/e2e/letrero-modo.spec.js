import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

// El letrero del modo (#modo .titulo) dice la velocidad del coche y la altura del avión también la segunda vez
// que se entra: sin eso, al volver a subir quedaba solo el nombre del vehículo hasta que cambiaba la velocidad
// (el E2E de manejar fallaba en main cuando su sondeo entraba, salía y volvía a entrar).
test.use({ viewport: { width: 900, height: 560 } })

test('al bajarse del coche y volver a subir, el letrero dice el vehículo y su velocidad', async ({ page }) => {
  test.setTimeout(180000)
  await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000 })
  const titulo = page.locator('#modo .titulo')

  await entrarAlModo(page, { boton: 'manejar', modo: 'enCoche' })
  await expect(titulo).toHaveText(/^.+ · \d+ km\/h$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/modo-manejar/)

  await entrarAlModo(page, { boton: 'manejar', modo: 'enCoche' })
  const vehiculo = await page.evaluate(() => window.lab.enCoche.vehiculo.nombre)
  await expect(titulo).toHaveText(new RegExp(`^${vehiculo} · \\d+ km/h$`))
})

test('al aterrizar y volver a despegar, el letrero dice la altura', async ({ page }) => {
  test.setTimeout(180000)
  await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000 })
  const titulo = page.locator('#modo .titulo')

  await entrarAlModo(page, { boton: 'volar', modo: 'enAvion' })
  await expect(titulo).toHaveText(/^En avión · \d+ m sobre el suelo$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/modo-volar/)

  await entrarAlModo(page, { boton: 'volar', modo: 'enAvion' })
  await expect(titulo).toHaveText(/^En avión · \d+ m sobre el suelo$/)
})
