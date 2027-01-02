import { test, expect } from '@playwright/test'
import { HITOS_LIVIANOS } from '../../src/hitos/livianos.js'
import { suelosDelShader } from '../../src/hitos/suelos-propios.js'

// Mientras el worker arma los hitos, la ciudad ya puede estar en pie: el suelo no se recorta donde va a ir su
// plataforma, porque se vería la mesa de abajo como un cuadro marrón.
test.use({ viewport: { width: 400, height: 300 } })

const LADO = 24 // px del recuadro que se mira, en el centro de la vista
const NOTORIO = 12 // distancia entre colores (0–255) que se distingue a simple vista
const distancia = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]))

/** El medio del primer recinto de suelo propio de un hito en la época en que nace, en px del escaneo. */
function recintoDe(id) {
  const { poligono, desde } = suelosDelShader(HITOS_LIVIANOS).find((s) => s.h.id === id)
  const medio = (eje) => poligono.reduce((suma, p) => suma + p[eje], 0) / poligono.length
  return { px: [medio(0), medio(1)], epoca: desde }
}
const enElAncla = (id, epoca) => {
  const { x, y } = HITOS_LIVIANOS.find((h) => h.id === id)
  return { px: [x, y], epoca }
}
const LUGARES = {
  'la Plaza Mayor en 1772': enElAncla('plaza-bolivar', 1),
  'el convento de las Concepciones en 1772': enElAncla('capitolio', 1),
  'el Cementerio General del Sur en 1889': recintoDe('cementerio-sur'),
}

/**
 * El color medio visto desde arriba en un lugar, con el suelo general y sin él: si no cambia, ahí el suelo está
 * recortado. Fija los uniforms: no depende de la ola, ni de que esta copia sirva relieve.bin.
 */
function conYSinSuelo(page, { px, epoca }) {
  return page.evaluate(({ px, epoca, LADO }) => {
    const { ciudad, cam, camera, renderer, scene, meta: { plano } } = window.lab
    const { U } = ciudad
    U.uOla.value = 1e5
    U.uColor.value = 1
    U.uEpocaDe.value = U.uEpocaA.value = epoca
    U.uOlaEpoca.value = 9000
    for (const medida of U.uTerrazaMedida.value) if (medida.x > 0) medida.w = 1
    const [x, z] = px.map((v, i) => (v - plano.plaza[i]) * plano.metro)
    cam.jump({ x, z, dist: 60, yaw: 0, pitch: 1.5 })
    cam.update(0)
    const gl = renderer.getContext()
    const leer = () => {
      renderer.render(scene, camera)
      const puntos = new Uint8Array(LADO * LADO * 4)
      gl.readPixels(Math.round((gl.drawingBufferWidth - LADO) / 2), Math.round((gl.drawingBufferHeight - LADO) / 2), LADO, LADO, gl.RGBA, gl.UNSIGNED_BYTE, puntos)
      return [0, 1, 2].map((c) => puntos.reduce((suma, v, i) => (i % 4 === c ? suma + v : suma), 0) / (LADO * LADO))
    }
    const conSuelo = leer()
    ciudad.suelo.visible = false
    const sinSuelo = leer()
    ciudad.suelo.visible = true
    return { conSuelo, sinSuelo }
  }, { px, epoca, LADO })
}

test('mientras los hitos no llegan, el suelo cubre sus plataformas; al llegar, les deja el lugar', async ({ page }) => {
  test.setTimeout(process.env.CI ? 300_000 : 240_000)
  // Arrange: el código del worker de los hitos, retenido
  let soltar
  const retenido = new Promise((ok) => { soltar = ok })
  await page.route(/hitos-trabajador/, async (ruta) => { await retenido; await ruta.continue() })
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ciudad)
  expect(await page.evaluate(() => window.lab.hitos)).toBeNull()

  // Act y Assert: sin los hitos, en cada lugar se ve el suelo
  for (const [nombre, lugar] of Object.entries(LUGARES)) {
    const { conSuelo, sinSuelo } = await conYSinSuelo(page, lugar)
    expect(distancia(conSuelo, sinSuelo), `un hueco en ${nombre}`).toBeGreaterThan(NOTORIO)
  }

  // Act y Assert: con los hitos en la escena, el suelo general vuelve a recortarse bajo su plataforma
  soltar()
  await page.waitForFunction(() => window.lab.ready === true)
  for (const [nombre, lugar] of Object.entries(LUGARES)) {
    const { conSuelo, sinSuelo } = await conYSinSuelo(page, lugar)
    expect(distancia(conSuelo, sinSuelo), `el suelo asoma en ${nombre}`).toBeLessThan(1)
  }
})
