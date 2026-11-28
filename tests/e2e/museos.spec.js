import { test, expect } from '@playwright/test'

// Los museos de Los Caobos (#261): Bellas Artes se dibuja desde 1936 y el Museo de Ciencias, desde 1946.
const HITOS = {
  'bellas-artes': { nace: 5, vista: { x: 1947, z: 584, dist: 220, yaw: 0, pitch: 0.9 } },
  'museo-ciencias': { nace: 6, vista: { x: 1889, z: 680, dist: 220, yaw: 0, pitch: 0.9 } },
}

test.use({ viewport: { width: 400, height: 300 } })

/** Píxeles que cambian en la vista de un hito al esconder su geometría (0: no se dibuja en esa época). */
const pixelesDelHito = (page, id, vista, epoca) => page.evaluate(([id, vista, epoca]) => {
  const l = window.lab
  // lo que nace en 1946 va en otra malla, que se arma al llegar a esa época (src/main.js, prepararSilencio)
  const malla = [l.hitos, l.hitosSilencio].find((m) => m?.userData.rangos.some((x) => x.id === id))
  if (!malla) return 0 // todavía no hay malla que lo traiga: no se dibuja (y no se toca nada de la escena)
  const U = l.ciudad.U
  l.levantar(true)
  U.uOla.value = 1e5
  U.uEpocaDe.value = U.uEpocaA.value = epoca
  U.uOlaEpoca.value = 9000
  l.cam.jump(vista)
  l.cam.update(0)
  const r = malla.userData.rangos.find((x) => x.id === id)
  const vida = malla.geometry.attributes.aVida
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
}, [id, vista, epoca])

// un test por hito: cada uno recorre las seis épocas y dibuja dos veces por época
for (const [id, { nace, vista }] of Object.entries(HITOS)) {
  test(`${id} se dibuja desde la época ${nace} y no antes`, async ({ page }) => {
    test.setTimeout(300_000)
    const errores = []
    page.on('pageerror', (e) => errores.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error' && /shader|relieve|WebGLProgram/i.test(m.text())) errores.push(m.text()) })
    await page.goto('/?sinintro&capture&sinsw')
    await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.hitos?.userData?.rangos)

    for (const epoca of [1, 2, 3, 4, 5, 6]) {
      await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
      await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e, epoca)
      if (epoca === 6) await page.waitForFunction(() => window.lab.hitosSilencio?.userData?.rangos, null, { timeout: 120_000 })
      const cambiados = await pixelesDelHito(page, id, vista, epoca)
      if (epoca < nace) expect(cambiados, `${id} no existe en la época ${epoca}`).toBe(0)
      else expect(cambiados, `${id} se ve en la época ${epoca}`).toBeGreaterThan(40)
    }
    expect(errores).toEqual([])
  })
}

test('las marcas salen de sus hitos y cada ficha dice lo que el mapa muestra y lo que no', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  // la línea de tiempo, al armarse, vuelve a la primera época: se espera antes de elegir otra
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marcas = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => ['bellas-artes', 'museo-ciencias'].includes(m.id)).map((m) => [m.id, m.hito, m.nace, m.naceHito]))
  expect(marcas).toEqual([['bellas-artes', 'bellas-artes', 5, 5], ['museo-ciencias', 'museo-ciencias', 6, 6]])
  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)

  await enEpoca(5)
  await page.evaluate(() => window.lab.fichas.abrir('bellas-artes'))
  await expect(page.locator('#ficha h2')).toHaveText('Museo de Bellas Artes (sin inaugurar)')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('no lo levanta hasta 1946')
  await enEpoca(6)
  await expect(page.locator('#ficha h2')).toHaveText('Museo de Bellas Artes')

  await page.evaluate(() => window.lab.fichas.abrir('museo-ciencias'))
  await expect(page.locator('#ficha h2')).toHaveText('Museo de Ciencias')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Museo de Arqueología')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('no se dibujan')
})
