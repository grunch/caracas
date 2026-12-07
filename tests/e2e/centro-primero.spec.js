import { test, expect } from '@playwright/test'
import { hayDato } from './datos.js'

// El centro de la ciudad llega en su propio pak y se levanta sin esperar al entero (src/ciudad-centro.js, #614
// fase 3.2). Para verlo sin depender de la red, el pak entero se retiene hasta que el test lo suelta. Donde el
// release todavía no trae `ciudad-centro.pak`, se sirve en su lugar el pak de la ciudad: en la muestra del CI son
// el mismo recorte, y con los datos completos sirve igual (del pak solo se levantan las cuatro baldosas del centro).
const CENTRO = ['-1,-1', '-1,0', '0,-1', '0,0']

test('las cuatro baldosas del centro se levantan antes de que llegue el pak entero, y después no se repiten', async ({ page }) => {
  test.setTimeout(180_000)
  const respuesta = await page.request.get('/datos/ciudad.pak')
  test.skip(!respuesta.ok() || (respuesta.headers()['content-type'] ?? '').includes('html'), 'sin la ciudad real (datos fuera del repo)')
  const pak = await respuesta.body()
  const delCentro = await page.request.get('/datos/ciudad-centro.pak')
  const hayCentro = delCentro.ok() && !(delCentro.headers()['content-type'] ?? '').includes('html')
  const centro = hayCentro ? await delCentro.body() : pak
  let soltar
  const retenido = new Promise((ok) => { soltar = ok })
  await page.route('**/datos/ciudad-centro.pak', (ruta) => ruta.fulfill({ body: centro, contentType: 'application/octet-stream' }))
  await page.route('**/datos/ciudad.pak', async (ruta) => { await retenido; await ruta.fulfill({ body: pak, contentType: 'application/octet-stream' }) })

  // Act: con el pak entero retenido, solo puede haber llegado el centro
  await page.goto('/?sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.casas?.baldosas.length > 0, null, { timeout: 120_000 })
  await expect.poll(() => page.evaluate(() => window.lab.casas.baldosas.some((b) => b.pase === 1)), { timeout: 60_000 }).toBe(true)
  const antes = await page.evaluate(() => ({ ids: [...new Set(window.lab.casas.baldosas.map((b) => b.id))], listas: window.lab.casasListas }))

  // Assert
  expect(antes.listas).toBe(false)
  expect(antes.ids.length).toBeGreaterThan(0)
  expect(antes.ids.every((id) => CENTRO.includes(id))).toBe(true)

  // Act: llega el pak entero
  soltar()
  await page.waitForFunction(() => window.lab.casasListas === true, null, { timeout: 120_000 })
  const despues = await page.evaluate(() => window.lab.casas.baldosas.map((b) => `${b.id}|${b.pase}`))

  // Assert: ninguna malla dos veces, y las del centro siguen
  expect(new Set(despues).size).toBe(despues.length)
  for (const id of antes.ids) expect(despues.some((clave) => clave.startsWith(`${id}|`))).toBe(true)
})

test('sin pak del centro (un release anterior), la ciudad llega como siempre', async ({ page }) => {
  test.setTimeout(180_000)
  await page.route('**/datos/ciudad-centro.pak', (ruta) => ruta.fulfill({ status: 404 }))
  await page.goto('/?sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready === true)
  test.skip(!(await hayDato(page, 'datos/crece.json', 'json')), 'sin datos/crece.json (la ciudad real, fuera del repo)')
  await page.waitForFunction(() => window.lab.casasListas === true, null, { timeout: 120_000 })
  const claves = await page.evaluate(() => window.lab.casas.baldosas.map((b) => `${b.id}|${b.pase}`))
  expect(claves.length).toBeGreaterThan(0)
  expect(new Set(claves).size).toBe(claves.length)
})
