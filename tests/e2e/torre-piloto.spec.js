import { test, expect } from '@playwright/test'

const abrir = async (page, extra) => {
  await page.goto('/?sinintro&sinsw&' + extra)
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas)
}
const instantanea = page => page.evaluate(() => {
  const { camera, ciudad: { U } } = window.lab
  // lookAt puede redondear distinto en la última cifra del cuaternión.
  const pose = [...camera.position.toArray(), ...camera.quaternion.toArray()].map(n => +n.toFixed(7))
  return [pose, camera.fov, U.uEpocaA.value, U.uColor.value]
})

const vigilarErrores = page => {
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  page.on('console', e => { if (e.type() === 'error' && /Shader Error|VALIDATE_STATUS/.test(e.text())) errores.push(e.text()) })
  return errores
}

// SwiftShader dibuja cada cuadro en CPU. La compilación y el cambio de
// época se comprueban por separado, con el mismo plazo que el resto del visor.
// El lienzo es de 400 × 300. El panel mantiene sus dimensiones en píxeles CSS.
test.use({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 0.5 })

test('La Torre cambia capas y conserva el encuadre y la época', async ({ page }) => {
  const errores = vigilarErrores(page)
  await abrir(page, 'torre=1&pesado&detallecasas=1')
  await page.evaluate(() => {
    const { ciudad: { U }, pedirCuadro } = window.lab
    U.uOla.value = 1e5
    U.uColor.value = 1
    pedirCuadro(4)
  })
  await page.waitForFunction(() => window.lab.torre.activas?.volumen === false)
  const antes = await instantanea(page)
  const panel = page.locator('#torre')
  await panel.getByRole('button', { name: 'Piloto' }).press('Enter')
  await page.waitForFunction(() => window.lab.torre.activas.volumen)
  // En producción y en Vite el GLSL se compacta. Con las dos capas en uso,
  // el uniforme tiene que sobrevivir en el programa de ciudad y en el de piezas.
  const programas = await page.evaluate(() => {
    const { renderer } = window.lab
    const gl = renderer.getContext()
    const activos = renderer.info.programs.filter(({ program }) => {
      const u = gl.getUniformLocation(program, 'uAcabadoTorre')
      return u && gl.getUniform(program, u) === 1
    })
    return {
      ciudad: activos.some(({ program }) => !!gl.getUniformLocation(program, 'uBordesTorre[0]')),
      piezas: activos.some(({ program }) => gl.getAttribLocation(program, 'aVano') >= 0),
    }
  })
  expect(programas).toEqual({ ciudad: true, piezas: true })
  expect(await page.evaluate(() => {
    const { torre, detalleColonial } = window.lab
    return [torre.sustituida, detalleColonial.cuenta.unidades.find(u => u.id === torre.sustituida)?.nivel]
  })).toEqual(['U1772-0095', 0])
  await panel.locator('summary').press('Enter')
  await panel.getByLabel('Materiales').press('Space')
  await page.waitForFunction(() => !window.lab.torre.activas.materiales)
  expect(await instantanea(page)).toEqual(antes)
  await panel.getByRole('button', { name: 'Clásico' }).press('Enter')
  await page.waitForFunction(() => !window.lab.torre.activas.volumen)
  expect(await instantanea(page)).toEqual(antes)
  expect(errores).toEqual([])
})

test('La Torre conserva las capas al pasar a 1936 y se apaga en tinta', async ({ page }) => {
  const errores = vigilarErrores(page)
  await abrir(page, 'torre=1&liviano&graficos=experimental')
  const panel = page.locator('#torre')
  await page.waitForFunction(() => window.lab.torre.activas?.volumen)
  await panel.locator('summary').press('Enter')
  await panel.getByLabel('Materiales').press('Space')
  await page.waitForFunction(() => !window.lab.torre.activas.materiales)
  await panel.getByRole('button', { name: 'Clásico' }).press('Enter')
  await page.waitForFunction(() => !window.lab.torre.activas.volumen)
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(5))
  await panel.getByRole('button', { name: 'Piloto' }).press('Enter')
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 5 && window.lab.torre.activas.volumen)
  expect(await panel.getByLabel('Materiales').isChecked()).toBe(false)
  await page.locator('#color').press('Enter')
  await page.waitForFunction(() => Object.values(window.lab.torre.activas).every(v => !v))
  expect(errores).toEqual([])
})

test.describe('La Torre táctil', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('permite aislar las capas en una pantalla pequeña', async ({ page }) => {
    await abrir(page, 'torre=1&liviano')
    const panel = page.locator('#torre')
    // La barra inferior se reparte en dos o tres filas según el ancho.
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 })
      await page.waitForFunction(ancho => {
        const barra = document.querySelector('#botones').getBoundingClientRect()
        const caja = document.querySelector('#torre').getBoundingClientRect()
        return innerWidth === ancho && caja.height > 0 && caja.bottom <= barra.top
      }, width)
    }
    await panel.locator('summary').tap()
    for (const nombre of ['Volumen', 'Suelo', 'Entorno']) await panel.getByLabel(nombre).tap()
    expect(await page.evaluate(() => window.lab.torre.estado)).toEqual({
      modo: 'experimental', materiales: true, volumen: false, suelo: false, ambiente: false,
    })
    await expect(panel).toBeInViewport({ ratio: 1 })
    await page.locator('#recorrer').tap()
    await page.locator('#caminar').tap()
    await page.waitForFunction(() => window.lab.aPie.activo)
    await expect(panel.locator('[data-balcones]')).toBeHidden()
    await expect(panel.getByLabel('Materiales')).toBeVisible()
    await panel.locator('summary').press('Space')
    await expect(panel.getByLabel('Materiales')).toBeHidden()
    await panel.locator('summary').press('Space')
    await page.evaluate(() => window.lab.aPie.salir())
    await expect(panel.locator('[data-balcones]')).toBeVisible()
  })
})

test('al entrar se activan las mejoras sin abrir el comparador', async ({ page }) => {
  const errores = vigilarErrores(page)
  await abrir(page, 'liviano')
  await expect(page.locator('#torre')).toHaveCount(0)
  expect(await page.evaluate(() => window.lab.torre.estado)).toEqual({
    modo: 'experimental', materiales: true, volumen: true, suelo: true, ambiente: true,
  })
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.alternarColor(true)
  })
  await page.waitForFunction(() => window.lab.torre.activas?.volumen)
  expect(await page.evaluate(() => Object.values(window.lab.torre.activas))).toEqual([true, true, true, true])
  await page.evaluate(() => window.lab.alternarColor(false))
  await page.waitForFunction(() => Object.values(window.lab.torre.activas).every(v => !v))
  expect(errores).toEqual([])
})

for (const query of ['graficos=clasico', 'minimo', 'torre=1&minimo']) {
  test('sin descarga del piloto en ' + query, async ({ page }) => {
    const descargas = []
    page.on('request', r => { if (/\/torre-piloto[^/]*\.js/.test(r.url())) descargas.push(r.url()) })
    await abrir(page, query)
    expect(descargas).toEqual([])
    await expect(page.locator('#torre')).toHaveCount(0)
  })
}

test('si falla el módulo de La Torre se puede seguir usando la ciudad', async ({ page }) => {
  let bloqueado = false
  await page.route('**/torre-piloto*.js*', r => {
    bloqueado = true
    return r.abort()
  })
  await abrir(page, 'torre=1&graficos=experimental')
  expect(bloqueado).toBe(true)
  expect(await page.evaluate(() => window.lab.torre)).toBeNull()
  await expect(page.locator('#torre')).toHaveCount(0)
})
