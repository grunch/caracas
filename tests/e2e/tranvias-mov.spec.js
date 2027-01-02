import { test, expect } from '@playwright/test'

// Tranvías en movimiento (#735): con ?quieto, coches en 1889 (animal) y 1911 (eléctrico); ninguno en 1843 ni 1936.
test.use({ viewport: { width: 400, height: 300 } })

const tranviasEn = (page, epoca) => page.evaluate(async (e) => {
  window.lab.lineaDeTiempo.elegir(e)
  for (let k = 0; k < 600; k++) {
    const t = window.lab.tranvias
    if (t && t.epoca === e && window.lab.ciudad.U.uEpocaA.value === e) return t
    await new Promise((ok) => setTimeout(ok, 100))
  }
  throw new Error(`la época ${e} no llegó con sus tranvías en 60 s`)
}, epoca)

test('con ?quieto: coches en 1889 y 1911, ninguno en 1843 ni 1936', async ({ page }) => {
  test.setTimeout(170000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?quieto&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo, null, { timeout: 150000 })

  // en una época sin tranvías no se pide ni la capa
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(2))
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 2, null, { timeout: 60000 })
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => window.lab.tranvias)).toBeNull()

  const de1911 = await tranviasEn(page, 4)
  expect(de1911.quieto).toBe(true)
  expect(de1911.tranvias.length).toBeGreaterThanOrEqual(5)
  expect(de1911.tranvias.every((t) => t.traccion === 'electrico')).toBe(true)

  const de1889 = await tranviasEn(page, 3)
  expect(de1889.tranvias.length).toBeGreaterThanOrEqual(5)
  expect(de1889.tranvias.every((t) => t.traccion === 'animal')).toBe(true)

  expect((await tranviasEn(page, 2)).tranvias).toEqual([])
  expect((await tranviasEn(page, 5)).tranvias).toEqual([])

  const antes = await tranviasEn(page, 4)
  await page.waitForTimeout(1500)
  const despues = await page.evaluate(() => window.lab.tranvias)
  expect(despues.tranvias.map((t) => t.vehiculos[0])).toEqual(antes.tranvias.map((t) => t.vehiculos[0]))
  expect(errores).toEqual([])
})

test('en 1889, al acercarse, bajan los caballos de Blender y se dibujan sin errores', async ({ page }) => {
  test.setTimeout(240000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (/THREE\.WebGLProgram|tranvía de cerca/.test(m.text())) errores.push(m.text()) })
  const bajados = []
  page.on('response', (r) => { if (r.ok() && /caballos-media[^/]*\.pak/.test(r.url())) bajados.push('media') })
  await page.goto('/?sinintro&sinsw&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo, null, { timeout: 150000 })
  await page.evaluate(() => { window.lab.levantar(true); window.lab.ciudad.U.uOla.value = 1e5; window.lab.lineaDeTiempo.elegir(3) })
  await page.waitForFunction(() => window.lab.tranvias?.epoca === 3 && window.lab.ciudad.U.uOlaEpoca.value >= 9000, null, { timeout: 120000 })
  await page.evaluate(() => { const { lab } = window; lab.fijarTranvia(lab.tranvias.tranvias[0].ruta, 20); lab.pedirCuadro(5) })
  await page.waitForFunction(() => { window.lab.pedirCuadro(2); return window.lab.tranvias.tranvias[0].vehiculos[1].dibujado }, null, { timeout: 60000 })
  await page.evaluate(() => {
    const v = window.lab.tranvias.tranvias[0].vehiculos[1]
    window.lab.cam.jump({ x: v.x, z: v.z, dist: 30, yaw: 0, pitch: 0.9 })
    window.lab.pedirCuadro(5)
  })
  await expect.poll(() => bajados, { timeout: 60000 }).toContain('media')
  await page.evaluate(() => window.lab.pedirCuadro(10))
  await page.waitForTimeout(1500)
  expect(errores).toEqual([])
})

test('«reducir movimiento»: sin tranvías mientras está prendido', async ({ page }) => {
  test.setTimeout(170000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?quieto&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo, null, { timeout: 150000 })
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(4))
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 4, null, { timeout: 60000 })
  await page.waitForTimeout(2000)
  expect(await page.evaluate(() => window.lab.tranvias?.tranvias.length ?? 0)).toBe(0)

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForFunction(() => window.lab.tranvias?.activo && window.lab.tranvias.epoca === 4, null, { timeout: 60000 })
  expect((await page.evaluate(() => window.lab.tranvias)).tranvias.length).toBeGreaterThanOrEqual(5)
})
