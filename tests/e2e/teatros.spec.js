import { test, expect } from '@playwright/test'

// Los teatros (#256): el Nacional se dibuja desde 1911; el Caracas y el Principal son solo marca y ficha.
const HITO = 'teatro-nacional'
const CENTRO = { x: -92, z: 562 } // metros del mundo: el centro del recuadro, (8785, 7964) en píxeles del plano

test.use({ viewport: { width: 400, height: 300 } })

/** Píxeles que cambian en la vista del solar al esconder la geometría de un hito (0: no se dibuja en esa época). */
const pixelesDelHito = (page, id, epoca) => page.evaluate(([id, centro, epoca]) => {
  const l = window.lab
  const U = l.ciudad.U
  l.levantar(true)
  U.uOla.value = 1e5
  U.uEpocaDe.value = U.uEpocaA.value = epoca
  U.uOlaEpoca.value = 9000
  l.cam.jump({ ...centro, dist: 170, yaw: 0.6, pitch: 0.85 })
  l.cam.update(0)
  const r = l.hitos.userData.rangos.find((x) => x.id === id)
  const vida = l.hitos.geometry.attributes.aVida
  const original = vida.array.slice(r.desde * 2, r.hasta * 2)
  const gl = l.renderer.getContext()
  const leer = () => {
    l.renderer.render(l.scene, l.camera)
    const p = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4)
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, p)
    return p
  }
  const conHito = leer()
  try {
    for (let i = r.desde; i < r.hasta; i++) { vida.array[i * 2] = 99; vida.array[i * 2 + 1] = 0 }
    vida.needsUpdate = true
    const sinHito = leer()
    let n = 0
    for (let i = 0; i < conHito.length; i += 4) {
      if (conHito[i] !== sinHito[i] || conHito[i + 1] !== sinHito[i + 1] || conHito[i + 2] !== sinHito[i + 2]) n++
    }
    return n
  } finally {
    vida.array.set(original, r.desde * 2)
    vida.needsUpdate = true
    l.renderer.render(l.scene, l.camera)
    U.uOlaEpoca.value = 8999
    l.pedirCuadro(3)
  }
}, [id, CENTRO, epoca])

test('el Teatro Nacional no existe en 1889 y se ve en 1911 y 1936, sin errores de shader', async ({ page }) => {
  test.setTimeout(300_000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && /shader|relieve|WebGLProgram/i.test(m.text())) errores.push(m.text()) })
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.hitos?.userData?.rangos)

  for (const [epoca, enPie] of [[3, false], [4, true], [5, true]]) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e, epoca)
    const cambiados = await pixelesDelHito(page, HITO, epoca)
    if (enPie) expect(cambiados, `se ve en la época ${epoca}`).toBeGreaterThan(10)
    else expect(cambiados, `no existe en la época ${epoca}`).toBe(0)
  }
  expect(errores).toEqual([])
})

test('las marcas de los tres teatros: el Nacional sale de su hito; el Caracas y el Principal dicen que no se dibujan', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.marcasDelMapa && window.lab?.fichas && window.lab?.lineaDeTiempo)
  const marcas = await page.evaluate(() => ['teatro-nacional', 'teatro-caracas', 'teatro-principal'].map((id) => { const m = window.lab.marcasDelMapa.find((x) => x.id === id); return [m.hito ?? null, m.nace] }))
  expect(marcas).toEqual([['teatro-nacional', 4], [null, 3], [null, 5]])
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(4))
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 4)
  await page.evaluate(() => window.lab.fichas.abrir('teatro-caracas'))
  await expect(page.locator('#ficha h2')).toHaveText('Teatro Caracas')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1 de abril de 1919')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('no se dibuja')
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(5))
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 5)
  await page.evaluate(() => window.lab.fichas.abrir('teatro-principal'))
  await expect(page.locator('#ficha h2')).toHaveText('Teatro Principal')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('no se dibuja')
})
