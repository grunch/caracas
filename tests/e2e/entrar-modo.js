// Entrar a un modo de recorrido («Caminar», «Manejar») en los E2E.
import { expect } from '@playwright/test'

/**
 * Toca el botón del modo hasta que entra: las casas llegan después de `lab.ready` y sin ellas el botón lo rechaza.
 * La entrada es asíncrona (el modo baja con un import()) y un toque de más la cancela o saca del modo
 * (src/modo-diferido.js). Por eso espera el resultado de cada toque antes de dar otro: o el modo entró, o el
 * botón explica en su `title` por qué no.
 *
 * El límite cuenta con un runner lento: con dos núcleos y el render por software, abrir «Recorrer», tocar el botón
 * y leer el resultado llevan unos 40 s mientras se levanta la ciudad, y en 60 s no cabía un segundo intento.
 */
export async function entrarAlModo(page, { boton: id, modo }, { timeout = 120000 } = {}) {
  const boton = page.locator(`#${id}`)
  await expect.poll(async () => {
    const yaEntro = await page.evaluate(([i, m]) => {
      document.getElementById(i).title = ''
      return window.lab[m].activo
    }, [id, modo])
    if (yaEntro) return true
    // los modos están bajo «Recorrer»: se abre si hace falta
    if (!(await boton.isVisible())) await page.locator('#recorrer').click()
    await boton.click()
    const resultado = await page.waitForFunction(([i, m]) => {
      if (window.lab[m].activo) return 'entró'
      return document.getElementById(i).title
    }, [id, modo], { polling: 100, timeout })
    return (await resultado.jsonValue()) === 'entró'
  }, { timeout }).toBe(true)
}
