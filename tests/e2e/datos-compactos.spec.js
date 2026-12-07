import { test, expect } from '@playwright/test'
import { compactarArboles, compactarRelieve } from '../../tools/compactar-datos-lib.mjs'

// El relieve y los árboles viajan compactos (src/datos-compactos.js, #614 fase 3.4). El release publicado todavía
// puede no traer los archivos compactos: el test los arma aquí a partir de los clásicos, con la misma herramienta
// del pipeline, y los sirve. Prueba el camino del sitio, no los archivos de un release.
const AVILA = { x: 1500, z: -2800 }
const PLAZA = { x: 0, z: 0 }

/** Lo que el sitio terminó cargando: cuántos árboles y la altura del terreno en dos puntos. */
async function loCargado(page) {
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.waitForFunction(() => window.lab.relieve && window.lab.arboles, null, { timeout: 120_000 })
  return page.evaluate(([avila, plaza]) => ({
    arboles: window.lab.arboles.userData.grupos.reduce((s, g) => s + g.cuantos, 0),
    avila: window.lab.relieve.alturaEn(avila.x, avila.z),
    plaza: window.lab.relieve.alturaEn(plaza.x, plaza.z),
  }), [AVILA, PLAZA])
}

async function clasicos(page) {
  const [relieve, arboles] = await Promise.all(['/datos/relieve.bin', '/datos/arboles.bin'].map((u) => page.request.get(u)))
  const esDato = (r) => r.ok() && !(r.headers()['content-type'] ?? '').includes('html')
  return esDato(relieve) && esDato(arboles) ? { relieve: await relieve.body(), arboles: await arboles.body() } : null
}

test('con los archivos compactos, el sitio carga el mismo relieve y los mismos árboles sin pedir los clásicos', async ({ page }) => {
  test.setTimeout(240_000)
  const datos = await clasicos(page)
  test.skip(!datos, 'sin el relieve o los árboles (datos fuera del repo)')

  // Arrange: primero, lo que carga de los clásicos (un release sin compactos)
  await page.route('**/datos/*-compacto.bin', (ruta) => ruta.fulfill({ status: 404 }))
  await page.goto('/?sinintro&sinsw')
  const antes = await loCargado(page)
  await page.unroute('**/datos/*-compacto.bin')

  // Act: ahora con los compactos servidos, y anotando si alguien pide los clásicos
  const pedidos = []
  page.on('request', (r) => { if (/datos\/(relieve|arboles)\.bin$/.test(r.url())) pedidos.push(r.url()) })
  const binario = { contentType: 'application/octet-stream' }
  await page.route('**/datos/relieve-compacto.bin', (ruta) => ruta.fulfill({ body: Buffer.from(compactarRelieve(new Uint8Array(datos.relieve))), ...binario }))
  await page.route('**/datos/arboles-compacto.bin', (ruta) => ruta.fulfill({ body: Buffer.from(compactarArboles(new Uint8Array(datos.arboles))), ...binario }))
  await page.goto('/?sinintro&sinsw=otra')
  const despues = await loCargado(page)

  // Assert
  expect(despues).toEqual(antes)
  expect(despues.arboles).toBeGreaterThan(0)
  expect(despues.avila).toBeGreaterThan(300)
  expect(pedidos).toEqual([])
})
