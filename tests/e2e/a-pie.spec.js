import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

// A pie (T60): baja a la calle, corre con el teclado, no tapa los años y vuelve al mapa con Esc.
test.use({ viewport: { width: 900, height: 560 } })

test('«Caminar» baja a la calle; W corre, las flechas no mueven el mapa y Esc vuelve a la vista de antes', async ({ page }) => {
  test.setTimeout(240000) // espera a que lleguen las casas: la entrada sola puede llevar 120 s
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  // en el paseo de la Plaza Bolívar, al oeste del monumento: ahí se entra
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000; window.lab.cam.jump({ x: -10, z: 0, dist: 200, yaw: 0, pitch: 0.9 }) })
  const boton = page.locator('#caminar')
  await expect(page.locator('#recorrer')).toBeVisible()   // los modos, bajo «Recorrer»
  // las casas llegan después de ready: el botón entra cuando están
  await entrarAlModo(page, { boton: 'caminar', modo: 'aPie' })

  await expect(page.locator('body')).toHaveClass(/modo-caminar/)
  await expect(boton).toHaveText('Volver al mapa')
  await expect(page.locator('#modo')).toBeVisible()
  await expect(page.locator('#modo .raton')).toContainText('Mayús para caminar')
  await expect(page.locator('#buscar')).toBeHidden()
  expect(await page.evaluate(() => window.lab.camera.near)).toBeLessThan(1)
  // los ojos, a 1,60 m del pavimento de la plaza, que se dibuja 0,37 m sobre el terreno (los pisos llegan aparte)
  await expect.poll(() => page.evaluate(() => {
    const { aPie, camera, sueloEn } = window.lab
    return camera.position.y - sueloEn(aPie.estado.x, aPie.estado.z)
  }), { timeout: 30000 }).toBeCloseTo(1.97, 1)

  // el cartel del modo no se encima con los años
  const cartel = await page.locator('#modo').boundingBox()
  const años = await page.locator('#epocas').boundingBox()
  if (años) expect(cartel.y + cartel.height <= años.y || años.y + años.height <= cartel.y || cartel.x + cartel.width <= años.x).toBe(true)

  const mapa = await page.evaluate(() => ({ ...window.lab.cam.goal }))
  const antes = await page.evaluate(() => window.lab.aPie.estado)
  await page.keyboard.down('KeyW')
  await expect.poll(() => page.evaluate(() => window.lab.aPie.estado.z), { timeout: 20000 }).not.toBe(antes.z)
  await page.keyboard.up('KeyW')
  await page.keyboard.press('ArrowRight')
  expect(await page.evaluate(() => ({ ...window.lab.cam.goal }))).toEqual(mapa) // el mapa no se movió

  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/modo-caminar/)
  await expect(boton).toHaveText('Caminar')
  expect(await page.evaluate(() => window.lab.camera.near)).toBe(5)
  expect(errores).toEqual([])
})

// En los servidores más lentos de GitHub cada cuadro por software ocupa el hilo varios segundos y el gesto se atiende en
// el hueco siguiente. Con cuadros de 2 s, los 5 s por defecto vencían antes de que llegara; no se pierde ninguno (#672).
const GESTO_EN_UN_SERVIDOR_LENTO_MS = 60_000

test.describe('mando a pie', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('dos dedos independientes, mando visible sin solapes y salida al mapa', async ({ page }) => {
    test.setTimeout(240000)
    await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
    await page.waitForFunction(() => window.lab?.ready)
    await entrarAlModo(page, { boton: 'caminar', modo: 'aPie' })
    const mando = page.getByRole('group', { name: 'Dirección de la caminata' })
    await expect(mando).toBeVisible()
    await expect(page.locator('#modo .dedos')).toContainText('al borde para correr')
    for (const [width, height] of [[320, 568], [740, 360], [390, 844]]) {
      await page.setViewportSize({ width, height })
      const r = await mando.boundingBox()
      const b = await page.locator('#botones').boundingBox()
      expect(r.x + r.width).toBeLessThanOrEqual(b.x)
      expect(r.y + r.height).toBeLessThanOrEqual(height)
    }
    const cdp = await page.context().newCDPSession(page)
    const tocar = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
    const r = await mando.boundingBox()
    const mover = { x: r.x + r.width / 2, y: r.y + 15, id: 0 }
    const mirar = { x: 264, y: 385, id: 1 }
    const estado = () => page.evaluate(() => window.lab.aPie.estado)
    const antes = await estado()
    await tocar('touchStart', mover)
    await expect.poll(async () => (await estado()).z, { timeout: GESTO_EN_UN_SERVIDOR_LENTO_MS }).toBeLessThan(antes.z)
    await tocar('touchStart', mover, mirar)
    await tocar('touchMove', mover, { ...mirar, x: 315 })
    await expect.poll(async () => (await estado()).rumbo, { timeout: GESTO_EN_UN_SERVIDOR_LENTO_MS }).toBeGreaterThan(antes.rumbo)
    await tocar('touchEnd', mover)
    const parado = await estado()
    await tocar('touchMove', { ...mirar, x: 350 })
    await expect.poll(async () => (await estado()).rumbo, { timeout: GESTO_EN_UN_SERVIDOR_LENTO_MS }).toBeGreaterThan(parado.rumbo)
    expect((await estado()).z).toBe(parado.z)
    await tocar('touchEnd')
    await page.locator('#caminar').tap()
    await expect(mando).toBeHidden()
  })
})
