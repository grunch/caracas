import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

test.use({ viewport: { width: 390, height: 680 }, deviceScaleFactor: 1 })

test('el botón Gráficos es accesible y la elección persiste sin perder la época ni la cámara', async ({ page }) => {
  test.setTimeout(300000)
  await page.goto('/?sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready)
  const boton = page.getByRole('button', { name: 'Calidad gráfica' })
  await expect(boton).toBeVisible({ timeout: 90000 })
  const estado = () => page.evaluate(() => {
    const { cam, ciudad, aPie, enCoche } = window.lab
    return [cam.goal.x, cam.goal.z, cam.goal.yaw, ciudad.U.uEpocaA.value, aPie.activo, enCoche.activo]
  })
  const inicial = await estado()
  await boton.focus()
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog', { name: 'Calidad gráfica' })
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('radio', { name: 'Automático', exact: true })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(panel.getByRole('radio', { name: 'Bajo', exact: true })).toBeChecked()
  await panel.getByRole('radio', { name: 'Alto', exact: true }).check()
  // En 390 px el equipo admite como máximo Medio. El renderizador por
  // software y el perfil mínimo conservan Bajo incluso al elegir Alto.
  const decision = await page.evaluate(() => window.lab.nivelDetalle)
  expect(decision.preferencia).toBe('alto')
  expect(['bajo', 'medio']).toContain(decision.techo)
  expect(decision.efectivo).toBe(decision.techo)
  const activo = decision.efectivo === 'medio' ? 'Medio' : 'Bajo'
  expect(decision.motivo).toBeTruthy()
  await expect(panel.getByRole('status')).toContainText('Nivel activo · ' + activo + '. ' + decision.motivo)
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(boton).toBeFocused()
  expect(await estado()).toEqual(inicial)
  await page.reload()
  await boton.click({ timeout: 90000 })
  await expect(panel.getByRole('radio', { name: 'Alto', exact: true })).toBeChecked()
  await panel.getByRole('radio', { name: 'Automático', exact: true }).check()
  await panel.getByRole('button', { name: 'Listo' }).click()
  await expect(boton).toBeFocused()
})

test('cambiar el detalle conserva la cámara de la caminata y la del vehículo', async ({ page }) => {
  test.setTimeout(300000)
  await page.setViewportSize({ width: 900, height: 560 })
  await page.goto('/?sinintro&sinsw&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.relieve)
  await page.evaluate(() => {
    // Sin contorno ni grano se dibuja directamente en pantalla. Reducir
    // solo el búfer WebGL, sin cambiar la cámara ni los 900 × 560 de la UI.
    window.lab.renderer.setPixelRatio(.35)
    // Entrar con la hoja desplegada para que el relieve no eleve los ojos durante la prueba.
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.ciudad.U.uOlaEpoca.value = 9000
    window.lab.cam.jump({ x: -13, z: 0, dist: 200, yaw: 0, pitch: 0.9 })
  })
  const boton = page.getByRole('button', { name: 'Calidad gráfica' })
  const panel = page.getByRole('dialog', { name: 'Calidad gráfica' })
  // Tanto al caminar como al manejar se escribe sobre la cámara y se pausa la órbita.
  const vista = () => page.evaluate(() => {
    const { camera, ciudad, aPie, enCoche } = window.lab
    return {
      posicion: camera.position.toArray(), orientacion: camera.quaternion.toArray(),
      epoca: ciudad.U.uEpocaA.value, aPie: aPie.activo, enCoche: enCoche.activo,
    }
  })
  for (const [id, modo, opcion] of [['caminar', 'aPie', 'Bajo'], ['manejar', 'enCoche', 'Medio']]) {
    await entrarAlModo(page, { boton: id, modo })
    const antes = await vista()
    expect(antes[modo]).toBe(true)
    await boton.click()
    await page.keyboard.press('ArrowDown')
    await expect(panel.getByRole('radio', { name: opcion, exact: true })).toBeChecked()
    await page.keyboard.press('Escape')
    await expect(boton).toBeFocused()
    expect(await vista()).toEqual(antes)
    await page.keyboard.press('Escape')
    await page.waitForFunction(m => !window.lab[m].activo, modo)
  }
})

test('Automático explica el inicio habitual en equipos sin identificación', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgentData', { value: undefined }))
  await page.goto('/?sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready)
  await page.getByRole('button', { name: 'Calidad gráfica' }).click()
  const panel = page.getByRole('dialog', { name: 'Calidad gráfica' })
  await panel.getByRole('radio', { name: 'Alto', exact: true }).check()
  const automatico = panel.getByRole('radio', { name: 'Automático', exact: true })
  await automatico.check()
  await expect(automatico).toHaveAccessibleDescription('Alto si tu equipo lo soporta. En teléfonos y equipos livianos, Bajo.')
  // con el render por software (el CI) el techo es Bajo; con una GPU de escritorio, Alto
  const decision = await page.evaluate(() => window.lab.nivelDetalle)
  expect(decision.efectivo).toBe(decision.techo === 'alto' ? 'alto' : 'bajo')
  const activo = decision.efectivo === 'alto' ? 'Alto' : 'Bajo'
  await expect(panel.getByRole('status')).toContainText('Nivel activo · ' + activo)
  await panel.getByRole('radio', { name: 'Bajo', exact: true }).check()
  await expect(panel.getByRole('status')).toContainText('Nivel activo · Bajo')
})

test('?detalleZona=0 apaga el detalle por zona sin pedir nada de él', async ({ page }) => {
  const pedidos = []
  page.on('request', (r) => { if (/graficos\/(zona|selector|cambio-zona)|\/(zona|selector|cambio-zona)-/.test(r.url())) pedidos.push(r.url()) })
  await page.goto('/?sinintro&sinsw&detalleZona=0')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas)
  await page.waitForTimeout(1500)
  await expect(page.locator('#calidad-grafica')).toHaveCount(0)
  expect(pedidos).toEqual([])
  expect(await page.evaluate(() => window.lab.ciudad.U.uDetalleZona.value)).toBe(0)
})
