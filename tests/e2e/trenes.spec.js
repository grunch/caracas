import { test, expect } from '@playwright/test'

// Los trenes (#554, T82.TREN.4): con ?quieto cada época trae los trenes de rutasConTren (src/trenes/servicio.js),
// quietos y deterministas. En 1911 corren los tres; en 1889, La Guaira y el Central (el Gran Ferrocarril va en
// obra); en 1843 no hay ninguno. 1946 no se fija aquí: lo que corre ese año lo decide servicio.js.
test.use({ viewport: { width: 400, height: 300 } })

const trenesEn = (page, epoca) => page.evaluate(async (e) => {
  window.lab.lineaDeTiempo.elegir(e)
  for (let k = 0; k < 600; k++) {
    const t = window.lab.trenes
    if (t && t.epoca === e && window.lab.ciudad.U.uEpocaA.value === e) return t
    await new Promise((ok) => setTimeout(ok, 100))
  }
  return window.lab.trenes
}, epoca)

test('con ?quieto: tres trenes en 1911, dos en 1889 y ninguno en 1843, quietos', async ({ page }) => {
  test.setTimeout(170000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?quieto&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.trenes, null, { timeout: 150000 })

  const de1911 = await trenesEn(page, 4)
  expect(de1911.quieto).toBe(true)
  expect(de1911.trenes.map((t) => t.linea).sort()).toEqual(['central', 'gran-ferrocarril', 'la-guaira'])
  expect(de1911.trenes.every((t) => t.traccion === 'vapor')).toBe(true)

  const de1889 = await trenesEn(page, 3)
  expect(de1889.trenes.map((t) => t.linea).sort()).toEqual(['central', 'la-guaira'])

  const de1843 = await trenesEn(page, 2)
  expect(de1843.trenes).toEqual([])

  // quieto: la misma posición un rato después
  const antes = await trenesEn(page, 4)
  await page.waitForTimeout(1500)
  const despues = await page.evaluate(() => window.lab.trenes)
  expect(despues.trenes.map((t) => t.vehiculos[0])).toEqual(antes.trenes.map((t) => t.vehiculos[0]))
  expect(errores).toEqual([])
})

test('«reducir movimiento»: sin trenes mientras está prendido; al quitarlo con la página abierta, aparecen', async ({ page }) => {
  test.setTimeout(170000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?quieto&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo, null, { timeout: 150000 })
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(4))
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 4, null, { timeout: 60000 })
  await page.waitForTimeout(2000)
  expect(await page.evaluate(() => window.lab.trenes?.trenes.length ?? 0)).toBe(0)

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForFunction(() => window.lab.trenes?.activo && window.lab.trenes.epoca === 4, null, { timeout: 60000 })
  expect((await page.evaluate(() => window.lab.trenes)).trenes).toHaveLength(3)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => window.lab.trenes?.activo === false, null, { timeout: 30000 })
})
