import { test, expect } from '@playwright/test'

// El Calvario (#251): la capilla de Lourdes se dibuja desde 1889 y el Arco de la Federación (de 1895) desde 1911.
const HITOS = {
  'capilla-lourdes': { nace: 3, vista: { x: -801, z: 41, dist: 200, yaw: 0.4, pitch: 0.9 } },
  'arco-federacion': { nace: 4, vista: { x: -700, z: -2, dist: 200, yaw: 0, pitch: 0.9 } },
}

test.use({ viewport: { width: 400, height: 300 } })

/** Píxeles que cambian en la vista de un hito al esconder su geometría (0: no se dibuja en esa época). */
const pixelesDelHito = (page, id, vista, epoca) => page.evaluate(([id, vista, epoca]) => {
  const l = window.lab
  const U = l.ciudad.U
  l.levantar(true)
  U.uOla.value = 1e5
  U.uEpocaDe.value = U.uEpocaA.value = epoca
  U.uOlaEpoca.value = 9000
  l.cam.jump(vista)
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
  const marcas = await page.evaluate(() => window.lab.marcasDelMapa.filter((m) => ['capilla-lourdes', 'arco-federacion'].includes(m.id)).map((m) => [m.id, m.hito, m.nace, m.naceHito]))
  expect(marcas).toEqual([['capilla-lourdes', 'capilla-lourdes', 3, 3], ['arco-federacion', 'arco-federacion', 4, 4]])
  const enEpoca = (e) => page.evaluate((e) => { const l = window.lab; l.ciudad.U.uEpocaDe.value = l.ciudad.U.uEpocaA.value = e; l.pedirCuadro(3) }, e)

  await enEpoca(3)
  await page.evaluate(() => window.lab.fichas.abrir('capilla-lourdes'))
  await expect(page.locator('#ficha h2')).toHaveText('Capilla de Lourdes')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('plano de 1936 llevada hacia atrás')
  await enEpoca(5)
  await expect(page.locator('#ficha h2')).toHaveText('Capilla del Calvario')

  await page.evaluate(() => window.lab.fichas.abrir('arco-federacion'))
  await expect(page.locator('#ficha h2')).toHaveText('Arco de la Federación')
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('formas simplificadas')

  await enEpoca(3)
  await page.evaluate(() => window.lab.fichas.abrir('estanque-calvario'))
  const vigente = page.locator('#ficha .texto p.epoca.rige')
  await expect(vigente).toContainText('agua a ras')
  await enEpoca(4)
  await expect(vigente).toContainText('Razetti')
  await enEpoca(5)
  await expect(vigente).toContainText('concreto armado')
  await enEpoca(6)
  await expect(vigente).toContainText('Es probable')

  await enEpoca(3)
  await page.evaluate(() => window.lab.fichas.abrir('calvario'))
  await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('no se modelan')
  await expect(page.locator('#ficha .texto p.epoca.rige')).not.toContainText('Arco')
})
