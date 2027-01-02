import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

// Subirse al tranvía de 1911 desde el modo a pie: junto al coche, E sube, la vista viaja con él y E deja en la calle.
test.use({ viewport: { width: 480, height: 360 } })

test('a pie en 1911: E sube al tranvía, la cámara va a bordo y E baja junto a la vía', async ({ page }) => {
  test.setTimeout(240000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?sinintro&sinsw&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo)
  await page.evaluate(() => { window.lab.levantar(true); window.lab.ciudad.U.uOla.value = 1e5; window.lab.lineaDeTiempo.elegir(4) })
  await page.waitForFunction(() => window.lab.tranvias?.epoca === 4 && window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 120000 })
  // el coche quedó donde se lo fijó: después de dos cuadros no se movió
  const quieto = () => expect.poll(() => page.evaluate(async () => {
    const donde = () => { const v = window.lab.tranvias.tranvias[0].vehiculos[0]; return `${v.x} ${v.z}` }
    const antes = donde()
    for (let k = 0; k < 3; k++) { window.lab.pedirCuadro(2); await new Promise((ok) => requestAnimationFrame(ok)) }
    return donde() === antes
  }), { timeout: 30000 }).toBe(true)
  // el coche, fijo en el arranque, y la cámara del mapa encima: se entra a pie junto a él
  await page.evaluate(() => {
    const { lab } = window
    lab.fijarTranvia(lab.tranvias.tranvias[0].ruta, 2)
    lab.pedirCuadro(5)
  })
  await quieto()
  await page.evaluate(() => {
    const v = window.lab.tranvias.tranvias[0].vehiculos[0]
    window.lab.cam.jump({ x: v.x - 2.6 * Math.sin(v.rumbo), z: v.z + 2.6 * Math.cos(v.rumbo), dist: 60, yaw: 0, pitch: 0.9 })
  })
  await entrarAlModo(page, { boton: 'caminar', modo: 'aPie' })
  const accion = page.locator('#subirse button').first()
  await expect(accion).toContainText('Subir al tranvía', { timeout: 60000 })
  await page.keyboard.press('KeyE')
  await expect(accion).toContainText('Bajar', { timeout: 60000 })
  const alturaSobreLaCalle = () => page.evaluate(() => {
    const { camera, sueloEn } = window.lab
    return camera.position.y - sueloEn(camera.position.x, camera.position.z)
  })
  await expect.poll(alturaSobreLaCalle, { timeout: 60000 }).toBeGreaterThan(2)
  await expect(page.locator('#subirse button').nth(1)).toBeVisible()
  // sin fijar, el coche anda y la vista va con él
  const vista = () => page.evaluate(() => {
    const { camera, tranvias } = window.lab
    const v = tranvias.tranvias[0].vehiculos[0]
    return { x: camera.position.x, z: camera.position.z, alCoche: Math.hypot(camera.position.x - v.x, camera.position.z - v.z) }
  })
  const fijar = (t) => page.evaluate((s) => { window.lab.fijarTranvia(window.lab.tranvias.tranvias[0].ruta, s); window.lab.pedirCuadro(5) }, t)
  await fijar(null)
  // soltarlo lo cambia de lugar, y la vista llega hasta ahí de a poco
  await expect.poll(async () => (await vista()).alCoche, { timeout: 60000 }).toBeLessThan(3)
  const antes = await vista()
  await expect.poll(async () => { const v = await vista(); return Math.hypot(v.x - antes.x, v.z - antes.z) }, { timeout: 60000 }).toBeGreaterThan(3)
  await expect.poll(async () => (await vista()).alCoche, { timeout: 60000 }).toBeLessThan(3)
  await fijar(2)
  await quieto()
  await accion.click()
  await expect.poll(() => page.evaluate(() => window.lab.aPie.enTranvia), { timeout: 60000 }).toBe(false)
  await expect.poll(alturaSobreLaCalle, { timeout: 60000 }).toBeLessThan(2)
  expect(errores).toEqual([])
})
