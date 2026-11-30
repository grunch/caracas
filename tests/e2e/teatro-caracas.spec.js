import { test, expect } from '@playwright/test'

// El Teatro Caracas (#256): el Coliseo de Veroes se dibuja en 1889 y 1911, y no antes ni después del incendio
// de 1919. La marca sale del hito.
const ID = 'teatro-caracas'
const [NACE, MUERE] = [3, 5]
// el centro del hito en metros del mundo (docs/teatro-caracas-georreferencia.json: píxel 9278,7 · 6471,7)
const VISTA = { x: 155, z: -184, dist: 150, yaw: 0, pitch: 0.9 }

test.use({ viewport: { width: 400, height: 300 } })

/** Píxeles que cambian en la vista del hito al esconder su geometría (0: no se dibuja en esa época). */
const pixelesDelHito = (page, id, vista, epoca) => page.evaluate(([id, vista, epoca]) => {
  const l = window.lab
  const malla = l.hitos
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

test('el Teatro Caracas se dibuja en 1889 y 1911, y no antes ni en 1936', async ({ page }) => {
  test.setTimeout(300_000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && /shader|relieve|WebGLProgram/i.test(m.text())) errores.push(m.text()) })
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.hitos?.userData?.rangos)

  for (const epoca of [1, 2, 3, 4, 5, 6]) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e, epoca)
    const cambiados = await pixelesDelHito(page, ID, VISTA, epoca)
    if (epoca < NACE || epoca >= MUERE) expect(cambiados, `${ID} no existe en la época ${epoca}`).toBe(0)
    else expect(cambiados, `${ID} se ve en la época ${epoca}`).toBeGreaterThan(40)
  }
  expect(errores).toEqual([])
})

test('la marca sale del hito y la ficha cuenta la fachada que describió la prensa en 1854', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marca = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => m.id === 'teatro-caracas').map((m) => [m.id, m.hito, m.nace, m.naceHito]))
  expect(marca).toEqual([['teatro-caracas', 'teatro-caracas', 3, 3]])
  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)

  await enEpoca(3)
  await page.evaluate(() => window.lab.fichas.abrir('teatro-caracas'))
  await expect(page.locator('#ficha h2')).toHaveText('Teatro Caracas')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Mariano de Briceño')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('23 pies de ancho y 30 de alto')
  await enEpoca(4)
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1 de abril de 1919')
})
