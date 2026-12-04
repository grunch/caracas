import { test, expect } from '@playwright/test'

// El hipódromo de El Paraíso (#266): la pista se dibuja desde 1911 y cambia de trazado en 1936.
const ID = 'hipodromo'
const NACE = 4
const VISTA = { x: -1680, z: 1560, dist: 700, yaw: 0, pitch: 1.2 }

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

test('la pista del hipódromo se dibuja desde 1911 y no antes', async ({ page }) => {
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
    if (epoca < NACE) expect(cambiados, `${ID} no existe en la época ${epoca}`).toBe(0)
    else expect(cambiados, `${ID} se ve en la época ${epoca}`).toBeGreaterThan(40)
  }
  expect(errores).toEqual([])
})

test('la marca sale del hito y las fichas dicen qué pista dibuja cada plano y qué no se dibuja', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marcas = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => ['hipodromo', 'el-paraiso'].includes(m.id)).map((m) => [m.id, m.hito, m.nace, m.naceHito]))
  expect(marcas).toEqual([['el-paraiso', null, 4, 4], ['hipodromo', 'hipodromo', 4, 4]])
  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)

  await enEpoca(4)
  await page.evaluate(() => window.lab.fichas.abrir('hipodromo'))
  await expect(page.locator('#ficha h2')).toHaveText('Hipódromo del Paraíso')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1908')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('tribunas y edificios no se dibujan')
  await enEpoca(5)
  await expect(page.locator('#ficha h2')).toHaveText('Hipódromo Nacional')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('690 × 185 m')

  await page.evaluate(() => window.lab.fichas.abrir('el-paraiso'))
  // La India tiene su marca y su ficha (#266, tests/e2e/parques.spec.js); Washington, ningún plano lo dibuja
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('ningún plano del catálogo la dibuja')
})
