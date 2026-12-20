import { test, expect } from '@playwright/test'

test('el aviso de recuperación queda accesible al perder WebGL en el laboratorio', async ({ page }) => {
  await page.goto('/?laboratorio=1&minimo&capture&sinsw')
  await page.waitForFunction(() => window.lab?.laboratorio)
  await page.evaluate(() => {
    const canvas = window.lab.renderer.domElement
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
  })
  const recargar = page.getByRole('button', { name: 'Recargar', exact: true })
  await expect(recargar).toBeVisible({ timeout: 10000 })
  await recargar.focus()
  await expect(recargar).toBeFocused()
  await expect(page.locator('#laboratorio')).toHaveCount(0)
})
