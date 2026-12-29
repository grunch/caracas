import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

// El cielo (src/cielo.js): papel en tinta y celeste en color, al caminar, manejar o volar y también en el mapa; al
// alejarse hasta ver la hoja entera se funde con la mesa (src/mesa.js).
test.use({ viewport: { width: 900, height: 560 } })

/**
 * El color promedio del centro del cuadro con la cámara mirando hacia arriba, al norte (en coche o en avión
 * la cámara mira abajo y el Ávila llena la parte de arriba): se dibuja un cuadro así y la cámara vuelve.
 */
const arriba = (page) => page.evaluate(() => {
  const { renderer, acabado, camera } = window.lab
  const gl = renderer.getContext()
  const antes = camera.quaternion.clone()
  const p = camera.position
  camera.lookAt(p.x, p.y + 1000, p.z - 600)
  camera.updateMatrixWorld()
  acabado.dibujar()
  const lado = 40
  const px = new Uint8Array(lado * lado * 4)
  gl.readPixels((gl.drawingBufferWidth - lado) >> 1, (gl.drawingBufferHeight - lado) >> 1, lado, lado, gl.RGBA, gl.UNSIGNED_BYTE, px)
  camera.quaternion.copy(antes)
  camera.updateMatrixWorld()
  const s = [0, 0, 0]
  for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) s[k] += px[i + k]
  return s.map((v) => v / (px.length / 4))
})

/** Cuánto cielo se dibuja: 0 (la mesa sola) … 1. */
const cuanto = (page) => page.evaluate(() => {
  const { malla } = window.lab.cielo
  return malla.visible ? malla.material.uniforms.uCuanto.value : 0
})

/**
 * El color del borde izquierdo del lienzo en el mapa, con la cámara en `vista`: en la esquina de arriba o, con
 * `abajo`, a esa fracción del alto desde el borde de abajo.
 */
