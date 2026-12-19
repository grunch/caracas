// Fixture de tests/unit/inventario-e2e.test.js: pruebas que solo comprueban lógica pura.
import { test, expect } from '@playwright/test'
import { decodificarPak } from '../../../../src/pak.js'

test('decodifica el paquete sin abrir la página', async () => {
  const d = decodificarPak(new ArrayBuffer(8), {}, () => {})
  expect(d).toBeTruthy()
})

test('la ficha de 1772 se llama Plaza Mayor', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const nombre = await page.evaluate(() => window.lab.fichas.nombreEn('plaza-bolivar', 1))
  expect(nombre).toBe('Plaza Mayor')
  await expect.poll(() => page.evaluate(() => window.lab.marcasDelMapa.length)).toBeGreaterThan(0)
})

for (const epoca of [1, 2]) {
  test(`la época ${epoca} existe`, async ({ page }) => {
    await page.goto('/')
    expect(await page.evaluate((e) => window.lab.lineaDeTiempo.existe(e), epoca)).toBe(true)
  })
}

test('cambiar de época termina la ola', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(2))
  await page.waitForFunction(() => window.lab.ciudad.U.uOlaEpoca.value >= 9000)
  expect(await page.evaluate(() => window.lab.casas.cuenta)).toBeGreaterThan(0)
})
