import { test, expect } from '@playwright/test'
import sharp from 'sharp'

// El papel antes de la ciudad y el visor del plano de cada época (T25b). No dependen de los datos pesados:
// la línea de tiempo, crece.png y el plano de la época se sirven de mentira, así corren igual en CI.
test.use({ viewport: { width: 900, height: 640 } })

const AÑOS = [1578, 1772, 1843, 1889, 1911, 1936]
const EPOCAS = AÑOS.map((año) => ({
  año, plano: `${año}-prueba`, titulo: `Plano de prueba de ${año}`, autor: 'Autora de prueba',
  fuente: `Archivo de prueba · https://example.org/plano-${año}`, licencia: 'Dominio público (prueba)', corto: `plano de ${año}`, casas: 1,
}))

const png = (ancho, alto, [r, g, b]) => sharp({ create: { width: ancho, height: alto, channels: 4, background: { r, g, b, alpha: 1 } } }).png().toBuffer()

/** La página con una línea de tiempo de prueba; `urbano`: crece.png entero urbanizado desde la primera época, o nunca. */
async function abrir(page, { urbano, calles = null }) {
  const crece = await png(4, 4, urbano ? [255, 255, 0] : [0, 0, 0])
  const plano = await png(64, 32, [200, 60, 50])
  await page.route('**/datos/campos.json', ruta => ruta.fulfill({ json: {} }))
  await page.route('**/datos/crece.json', (ruta) => ruta.fulfill({ json: { celda_m: 8, epocas: EPOCAS } }))
  await page.route('**/plano/crece.png', (ruta) => ruta.fulfill({ body: crece, contentType: 'image/png' }))
  await page.route('**/plano/epocas.json', (ruta) => ruta.fulfill({
    json: { planos: [{ año: 1772, plano: '1772-prueba', recorte: [0, 0, 10, 10], niveles: [{ url: 'plano/1772/chico.webp', lado: 64 }] }] },
  }))
  await page.route('**/plano/1772/chico.webp', (ruta) => ruta.fulfill({ body: plano, contentType: 'image/png' }))
  // sin la hoja ni sus máscaras (ni sus variantes -2k/-4k ni las teselas plano/f/), haya o no datos pesados: que
  // no lleguen a mitad de una medición; y sin las casas ni los árboles (con la muestra de datos del CI hay casas
  // en el centro de la hoja, y se mide el papel)
  await page.route(/\/plano\/((primero|chico|medio|suelo|rotulos)(-[24]k)?\.webp|f\/)/, (ruta) => ruta.abort())
  await page.route(/\/datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin)/, (ruta) => ruta.abort())
  // las calles de época (src/calles-epoca.js): solo las de prueba, si las hay; si no, se mide el suelo liso
  await page.route(/\/datos\/calles-\d{4}\.json/, (ruta) => (calles ? ruta.fulfill({ json: calles.meta }) : ruta.abort()))
  if (calles) await page.route('**/plano/calles-1772.png', (ruta) => ruta.fulfill({ body: calles.png, contentType: 'image/png' }))
  // La prueba de papel no incluye patios verdes reales: también se aíslan sus datos.
  await page.route('**/datos/suelo-manzanas.json', ruta => ruta.abort())
  await page.goto('/?sinintro&capture&sinmarcas')
  await page.waitForFunction(() => window.lab?.ready === true && window.lab.lineaDeTiempo && window.lab.ciudad.U.uCrece.value.image?.width === 4)
}

