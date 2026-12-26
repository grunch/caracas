import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 640, height: 400 } })

test('Las Gradillas queda transitable junto a la Plaza Mayor de 1772', async ({ page }) => {
  test.setTimeout(180000)
  await page.goto('/?sinintro&sinsw&liviano&capture&sombras=0')
  await page.waitForFunction(() => window.lab?.ready && lab.casasListas && lab.lineaDeTiempo)
  await page.evaluate(() => {
    lab.levantar(true)
    lab.ciudad.U.uOla.value = 1e5
    lab.lineaDeTiempo.elegir(1)
  })
  await page.waitForFunction(() => lab.ciudad.U.uEpocaA.value === 1)
  // El botón coloca al caminante en el punto elegido, salvo que algo le cierre el paso.
  const punto = { x: 43, z: 72 }
  await page.evaluate((p) => {
    lab.cam.jump({ ...p, dist: 50, yaw: 0, pitch: 1 })
    document.getElementById('caminar').click()
  }, punto)
  await page.waitForFunction(() => lab.aPie.activo)
  expect(await page.evaluate(() => lab.aPie.estado)).toMatchObject(punto)
})
