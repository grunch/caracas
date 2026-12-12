import { test, expect } from '@playwright/test'
import { createServer } from 'node:http'

// #663: el pak entero sale cuando el del centro terminó de bajar. Un 404 o un pedido rechazado sueltan esa cadena;
// un centro que no contesta, o que manda las cabeceras y se queda sin cuerpo, la retenía para siempre: sin casas ni
// árboles hasta recargar. Ahora el centro tiene un límite de inactividad (index.html, `?esperacentro=ms`).
const ESPERA_MS = 1500

/** Lo que se pidió (y cuándo, la primera vez), lo que se canceló y los avisos de la consola, desde la última carga. */
function anotarRed(page) {
  const red = { pedidos: [], cancelados: [], avisos: [], reloj: {}, cargas: 0 }
  const ruta = (r) => new URL(r.url()).pathname
  page.on('request', (r) => { red.pedidos.push(ruta(r)); red.reloj[`pedido ${ruta(r)}`] ??= Date.now() })
  page.on('requestfailed', (r) => red.cancelados.push(ruta(r)))
  // cada carga de la página empieza la cadena de nuevo: el servidor de desarrollo recarga sola la primera página que
  // abre con la caché de dependencias fría (Vite), y lo de la carga anterior no cuenta
  page.on('framenavigated', (marco) => {
    if (marco !== page.mainFrame()) return
    red.cargas++
    red.pedidos.length = red.cancelados.length = red.avisos.length = 0
    red.reloj = {}
  })
  page.on('console', (m) => { if (m.type() === 'warning') red.avisos.push(m.text()) })
  return red
}
const cuantos = (lista, archivo) => lista.filter((ruta) => ruta.endsWith(`/datos/${archivo}`)).length

/** ¿Hay ciudad real que levantar? (los datos pesados viajan fuera del repo) */
async function pakDelCentro(page) {
  const entero = await page.request.get('/datos/ciudad.pak')
  if (!entero.ok() || (entero.headers()['content-type'] ?? '').includes('html')) return null
  const centro = await page.request.get('/datos/ciudad-centro.pak')
  const hay = centro.ok() && !(centro.headers()['content-type'] ?? '').includes('html')
  return hay ? centro.body() : entero.body() // como en centro-primero.spec.js: del pak solo se levantan las cuatro baldosas
}

/** La ciudad llegó entera, con sus árboles, y ninguna malla está dos veces. */
async function esperarCiudadEntera(page) {
  await page.waitForFunction(() => window.lab?.casasListas === true && window.lab.arboles, null, { timeout: 150_000 })
  const claves = await page.evaluate(() => window.lab.casas.baldosas.map((b) => `${b.id}|${b.pase}`))
  expect(claves.length).toBeGreaterThan(0)
  expect(new Set(claves).size).toBe(claves.length)
  return claves
}

/** Un servidor aparte para el pak del centro: Playwright no sabe entregar un cuerpo de a poco ni dejarlo a medias. */
async function servidorDelCentro(atender) {
  const servidor = createServer(atender)
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok))
  return { url: `http://127.0.0.1:${servidor.address().port}/ciudad-centro.pak`, cerrar: () => new Promise((ok) => { servidor.closeAllConnections(); servidor.close(ok) }) }
}

