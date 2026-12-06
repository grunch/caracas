import { test, expect } from '@playwright/test'

// Plaza El Venezolano (#573): el pedestal de la estatua de Antonio Leocadio Guzmán, a ras, se ve de 1889 a 1936 y en
// ninguna otra época; la ficha tiene un texto propio en 1936.
const CENTRO = { x: 184, z: 133 } // metros del mundo: el centro del cuadro (docs/san-jacinto-georreferencia.json)

test.use({ viewport: { width: 400, height: 300 } })

/** Píxeles que cambian al esconder los vértices del pedestal (los de la plaza que viven de 1889 a 1936). */
const pixelesDelPedestal = (page, epoca) => page.evaluate(([centro, epoca]) => {
  const l = window.lab
  const U = l.ciudad.U
  l.levantar(true)
  U.uOla.value = 1e5
  U.uEpocaDe.value = U.uEpocaA.value = epoca
  U.uOlaEpoca.value = 9000
  l.cam.jump({ ...centro, dist: 40, yaw: -0.6, pitch: 1.2 })
  l.cam.update(0)
  const r = l.hitos.userData.rangos.find((x) => x.id === 'plaza-venezolano')
  const vida = l.hitos.geometry.attributes.aVida
  const del = []
  for (let i = r.desde; i < r.hasta; i++) if (vida.array[i * 2] === 3 && vida.array[i * 2 + 1] === 6) del.push(i)
  const gl = l.renderer.getContext()
  const leer = () => {
    l.renderer.render(l.scene, l.camera)
    const p = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4)
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, p)
    return p
  }
  const con = leer()
  try {
    for (const i of del) { vida.array[i * 2] = 99; vida.array[i * 2 + 1] = 0 }
    vida.needsUpdate = true
    const sin = leer()
    let n = 0
    for (let i = 0; i < con.length; i += 4) if (con[i] !== sin[i] || con[i + 1] !== sin[i + 1] || con[i + 2] !== sin[i + 2]) n++
    return { vertices: del.length, n }
  } finally {
    for (const i of del) { vida.array[i * 2] = 3; vida.array[i * 2 + 1] = 6 }
    vida.needsUpdate = true
    l.renderer.render(l.scene, l.camera)
    U.uOlaEpoca.value = 8999
    l.pedirCuadro(3)
  }
}, [CENTRO, epoca])

test('el pedestal se ve de 1889 a 1936 y en ninguna otra época', async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.hitos?.userData?.rangos)
  for (const epoca of [2, 3, 4, 5, 6]) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e, epoca)
    const { vertices, n } = await pixelesDelPedestal(page, epoca)
    expect(vertices, 'el pedestal tiene vértices').toBeGreaterThan(0)
    if (epoca >= 3 && epoca <= 5) expect(n, `se ve en la época ${epoca}`).toBeGreaterThan(5)
    else expect(n, `no está en la época ${epoca}`).toBe(0)
  }
})

test('la ficha de 1936 cuenta la plaza del mercado al pie de la estatua', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.fichas && window.lab?.lineaDeTiempo)
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(5))
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 5)
  await page.evaluate(() => window.lab.fichas.abrir('plaza-venezolano'))
  await expect(page.locator('#ficha h2')).toHaveText('Plaza El Venezolano')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('al pie de la estatua')
})
