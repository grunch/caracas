import { test, expect } from '@playwright/test'

// Los trenes (#554, T82.TREN.5): sin ?quieto, un tren a la vista se mueve entre dos instantes; tocarlo abre la ficha
// de su línea, con sus fuentes. Que con ?quieto no se muevan y que con «reducir movimiento» no haya trenes lo
// comprueba tests/e2e/trenes.spec.js.
test.use({ viewport: { width: 640, height: 480 } })

/** Elige la época y espera a que la capa tenga sus trenes, con la ciudad levantada y sin los carteles de las marcas. */
const enEpoca = (page, epoca) => page.evaluate(async (e) => {
  window.lab.levantar(true)
  window.lab.ciudad.U.uOla.value = 1e5 // la ola ya pasó: con la ciudad acostada los trenes no se ven
  window.lab.alternarMarcas?.(false)
  window.lab.lineaDeTiempo.elegir(e)
  for (let k = 0; k < 900; k++) {
    const t = window.lab.trenes
    if (t && t.epoca === e && window.lab.ciudad.U.uEpocaA.value === e) return t
    await new Promise((ok) => setTimeout(ok, 100))
  }
  return window.lab.trenes
}, epoca)

/** Pone la cámara sobre el tren de la ruta y espera a que esté a la vista. */
async function mirarTren(page, linea, dist) {
  const tren = (await page.evaluate(() => window.lab.trenes)).trenes.find((t) => t.linea === linea)
  expect(tren, linea).toBeTruthy()
  const v = tren.vehiculos[0]
  await page.evaluate(({ x, z, dist: d }) => { window.lab.cam.jump({ x, z, dist: d, pitch: 1.1, yaw: 0 }); window.lab.pedirCuadro(4) }, { x: v.x, z: v.z, dist })
  await page.waitForFunction((l) => window.lab.trenes.trenes.find((t) => t.linea === l)?.enVista, linea, { timeout: 60000 })
  return tren.ruta
}

/** Dónde se ve en pantalla (px de la página) el centro de la locomotora del tren de la línea. */
const enPantalla = (page, linea) => page.evaluate((l) => {
  const { lab } = window
  const v = lab.trenes.trenes.find((t) => t.linea === l).vehiculos[0]
  const p = lab.camera.position.clone().set(v.x, v.y + 1.8, v.z).project(lab.camera)
  const caja = lab.renderer.domElement.getBoundingClientRect()
  return { x: caja.left + ((p.x + 1) / 2) * caja.width, y: caja.top + ((1 - p.y) / 2) * caja.height }
}, linea)

test('sin ?quieto, un tren a la vista cambia de posición entre dos instantes', async ({ page }) => {
  test.setTimeout(240000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.trenes, null, { timeout: 150000 })

  const de1911 = await enEpoca(page, 4)
  expect(de1911.quieto).toBe(false)
  await mirarTren(page, 'central', 600)
  const posicion = () => page.evaluate(() => {
    const t = window.lab.trenes.trenes.find((x) => x.linea === 'central')
    return { x: t.vehiculos[0].x, z: t.vehiculos[0].z, enVista: t.enVista }
  })
  const antes = await posicion()
  // una parada en la estación dura 40 s (src/trenes/movimiento.js, MARCHA): dentro de 90 s, el tren arranca
  await expect.poll(async () => {
    const ahora = await posicion()
    return Math.hypot(ahora.x - antes.x, ahora.z - antes.z)
  }, { timeout: 90000, intervals: [1000] }).toBeGreaterThan(0.5)
  expect((await page.evaluate(() => window.lab.trenes)).cuadrosPedidos).toBeGreaterThan(0)
  expect(errores).toEqual([])
})

test('tocar el tren abre la ficha de su línea con su fuente: La Guaira en 1889 y el Central probable en 1946', async ({ page }) => {
  test.setTimeout(240000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?quieto&sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.trenes, null, { timeout: 150000 })
  const ficha = page.locator('#ficha')

  // 1889, La Guaira: vapor ilustrativo, con la electrificación de 1928 y sus fuentes con enlace
  await enEpoca(page, 3)
  await mirarTren(page, 'la-guaira', 90)
  const lg = await enPantalla(page, 'la-guaira')
  await page.mouse.click(lg.x, lg.y)
  await expect(ficha).toHaveClass(/\bver\b/)
  await expect(ficha.locator('h2')).toHaveText('Ferrocarril La Guaira–Caracas')
  await expect(ficha.locator('.era')).toHaveText('Hacia 1889')
  await expect(ficha).toContainText('ilustrativo')
  await expect(ficha).toContainText('no hay horario')
  await expect(ficha.locator('.fuente a[href="https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html"]')).toHaveCount(1)
  await ficha.locator('.x').click()
  await expect(ficha).not.toHaveClass(/\bver\b/)

  // 1946, el Central: reconstrucción probable, con Stiles (1949) entre sus fuentes
  const de1946 = await enEpoca(page, 6)
  // en 1946 corren los tres, el Central como reconstrucción probable (src/trenes/servicio.js)
  expect(de1946.trenes.map((t) => t.linea).sort()).toEqual(['central', 'gran-ferrocarril', 'la-guaira'])
  await mirarTren(page, 'central', 90)
  const central = await enPantalla(page, 'central')
  await page.mouse.click(central.x, central.y)
  await expect(ficha).toHaveClass(/\bver\b/)
  await expect(ficha.locator('h2')).toHaveText('Ferrocarril Central de Venezuela')
  await expect(ficha.locator('.era')).toHaveText('En 1946: reconstrucción probable')
  await expect(ficha.locator('.fuente a[href*="publications.gc.ca"]')).toHaveCount(1)

  // arrastrar la vista sobre el tren no abre nada
  await ficha.locator('.x').click()
  const otra = await enPantalla(page, 'central')
  await page.mouse.move(otra.x, otra.y)
  await page.mouse.down()
  await page.mouse.move(otra.x + 60, otra.y + 20, { steps: 5 })
  await page.mouse.up()
  await expect(ficha).not.toHaveClass(/\bver\b/)
  expect(errores).toEqual([])
})
