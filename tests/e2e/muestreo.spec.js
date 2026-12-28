import { expect, test } from '@playwright/test'

test('la tinta recupera identificadores sin mezclar al salir del color multimuestreado', async ({ page }) => {
  await page.setViewportSize({width: 460, height: 340})
  await page.goto('/?sinintro&msaa=4&sombras=0')
  await page.waitForFunction(() => window.lab?.ready)
  const estado = await page.evaluate(async () => {
    const { ciudad, acabado, renderer } = lab
    const gl = renderer.getContext()
    const cuenta = async color => {
      lab.alternarColor(!!color)
      ciudad.U.uColor.value = color
      lab.pedirCuadro(3)
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      return [acabado.estado.muestras, acabado.destino.samples, gl.getError()]
    }
    return [await cuenta(1), await cuenta(0), await cuenta(1)]
  })
  const n = estado[0][0]
  expect([0,2,4]).toContain(n)
  expect(estado).toEqual([[n,n,0],[0,0,0],[n,n,0]])
})
