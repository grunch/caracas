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
