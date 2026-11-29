import { test, expect } from '@playwright/test'

// Maternidad Concepción Palacios (#263): inaugurada en 1938, se dibuja solo en 1946.
const HITOS = {
  maternidad: { nace: 6, vista: { x: -1810, z: 1150, dist: 220, yaw: 0, pitch: 0.9 } },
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

// recorre las seis épocas y dibuja dos veces por época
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

test('la marca sale del hito, vive solo en 1946 y la ficha dice qué se dibuja y por qué no está en 1936', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  // la línea de tiempo, al armarse, vuelve a la primera época: se espera antes de elegir otra
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marcas = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => m.id === 'maternidad').map((m) => [m.hito, m.nace, m.naceHito]))
  expect(marcas).toEqual([['maternidad', 6, 6]])
  await page.evaluate(() => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = 6; l.pedirCuadro(3) })
  await page.evaluate(() => window.lab.fichas.abrir('maternidad'))
  await expect(page.locator('#ficha h2')).toHaveText('Maternidad Concepción Palacios')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('17 de diciembre de 1938')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('el mapa no la muestra en esa época')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('no se dibujan')
})