test('con el pak del centro retenido sin responder, la ciudad llega entera sin recargar', async ({ page }) => {
  test.setTimeout(240_000)
  const centro = await pakDelCentro(page)
  test.skip(!centro, 'sin la ciudad real (datos fuera del repo)')
  const red = anotarRed(page)
  let retenida = null
  await page.route('**/datos/ciudad-centro.pak', (ruta) => { retenida = ruta }) // nunca contesta

  // Act
  await page.goto(`/?sinintro&sinsw&esperacentro=${ESPERA_MS}`)
  const claves = await esperarCiudadEntera(page)

  // Assert: el centro se pidió una vez, se canceló, y el entero salió una sola vez
  expect({ centro: cuantos(red.pedidos, 'ciudad-centro.pak'), cancelados: cuantos(red.cancelados, 'ciudad-centro.pak'), entero: cuantos(red.pedidos, 'ciudad.pak') }, `cargas de la página: ${red.cargas}`)
    .toEqual({ centro: 1, cancelados: 1, entero: 1 })
  expect(red.avisos.filter((a) => /el centro lleva/.test(a))).toHaveLength(1)

  // Act: el centro contesta tarde, cuando ya nadie lo espera
  await retenida.fulfill({ body: centro, contentType: 'application/octet-stream' }).catch(() => {})
  await page.waitForTimeout(2000)

  // Assert: las mismas mallas, ninguna dos veces, y nadie volvió a pedir nada
  expect(await page.evaluate(() => window.lab.casas.baldosas.map((b) => `${b.id}|${b.pase}`))).toEqual(claves)
  expect(cuantos(red.pedidos, 'ciudad-centro.pak')).toBe(1)
  expect(cuantos(red.pedidos, 'ciudad.pak')).toBe(1)
})

test('con las cabeceras del centro y ningún cuerpo, la ciudad llega entera igual', async ({ page }) => {
  test.setTimeout(240_000)
  test.skip(!(await pakDelCentro(page)), 'sin la ciudad real (datos fuera del repo)')
  const red = anotarRed(page)
  // 200, el largo prometido y ni un byte
  const servidor = await servidorDelCentro((_, res) => { res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': '230000' }); res.flushHeaders() })
  await page.route('**/datos/ciudad-centro.pak', (ruta) => ruta.continue({ url: servidor.url }))

  try {
    await page.goto(`/?sinintro&sinsw&esperacentro=${ESPERA_MS}`)
    await esperarCiudadEntera(page)
  } finally {
    await servidor.cerrar()
  }

  expect(cuantos(red.pedidos, 'ciudad-centro.pak')).toBe(1)
  expect(cuantos(red.pedidos, 'ciudad.pak')).toBe(1)
})

test('un centro lento que sigue avanzando no se cancela, y el entero no compite con él', async ({ page }) => {
  test.setTimeout(240_000)
  const centro = await pakDelCentro(page)
  test.skip(!centro, 'sin la ciudad real (datos fuera del repo)')
  const red = anotarRed(page)
  // doce trozos, uno cada 400 ms: tarda más del triple del límite, pero nunca pasa el límite sin que llegue algo
  const TROZOS = 12, CADA_MS = 400, LIMITE_MS = 3 * CADA_MS
  const servidor = await servidorDelCentro((_, res) => {
    res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': String(centro.length) })
    const paso = Math.ceil(centro.length / TROZOS)
    let desde = 0
    const mandar = () => {
      res.write(centro.subarray(desde, desde + paso))
      desde += paso
      if (desde < centro.length) setTimeout(mandar, CADA_MS); else res.end()
    }
    mandar()
  })
  await page.route('**/datos/ciudad-centro.pak', (ruta) => ruta.continue({ url: servidor.url }))

  try {
    await page.goto(`/?sinintro&sinsw&esperacentro=${LIMITE_MS}`)
    // las cuatro baldosas del centro llegan de su pak, antes que la ciudad entera
    await page.waitForFunction(() => window.lab?.casas?.baldosas.length > 0, null, { timeout: 120_000 })
    await esperarCiudadEntera(page)
  } finally {
    await servidor.cerrar()
  }

  expect(cuantos(red.cancelados, 'ciudad-centro.pak')).toBe(0)
  expect(red.avisos.filter((a) => /el centro/.test(a))).toEqual([])
  expect(cuantos(red.pedidos, 'ciudad.pak')).toBe(1)
  // el entero salió cuando el centro ya había bajado: más de TROZOS − 1 esperas después de pedirlo
  expect(red.reloj['pedido /datos/ciudad.pak'] - red.reloj['pedido /datos/ciudad-centro.pak']).toBeGreaterThan((TROZOS - 1) * CADA_MS - 100)
})
