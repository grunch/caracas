import { test, expect } from '@playwright/test'

// El contexto WebGL perdido (src/contexto-perdido.js, #614 fase 4.1): cada pérdida recarga con un nivel de
// calidad menos, y en el mínimo avisa en vez de recargar sin fin. La pérdida se provoca con WEBGL_lose_context.

const nivel = (page) => page.evaluate(() => (window.lab.minimo ? 'mínimo' : window.lab.liviano ? 'liviano' : 'completo'))

/** Pierde el contexto y lo devuelve, como hace el navegador cuando el equipo recupera memoria. */
async function perderYRecuperar(page) {
  await page.evaluate(() => {
    const lienzo = window.lab.renderer.domElement
    const extension = window.lab.renderer.getContext().getExtension('WEBGL_lose_context')
    lienzo.addEventListener('webglcontextlost', () => setTimeout(() => extension.restoreContext(), 50), { once: true })
    extension.loseContext()
  })
}

test('cada contexto perdido recarga con un nivel menos; en el mínimo avisa y no recarga más', async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/?sinintro&pesado')
  await page.waitForFunction(() => window.lab?.ready === true)
  expect(await nivel(page)).toBe('completo')

  for (const esperado of ['liviano', 'mínimo']) {
    await Promise.all([page.waitForEvent('load'), perderYRecuperar(page)])
    await page.waitForFunction(() => window.lab?.ready === true)
    expect(await nivel(page)).toBe(esperado)
  }

  // en el mínimo: el aviso, con su botón, y ninguna recarga
  let recargas = 0
  page.on('load', () => { recargas++ })
  await perderYRecuperar(page)
  const aviso = page.getByRole('alert').filter({ hasText: 'sin memoria' })
  await expect(aviso).toBeVisible()
  await expect(aviso.getByRole('button', { name: 'Recargar' })).toBeVisible()
  await page.waitForTimeout(1500)
  expect(recargas).toBe(0)
})

test('si el contexto no vuelve, el aviso aparece solo y recargar a mano también baja de nivel', async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/?sinintro&pesado')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.evaluate(() => window.lab.renderer.getContext().getExtension('WEBGL_lose_context').loseContext())

  const boton = page.getByRole('alert').filter({ hasText: 'sin memoria' }).getByRole('button', { name: 'Recargar' })
  await expect(boton).toBeVisible({ timeout: 15_000 })
  await Promise.all([page.waitForEvent('load'), boton.click()])
  await page.waitForFunction(() => window.lab?.ready === true)
  expect(await nivel(page)).toBe('liviano')
})

test('una pestaña nueva no hereda las pérdidas de otra', async ({ page, context }) => {
  test.setTimeout(240_000)
  await page.goto('/?sinintro&pesado')
  await page.waitForFunction(() => window.lab?.ready === true)
  await Promise.all([page.waitForEvent('load'), perderYRecuperar(page)])
  await page.waitForFunction(() => window.lab?.ready === true)
  expect(await nivel(page)).toBe('liviano')

  const otra = await context.newPage()
  await otra.goto('/?sinintro&pesado')
  await otra.waitForFunction(() => window.lab?.ready === true)
  expect(await nivel(otra)).toBe('completo')
})

// Simular el aviso sin invalidar el controlador de la máquina de pruebas.
function avisarPerdida() {
  document.querySelector('#view canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
}

for (const duranteCarga of [true, false]) {
  const momento = duranteCarga ? 'durante la carga de las capas' : 'con la ciudad lista'
  test(`perder el contexto ${momento} detiene el dibujo hasta la recarga`, async ({ page }) => {
    if (duranteCarga) {
      await page.route('**/src/graficos/capas.js*', async ruta => {
        await page.evaluate(avisarPerdida)
        await ruta.continue()
      })
    }
    await page.goto('/?sinintro&minimo&sinsw')
    await page.waitForFunction(() => window.lab?.ready)
    if (!duranteCarga) await page.evaluate(avisarPerdida)
    const envios = await page.evaluate(async () => {
      const { renderer, pedirCuadro } = window.lab
      const cuadro = () => new Promise(resolve => requestAnimationFrame(resolve))
      // También hay que parar los envíos de geometría en los cuadros de reposo.
      let llamadas = 0
      renderer.render = () => { llamadas++ }
      pedirCuadro(2)
      for (let i = 0; i < 4; i++) await cuadro()
      return llamadas
    })
    expect(envios).toBe(0)
  })
}
