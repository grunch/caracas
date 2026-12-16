// Fixture de tests/unit/inventario-e2e.test.js: ayudantes locales, ganchos y sintaxis que confunde a un escáner
// ingenuo. Este comentario menciona page.screenshot( y waitForTimeout( sin que cuenten.
import { test, expect } from '@playwright/test'
import { hayDato, entrar } from './datos.js'

const PESADOS = /\/(datos\/(ciudad\.pak|arboles\.bin))(\?.*)?$/
const plantilla = (n) => `test(${n}, () => { ${'(' + n} }`
const MITAD = 10 / 2 / 1

test.beforeEach(async ({ page }) => {
  await page.route(PESADOS, (ruta) => ruta.fulfill({ status: 404 }))
})

async function ver(page, epoca) {
  await page.evaluate((e) => {
    window.lab.ciudad.U.uEpocaA.value = e
    window.lab.pedirCuadro(3)
  }, epoca)
  await page.waitForTimeout(200)
}

const esperar = async (page) => { await ver(page, 5) }

test('cambia la época y cuenta las casas', async ({ page }) => {
  test.skip(!hayDato('ciudad'), 'sin datos')
  await page.goto('/?sinintro')
  await esperar(page)
  const n = await page.evaluate(() => window.lab.casas.cuenta)
  expect(n).toBeGreaterThan(0)
  expect(plantilla(2)).toContain('test(')
  const abre = /\(/
  expect(/^t/.test('t') && abre.test('(')).toBe(MITAD > 1)
})

test.fixme('pendiente', async ({ page }) => {
  await page.goto('/')
  await entrar(page)
})