/** Elige la época sin esperar la ola y cuenta la tinta (píxeles oscuros) en el centro de la vista. */
async function tintaEn(page, epoca) {
  await page.evaluate((k) => window.lab.lineaDeTiempo.elegir(k), epoca)
  await page.waitForFunction((k) => window.lab.ciudad.U.uEpocaA.value === k, epoca)
  // casi al final: el bucle la termina en el cuadro que sigue y avisa a la secuencia (si no, la próxima época esperaría)
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 8999; window.lab.pedirCuadro(3) })
  await page.waitForFunction(() => window.lab.ciudad.U.uOlaEpoca.value >= 9000)
  return page.evaluate(async () => {
    const { cam, coords: { hoja }, pedirCuadro, renderer, acabado } = window.lab
    // el centro de la hoja: ahí la cuadrícula provisoria lleva su leyenda, y cualquier plano, dibujo
    cam.jump({ x: hoja.x0 + hoja.ancho / 2, z: hoja.z0 + hoja.alto / 2, dist: 700, yaw: 0, pitch: 1.5 })
    pedirCuadro(4)
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))
    acabado.dibujar() // el búfer no se conserva entre cuadros: se dibuja y se lee en la misma tarea
    const gl = renderer.getContext()
    const lado = 240
    const px = new Uint8Array(lado * lado * 4)
    gl.readPixels(Math.round(gl.drawingBufferWidth / 2 - lado / 2), Math.round(gl.drawingBufferHeight / 2 - lado / 2), lado, lado, gl.RGBA, gl.UNSIGNED_BYTE, px)
    let oscuros = 0
    let suma = 0
    let cuadrados = 0
    for (let i = 0; i < px.length; i += 4) {
      const luz = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
      suma += luz
      cuadrados += luz * luz
      if (luz < 130) oscuros++
    }
    const media = suma / (lado * lado)
    // cuánto cambia la luz de un píxel a otro: el dibujo de un plano la mueve; un suelo liso, apenas
    return { oscuros, media, desvio: Math.sqrt(Math.max(0, cuadrados / (lado * lado) - media * media)) }
  })
}

test('en tinta, antes de 1936, donde todavía no hay ciudad la hoja es papel en blanco; en 1936 es el plano', async ({ page }) => {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && /shader|program|WebGL/i.test(m.text())) errores.push(m.text()) })
  await abrir(page, { urbano: false })

  const en1936 = await tintaEn(page, 5)
  const en1772 = await tintaEn(page, 1)
  expect(en1936.oscuros).toBeGreaterThan(150) // el dibujo del plano
  expect(en1772.oscuros).toBeLessThan(en1936.oscuros / 5) // casi nada: a lo sumo, unas matas de pasto
  expect(en1772.media).toBeGreaterThan(200) // papel claro, no un hueco negro
  expect(errores).toEqual([])
})

// El visor y el suelo van en dos páginas: en una, un servidor lento de GitHub llegaba a 161 de los 180 s (docs/visor-672.md)
test('«Ver el plano de {año}» (o P) abre el plano de la época aparte, con su crédito', async ({ page }) => {
  test.setTimeout(180_000) // recorre las épocas en una sola página: en un runner lento pasa de los 90 s
  await abrir(page, { urbano: true })
  const boton = page.locator('#ver-plano')
  await expect(boton).toHaveText('Ver el plano de 1772')
  await boton.click()

  const visor = page.locator('#visor-plano')
  await expect(visor).toBeVisible()
  await expect(visor).toHaveJSProperty('open', true)
  await expect(page.getByRole('dialog', { name: 'Plano de prueba de 1772' })).toBeVisible()
  await expect(visor.locator('.autor')).toHaveText('Autora de prueba · 1772')
  await expect(visor.locator('.fuente a')).toHaveAttribute('href', 'https://example.org/plano-1772')
  await expect(visor.locator('.fuente')).toContainText('Licencia: Dominio público (prueba)')
  await expect(visor.locator('.nota')).toContainText('calzado sobre la hoja de 1936')
  const img = visor.locator('img')
  await expect(img).toBeVisible()
  await expect(img).toHaveJSProperty('naturalWidth', 64)

  // la rueda acerca; las teclas de la ciudad (C: color) no la tocan mientras el visor está abierto
  const k0 = await page.evaluate(() => window.lab.visorPlano.estado.k)
  await visor.locator('.lienzo').hover()
  await page.mouse.wheel(0, -400)
  await expect.poll(() => page.evaluate(() => window.lab.visorPlano.estado.k)).toBeGreaterThan(k0)
  await page.keyboard.press('c')
  await expect(page.locator('#color')).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('0')
  await expect.poll(() => page.evaluate(() => window.lab.visorPlano.estado.k)).toBe(k0)

  await page.keyboard.press('Escape')
  await expect(visor).toBeHidden()
  await expect(boton).toBeFocused()

  // la tecla P abre el de la época elegida; el de 1936 es la hoja base
  await tintaEn(page, 5)
  await expect(boton).toHaveText('Ver el plano de 1936')
  await page.locator('#view canvas').first().click({ position: { x: 20, y: 300 } })
  await page.keyboard.press('p')
  await expect(visor).toBeVisible()
  await expect(visor.locator('h2')).toHaveText('Plano de prueba de 1936')
  await expect(visor.locator('.nota')).toHaveText('Es la hoja sobre la que está levantada la ciudad.')
  await visor.locator('.cerrar').click()
  await expect(visor).toBeHidden()
})

