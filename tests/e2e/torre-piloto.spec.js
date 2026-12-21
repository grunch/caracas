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

test('La Torre cambia capas y conserva el encuadre y la época', async ({ page }) => {
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  page.on('console', e => { if (e.type() === 'error' && /Shader Error|VALIDATE_STATUS/.test(e.text())) errores.push(e.text()) })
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
  await panel.getByRole('button', { name: 'Clásico' }).click()
  await page.waitForFunction(() => !window.lab.torre.activas.volumen)
  expect(await instantanea(page)).toEqual(antes)
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(5))
  await panel.getByRole('button', { name: 'Piloto' }).click()
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 5 && window.lab.torre.activas.volumen)
  expect(await panel.getByLabel('Materiales').isChecked()).toBe(false)
  await page.evaluate(() => { window.lab.alternarColor(false); window.lab.ciudad.U.uColor.value = 0 })
  await page.waitForFunction(() => Object.values(window.lab.torre.activas).every(v => !v))
  expect(errores).toEqual([])
})

test.describe('La Torre táctil', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('permite aislar las capas en una pantalla pequeña', async ({ page }) => {
    await abrir(page, 'torre=1&liviano')
    const panel = page.locator('#torre')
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
    await page.evaluate(() => window.lab.aPie.salir())
    await expect(panel.locator('[data-balcones]')).toBeVisible()
  })
})

for (const query of ['graficos=experimental', 'torre=1&minimo']) {
  test('sin descarga del piloto en ' + query, async ({ page }) => {
    const descargas = []
    page.on('request', r => { if (r.url().includes('/graficos/torre-')) descargas.push(r.url()) })
    await abrir(page, query)
    expect(descargas).toEqual([])
    await expect(page.locator('#torre')).toHaveCount(0)
  })
}