async function esquina(page, vista, { abajo = null } = {}) {
  await page.evaluate((v) => window.lab.cam.jump(v), vista)
  await page.evaluate(() => new Promise((ok) => { window.lab.pedirCuadro(4); requestAnimationFrame(() => requestAnimationFrame(ok)) }))
  return page.evaluate((abajo) => {
    const { renderer, acabado } = window.lab
    const gl = renderer.getContext()
    acabado.dibujar()
    const px = new Uint8Array(4)
    const y = abajo === null ? gl.drawingBufferHeight - 5 : Math.round(abajo * gl.drawingBufferHeight)
    gl.readPixels(4, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    return [...px].slice(0, 3)
  }, abajo)
}

// Una prueba por tono y con el lienzo chico: por software, las dos juntas agotaban el tiempo con la máquina cargada
test.describe('en el mapa', () => {
  test.use({ viewport: { width: 480, height: 300 } })
  const MESA = [73, 68, 62] // COLOR_MESA (src/mesa.js)
  const distanciaALaMesa = (c) => Math.max(...c.map((v, i) => Math.abs(v - MESA[i])))
  const CERCA = { x: 0, z: 60, dist: 800, yaw: 2.75, pitch: 0.18 }

  for (const [tono, enColor] of [['papel en tinta', false], ['celeste en color', true]]) {
    test(`de cerca el cielo es ${tono} y al alejarse se funde con la mesa`, async ({ page }) => {
      await page.goto('/?quieto&sinintro&sinmarcas&sombras=0&contorno=0&grano=0')
      await page.waitForFunction(() => window.lab?.ready === true)
      const { lado, borde } = await page.evaluate((enColor) => {
        const { alternarColor, ciudad, coords: { hoja } } = window.lab
        alternarColor(enColor)
        ciudad.U.uColor.value = enColor ? 1 : 0 // sin esperar la transición
        return { lado: Math.max(hoja.ancho, hoja.alto), borde: { x: hoja.x0, z: hoja.z0 + hoja.alto / 2 } }
      }, enColor)
      const lejos = (veces) => ({ ...CERCA, dist: veces * lado })

      const [r, , b] = await esquina(page, CERCA)
      expect(await cuanto(page)).toBe(1)
      if (enColor) expect(b - r).toBeGreaterThan(40)
      else {
        expect(r).toBeGreaterThan(190)
        expect(r).toBeGreaterThan(b)
      }
      // en el borde de la hoja, mirando hacia abajo: la mesa, no el terreno flotando en el cielo
      expect(distanciaALaMesa(await esquina(page, { ...borde, dist: 800, yaw: 0, pitch: 1.4 }))).toBeLessThanOrEqual(3)
      expect(await cuanto(page)).toBe(1)
      // con la cámara baja y fuera de la hoja, lo mismo justo debajo del borde (abajo a la izquierda del lienzo)
      const bajoElBorde = await esquina(page, { ...borde, dist: 800, yaw: -Math.PI / 2, pitch: 0.18 }, { abajo: 0.33 })
      expect(distanciaALaMesa(bajoElBorde)).toBeLessThanOrEqual(3)
      // a mitad del fundido: ni la mesa ni el cielo entero
      const [, , azulMedio] = await esquina(page, lejos(1.05))
      expect(await cuanto(page)).toBeCloseTo(0.5, 2)
      expect(azulMedio).toBeGreaterThan(MESA[2] + 30)
      expect(azulMedio).toBeLessThan(b - 20)
      // la hoja entera, apoyada en la mesa
      expect(distanciaALaMesa(await esquina(page, lejos(1.9)))).toBeLessThanOrEqual(3)
      expect(await cuanto(page)).toBe(0)
    })
  }
})

for (const [boton, modo] of [['caminar', 'aPie'], ['manejar', 'enCoche'], ['volar', 'enAvion']]) {
  test(`al ${boton} el cielo es papel en tinta, celeste en color, y al volver al mapa lo decide la distancia`, async ({ page }) => {
    const errores = []
    page.on('pageerror', (e) => errores.push(e.message))
    await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
    await page.waitForFunction(() => window.lab?.ready === true)
    await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000 })

    await entrarAlModo(page, { boton, modo }) // `lab.ready` no espera a las casas: el primer toque puede rechazarse
    await expect(page.locator('body')).toHaveClass(new RegExp(`modo-${boton}`))
    // lo decide el cuadro siguiente, justo antes de dibujarse: por software tarda, y se viene de la mesa sola
    await expect.poll(() => cuanto(page), { timeout: 30000 }).toBe(1)
    // en tinta (el de entrada) el cielo es del papel: tibio y claro, sin azul
    await expect.poll(async () => { const [r, g, b] = await arriba(page); return r - b > 5 && g > 190 }, { timeout: 30000 }).toBe(true)
    // en color, celeste (con la misma transición que la ciudad)
    await page.evaluate(() => window.lab.alternarColor(true))
    await expect.poll(() => page.evaluate(() => window.lab.ciudad.U.uColor.value), { timeout: 30000 }).toBe(1)
    await expect.poll(async () => { const [r, , b] = await arriba(page); return b - r }, { timeout: 30000 }).toBeGreaterThan(20)

    await page.keyboard.press('Escape')
    await expect(page.locator('body')).not.toHaveClass(new RegExp(`modo-${boton}`))
    // el mapa vuelve a mandar: con la hoja entera a la vista queda la mesa (el cielo de cerca, en las de arriba)
    await page.evaluate(() => {
      const { cam, coords: { hoja }, pedirCuadro } = window.lab
      cam.jump({ x: 0, z: 0, dist: 2 * Math.max(hoja.ancho, hoja.alto) })
      pedirCuadro(2)
    })
    await expect.poll(() => cuanto(page), { timeout: 30000 }).toBe(0)
    expect(errores).toEqual([])
  })
}

// Un modo por prueba: los tres en una agotaban los 180 s en un servidor lento de GitHub (docs/visor-672.md)
for (const [boton, modo] of [['caminar', 'aPie'], ['manejar', 'enCoche'], ['volar', 'enAvion']]) {
  test(`al ${boton} la bruma sigue la cámara del recorrido y recupera el zoom al volver al mapa`, async ({ page }) => {
    await page.goto('/?sinintro&sombras=0&grano=0')
    await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas)
    await page.evaluate(() => {
      lab.cam.jump({ x: 0, z: 0, dist: 5900 })
      lab.ciudad.U.uOlaEpoca.value = 9000
      lab.alternarColor(true)
    })
    const distancias = () => page.evaluate(() => {
      lab.acabado.dibujar()
      return {
        bruma: lab.acabado.lienzo.material.uniforms.uAjustes.value.w,
        mapa: lab.cam.now.dist,
        altura: lab.enAvion.activo ? lab.enAvion.altura : 0,
      }
    })
    await entrarAlModo(page, { boton, modo })
    const { bruma, mapa, altura } = await distancias()
    expect(bruma, modo).toBe(altura)
    expect(bruma).toBeLessThan(mapa)
    await page.keyboard.press('Escape')
    await expect(page.locator('body')).not.toHaveClass(new RegExp('modo-' + boton))
    const vuelta = await distancias()
    expect(vuelta.bruma).toBe(vuelta.mapa)
  })
}