test('donde ya es ciudad, en 1936 la hoja es el plano y antes el suelo es liso, en tinta y en color', async ({ page }) => {
  test.setTimeout(180_000) // cuatro lecturas de píxeles en una sola página
  await abrir(page, { urbano: true })

  // en 1936, donde ya es ciudad, la hoja es el plano
  const en1936 = await tintaEn(page, 5)
  expect(en1936.oscuros).toBeGreaterThan(150)

  // dentro de la ciudad, antes de 1936, no va la hoja de 1936: sus calles y manzanas serían trazas falsas
  // bajo la ciudad de la época (I1772-008). En tinta, papel liso
  const en1772 = await tintaEn(page, 1)
  expect(en1772.oscuros).toBeLessThan(en1936.oscuros / 5)
  expect(en1772.media).toBeGreaterThan(200) // papel claro, no un hueco negro

  // y en color, la tierra de la calle, sin el dibujo del plano
  await page.evaluate(() => window.lab.alternarColor(true))
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1)
  const colorEn1936 = await tintaEn(page, 5)
  const colorEn1772 = await tintaEn(page, 1)
  expect(colorEn1772.desvio).toBeLessThan(colorEn1936.desvio / 3)
})

test('en 1772 el suelo liso lleva las calles de su referencia; en 1843, que todavía no la tiene, no', async ({ page }) => {
  // una calle norte-sur por el centro de la hoja (donde mide tintaEn): un campo de distancia de 50 × 50 texeles de
  // 2 m, con el eje en la columna 25
  const { plano } = await (await page.request.get('/datos/ciudad.json')).json()
  const [cx, cy] = [Math.round(plano.ancho / 2), Math.round(plano.alto / 2)]
  const lado = 50
  const datos = Buffer.alloc(lado * lado)
  for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) datos[j * lado + i] = Math.round(255 * Math.min(10, Math.abs(i + 0.5 - 25) * 2) / 10)
  const png = await sharp(datos, { raw: { width: lado, height: lado, channels: 1 } }).png().toBuffer()
  const medio = lado * 2 / plano.metro / 2 // px del plano
  const meta = { año: 1772, imagen: 'plano/calles-1772.png', caja: [cx - medio, cy - medio, cx + medio, cy + medio], ancho: lado, alto: lado, m_por_px: 2, dist_max_m: 10, nucleo_m: 4 }
  await abrir(page, { urbano: true, calles: { meta, png } })
  await page.waitForFunction(() => window.lab.ciudad.U.uCallesEpoca.value === 1)

  const en1772 = await tintaEn(page, 1)
  const en1843 = await tintaEn(page, 2)
  expect(en1772.oscuros).toBeGreaterThan(60) // las dos orillas a pluma
  expect(en1843.oscuros).toBeLessThan(en1772.oscuros / 4)
})
