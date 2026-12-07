import { test, expect } from '@playwright/test'

// Plaza El Venezolano (#573): el pedestal de la estatua de Antonio Leocadio Guzmán, a ras, se ve en 1889 y 1911, en el
// centro del cuadro, y en ninguna otra época; desde 1936 la estatua de pie, en el punto del plano de 1936, se ve en 1936
// y 1946 (#639). La ficha tiene un texto propio en 1936.
const CENTRO = { x: 184, z: 133 } // metros del mundo: el centro del cuadro (docs/san-jacinto-georreferencia.json)
const CENTRO_1936 = { x: 186, z: 119 } // el pedestal del plano de 1936, píxel (9340,5; 7077,5)
const HUELLA = { vidas: [[3, 5]], sobre: -1 } // la huella a ras de 1889 y 1911
const ESTATUA = { vidas: [[5, 0]], sobre: 2.5 } // de lo que nace en 1936, solo lo que pasa de 2,5 m: la estatua

test.use({ viewport: { width: 400, height: 300 } })

/** Píxeles que cambian al esconder los vértices de la plaza con esas vidas y más altos que `sobre` (m sobre su piso). */
const pixelesDe = (page, epoca, centro, { vidas, sobre }) => page.evaluate(([centro, epoca, vidas, sobre]) => {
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
  const alto = l.hitos.geometry.attributes.position
  const del = []
  const esDe = (i) => alto.getY(i) > sobre && vidas.some(([n, m]) => vida.array[i * 2] === n && vida.array[i * 2 + 1] === m)
  for (let i = r.desde; i < r.hasta; i++) if (esDe(i)) del.push([i, vida.array[i * 2], vida.array[i * 2 + 1]])
  const gl = l.renderer.getContext()
  const leer = () => {
    l.renderer.render(l.scene, l.camera)
    const p = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4)
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, p)
    return p
  }
  const con = leer()
  try {
    for (const [i] of del) { vida.array[i * 2] = 99; vida.array[i * 2 + 1] = 0 }
    vida.needsUpdate = true
    const sin = leer()
    let n = 0
    for (let i = 0; i < con.length; i += 4) if (con[i] !== sin[i] || con[i + 1] !== sin[i + 1] || con[i + 2] !== sin[i + 2]) n++
    return { vertices: del.length, n }
  } finally {
    for (const [i, n, m] of del) { vida.array[i * 2] = n; vida.array[i * 2 + 1] = m }
    vida.needsUpdate = true
    l.renderer.render(l.scene, l.camera)
    U.uOlaEpoca.value = 8999
    l.pedirCuadro(3)
  }
}, [centro, epoca, vidas, sobre])

test('la huella del pedestal se ve en 1889 y 1911, y la estatua de pie en 1936 y 1946', async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.hitos?.userData?.rangos)
  for (const epoca of [2, 3, 4, 5, 6]) {
    await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e, epoca)
    const huella = await pixelesDe(page, epoca, CENTRO, HUELLA)
    expect(huella.vertices, 'la huella tiene vértices').toBeGreaterThan(0)
    if (epoca === 3 || epoca === 4) expect(huella.n, `la huella se ve en la época ${epoca}`).toBeGreaterThan(5)
    else expect(huella.n, `la huella no está en la época ${epoca}`).toBe(0)
    const estatua = await pixelesDe(page, epoca, CENTRO_1936, ESTATUA)
    expect(estatua.vertices, 'la estatua tiene vértices').toBeGreaterThan(0)
    if (epoca >= 5) expect(estatua.n, `la estatua se ve en la época ${epoca}`).toBeGreaterThan(50)
    else expect(estatua.n, `la estatua no está en la época ${epoca}`).toBe(0)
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
