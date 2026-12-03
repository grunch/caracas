import { expect, test } from '@playwright/test'
import { PARAMETROS, añosACapturar, leerBotonera, leerSitio, añoPuesto, ponerEpoca } from './capturas-epocas-lib.mjs'

// #493: el guion de capturas por época (tests/e2e/capturas-epocas.mjs) rotulaba cada captura con el año de un botón
// y ponía la época de otro. Aquí, en el sitio de verdad y con los mismos pasos que usa el guion, cada año que se
// rotularía tiene que ser el año que el sitio dice tener puesto (el botón encendido, la línea de tiempo y el shader).
test('cada época que el guion de capturas pone es la del año con que rotula la captura', async ({ page }) => {
  test.setTimeout(process.env.CI ? 360_000 : 240_000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto(`/${PARAMETROS}&sinsw`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)

  const epocas = await leerBotonera(page)
  const años = añosACapturar(epocas)
  expect(años).toContain(1946)
  expect(años).not.toContain(1578)

  // de atrás hacia adelante y de vuelta: el orden de los botones no puede decidir la época
  const recorrido = [...años.slice(1), ...años.slice(0, -1).reverse()]
  const puestos = []
  for (const año of recorrido) {
    await ponerEpoca(page, año, epocas)
    puestos.push(añoPuesto(await leerSitio(page)))
  }
  expect(puestos).toEqual(recorrido)
  expect(errores).toEqual([])
})
