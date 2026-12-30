import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 390, height: 680 }, deviceScaleFactor: 1 })

test('detalle de prueba accesible y persistente sin perder la época ni la cámara', async ({ page }) => {
  test.setTimeout(300000)
  await page.goto('/?sinintro&sinsw&detalleZona=1')
  await page.waitForFunction(() => window.lab?.ready)
  const boton = page.getByRole('button', { name: 'Calidad gráfica' })
  await expect(boton).toBeVisible({ timeout: 10000 })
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
