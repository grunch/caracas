import { test, expect } from '@playwright/test'

// La estatua de Bolívar (specs/19-estatua-bolivar.md): la silueta de los hitos de lejos, la media y la detallada al acercarse.
test.use({ viewport: { width: 480, height: 360 } })

test('la estatua cambia de versión con la distancia, y no está antes de 1889', async ({ page }) => {
  test.setTimeout(170000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && /shader|webgl|THREE/i.test(m.text())) errores.push(m.text()) })
  await page.goto('/?capture&sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.lineaDeTiempo && window.lab.estatua && window.lab.hitos, null, { timeout: 150000 })

  const epoca = async (e) => {
    await page.evaluate((v) => window.lab.lineaDeTiempo.elegir(v), e)
    await page.waitForFunction((v) => window.lab.ciudad.U.uEpocaA.value === v && window.lab.ciudad.U.uOlaEpoca.value >= 9000, e, { timeout: 60000 })
  }
  // la cámara a esos metros al sur del monumento, mirándolo
  const mirarDesde = (metros) => page.evaluate(async (d) => {
    const { plazaBolivar: p } = await import('/src/hitos/datos/plaza-bolivar.js')
    const { lab } = window, { x, z } = lab.coords.aMundo(p.x, p.y), y = lab.sueloEn(x, z)
    lab.cam.update = () => false
    lab.camera.position.set(x, y + 4 + d * 0.3, z + d)
    lab.camera.lookAt(x, y + 4, z)
    lab.camera.updateMatrixWorld()
    lab.pedirCuadro(6)
  }, metros)
  const seVe = (nivel, silueta) => page.waitForFunction(([n, u]) => {
    window.lab.pedirCuadro(2)
    return window.lab.estatua.nivel === n && window.lab.ciudad.U.uEstatua.value === u
  }, [nivel, silueta], { timeout: 40000, polling: 300 })

  await page.evaluate(() => { window.lab.levantar(true); window.lab.ciudad.U.uOla.value = 1e5 })
  await epoca(3)
  await mirarDesde(700)
  await seVe(null, 0) // de lejos, la silueta
  await mirarDesde(20)
  await seVe('cerca', 1)
  expect(await page.evaluate(() => window.lab.estatua.grupo.children.filter((m) => m.visible).map((m) => m.name).sort())).toEqual(['estatua Estatua', 'estatua Pedestal'])

  // pinta: quitarla del cuadro cambia píxeles en el centro de la vista
  const cambian = await page.evaluate(() => {
    const { renderer, scene, camera, estatua } = window.lab, gl = renderer.getContext()
    const foto = () => {
      renderer.setRenderTarget(null)
      renderer.render(scene, camera)
      const p = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4)
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, p)
      return p
    }
    const con = foto()
    estatua.grupo.visible = false
    const sin = foto()
    estatua.grupo.visible = true
    let n = 0
    for (let i = 0; i < con.length; i += 4) if (Math.abs(con[i] - sin[i]) + Math.abs(con[i + 1] - sin[i + 1]) + Math.abs(con[i + 2] - sin[i + 2]) > 30) n++
    return n / (con.length / 4)
  })
  expect(cambian).toBeGreaterThan(0.02)

  // de 1889 a 1911 sigue; al acostar la ciudad se acuesta con ella (aquí la capa se esconde)
  await epoca(4)
  await seVe('cerca', 1)
  await page.evaluate(() => window.lab.levantar(false))
  await seVe(null, 0)
  await page.evaluate(() => { window.lab.levantar(true); window.lab.ciudad.U.uOla.value = 1e5 })
  await seVe('cerca', 1)

  await epoca(2) // en 1843 la plaza es el mercado
  await seVe(null, 0)
  expect(errores).toEqual([])
})
