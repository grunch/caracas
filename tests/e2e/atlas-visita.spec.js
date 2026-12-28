import { expect, test } from '@playwright/test'

test('el atlas se comparte entre hitos y árboles y no persiste en la vista general', async ({page}) => {
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  page.on('console', m => {
    if (/shader error|VALIDATE_STATUS false|INVALID_OPERATION/i.test(m.text())) errores.push(m.text())
  })
  await page.setViewportSize({ width: 440, height: 320 })
  await page.goto('/?luz=clasica&sinintro&sombras=0&liviano')
  await page.waitForFunction(() => window.lab?.ready && lab.hitos)
  await page.evaluate(() => {
    lab.levantar(true)
    lab.alternarColor(true)
    lab.ciudad.U.uColor.value = 1
    lab.cam.jump({ x:27, z:-28, dist:93, yaw:-.72, pitch:.63 })
  })
  await page.waitForFunction(() => lab.estadoAtlas()?.texturas === 1)
  expect(await page.evaluate(() => lab.estadoAtlas())).toEqual({
    referencias: 1, texturas: 1, pendientes: 0, bytesGPU: 393216,
  })
  await page.evaluate(() => lab.cam.jump({ dist:310 }))
  await page.waitForFunction(() => lab.estadoAtlas().referencias === 0)
  expect(await page.evaluate(() => lab.renderer.getContext().getError())).toBe(0)
  expect(errores).toEqual([])
})
