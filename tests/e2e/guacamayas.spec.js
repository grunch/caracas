import { test, expect } from '@playwright/test'

// Las guacamayas (specs/18-guacamayas.md). En el CI el sitio dibuja por software y ahí no vuelan (src/guacamayas/capa.js): se
// ven posadas. El vuelo lo prueban tests/unit/guacamayas y, aquí, unas aves puestas a mano (`fijar`).
test.use({ viewport: { width: 480, height: 360 } })

test('se posan en tejados, aleros y árboles, quietas, y cada especie se ve con sus colores', async ({ page }) => {
  test.setTimeout(170000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && /shader|webgl|THREE/i.test(m.text())) errores.push(m.text()) })
  await page.goto('/?quieto&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.guacamayas && window.lab.arboles, null, { timeout: 150000 })
  await page.evaluate(() => {
    const { lab } = window
    lab.levantar(true)
    lab.ciudad.U.uOla.value = 1e5
    lab.alternarColor(true)
    lab.cam.jump({ x: 0, z: 0, dist: 260, yaw: -0.35, pitch: 1 })
    lab.pedirCuadro(4)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1 && window.lab.guacamayas.estado().aves.length > 3, null, { timeout: 60000 })

  const { perchas, bandadas, aves, alturas } = await page.evaluate(() => {
    const e = window.lab.guacamayas.estado()
    return { ...e, alturas: e.aves.map(({ p: [x, y, z] }) => y - window.lab.sueloEn(x, z)) }
  })
  for (const clase of ['cumbrera', 'frente', 'copa']) expect(perchas[clase], clase).toBeGreaterThan(0)
  expect(bandadas).toBe(0)
  expect(aves.every((a) => a.malla === 'posada')).toBe(true)
  // sobre un techo o una copa: ni en el suelo ni flotando
  for (const h of alturas) { expect(h).toBeGreaterThan(1.5); expect(h).toBeLessThan(25) }

  // quietas: no piden cuadros ni se corren
  await page.waitForTimeout(1200)
  const antes = await page.evaluate(() => window.lab.guacamayas.estado())
  await page.waitForTimeout(1200)
  const despues = await page.evaluate(() => window.lab.guacamayas.estado())
  expect(despues.cuadrosPedidos).toBe(antes.cuadrosPedidos)
  expect(despues.aves.map((a) => a.p)).toEqual(antes.aves.map((a) => a.p))

  // cada especie, frente a la cámara: cuántos píxeles pinta y de qué color
  const colores = await page.evaluate(() => {
    const { lab } = window, { camera, guacamayas, renderer, scene } = lab, gl = renderer.getContext()
    camera.updateMatrixWorld()
    const e = camera.matrixWorld.elements, o = camera.position.toArray()
    const delante = [0, 1, 2].map((k) => o[k] - 7 * e[8 + k]), yaw = Math.atan2(-e[8], -e[10])
    const foto = (puestas) => {
      guacamayas.fijar(puestas)
      guacamayas.actualizar({ camara: camera })
      renderer.render(scene, camera)
      const p = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4)
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, p)
      return p
    }
    const vacio = foto([])
    const salida = [0, 1, 2, 3].map((especie) => {
      const p = foto([{ malla: 'vuelo', especie, p: delante, rumbo: yaw - 1.2, alabeo: -0.5, fase: 0.05 }])
      const n = { pinta: 0, azul: 0, amarillo: 0, rojo: 0, verde: 0 }
      for (let i = 0; i < p.length; i += 4) {
        if (p[i] === vacio[i] && p[i + 1] === vacio[i + 1] && p[i + 2] === vacio[i + 2]) continue
        const [r, g, b] = [p[i], p[i + 1], p[i + 2]]
        n.pinta++
        if (b > r * 1.5 && b > g * 1.1) n.azul++
        if (r > b * 2 && g > b * 1.6 && g > r * 0.6) n.amarillo++
        if (r > g * 1.9 && r > b * 1.9) n.rojo++
        if (g > r * 1.15 && g > b * 1.15) n.verde++
      }
      return n
    })
    guacamayas.fijar(null)
    return salida
  })
  const [azulYAmarilla, rojaYVerde, bandera, maracana] = colores
  for (const c of colores) expect(c.pinta).toBeGreaterThan(200)
  expect(azulYAmarilla.azul).toBeGreaterThan(60)
  expect(azulYAmarilla.amarillo).toBeGreaterThan(60)
  expect(rojaYVerde.rojo).toBeGreaterThan(azulYAmarilla.rojo + 60)
  expect(bandera.rojo).toBeGreaterThan(azulYAmarilla.rojo + 60)
  expect(maracana.verde).toBeGreaterThan(20)
  expect(maracana.pinta).toBeLessThan(azulYAmarilla.pinta * 0.6) // mide la mitad
  expect(errores).toEqual([])
})

test('en calidad mínima no se piden ni la capa ni sus archivos', async ({ page }) => {
  test.setTimeout(170000)
  const pedidos = []
  page.on('request', (r) => { if (/guacamaya/.test(r.url())) pedidos.push(r.url()) })
  await page.goto('/?quieto&minimo&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas, null, { timeout: 150000 })
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => window.lab.guacamayas ?? null)).toBeNull()
  // el módulo con que el worker busca las perchas viaja con las casas; la capa, el ave y sus texturas, no
  expect(pedidos.filter((u) => !/perchas-casas/.test(u))).toEqual([])
})
