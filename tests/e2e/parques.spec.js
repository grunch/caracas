import { test, expect } from '@playwright/test'

// El Parque Carabobo (#265): su suelo se dibuja desde 1889 y no antes; los caminos de Los Caobos, desde 1936; y las
// plazas de La India en El Paraíso (#266): el pedestal desde 1911 y los jardines desde 1936.
const ID = 'parque-carabobo'
const NACE = 3
const VISTA = { x: 1059, z: 485, dist: 220, yaw: 0, pitch: 1.1 }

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

test('el suelo del Parque Carabobo se dibuja desde 1889 y no en 1772 ni en 1843', async ({ page }) => {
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

for (const { id, nace, vista } of [
  { id: 'los-caobos', nace: 5, vista: { x: 2160, z: 770, dist: 500, yaw: 0, pitch: 1.1 } },
  { id: 'plazas-india', nace: 4, vista: { x: -1792, z: 1866, dist: 40, yaw: 0, pitch: 1.2 } },
]) {
  test(`el suelo de ${id} se dibuja desde la época ${nace} y no antes`, async ({ page }) => {
    test.setTimeout(300_000)
    const errores = []
    page.on('pageerror', (e) => errores.push(e.message))
    await page.goto('/?sinintro&capture&sinsw')
    await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.hitos?.userData?.rangos)
    for (const epoca of [nace - 1, nace, 6]) {
      await page.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), epoca)
      await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e, epoca)
      const cambiados = await pixelesDelHito(page, id, vista, epoca)
      if (epoca < nace) expect(cambiados, `${id} no existe en la época ${epoca}`).toBe(0)
      else expect(cambiados, `${id} se ve en la época ${epoca}`).toBeGreaterThan(40)
    }
    expect(errores).toEqual([])
  })
}

test('la marca del parque sale del hito; las fichas de los dos parques dicen qué dibuja cada plano y qué no', async ({ page }) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.lineaDeTiempo && window.lab?.marcasDelMapa && window.lab?.fichas)
  const marcas = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => ['parque-carabobo', 'los-caobos', 'la-india'].includes(m.id)).map((m) => [m.id, m.hito, m.nace, m.naceHito]))
  expect(marcas).toEqual([['parque-carabobo', 'parque-carabobo', 3, 3], ['los-caobos', 'los-caobos', 5, 5], ['la-india', 'plazas-india', 4, 4]])
  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)

  await enEpoca(3)
  await page.evaluate(() => window.lab.fichas.abrir('parque-carabobo'))
  await expect(page.locator('#ficha h2')).toHaveText('Plaza de Carabobo')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1881')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('ocho caminos')
  await enEpoca(5)
  await expect(page.locator('#ficha h2')).toHaveText('Parque Carabobo')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Narváez')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('no se dibuja')

  await page.evaluate(() => window.lab.fichas.abrir('los-caobos'))
  await expect(page.locator('#ficha h2')).toHaveText('Parque Los Caobos')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Parque Sucre')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1925')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('Lo que ves son esos caminos')

  await enEpoca(4)
  await page.evaluate(() => window.lab.fichas.abrir('la-india'))
  await expect(page.locator('#ficha h2')).toHaveText('Monumento Carabobo')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('21 de agosto de 1911')
})
