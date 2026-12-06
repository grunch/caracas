import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// #594: un navegador que no puede crear un contexto WebGL (GPU en la lista negra, WebGL apagado, una nube sin GPU).
// Antes del arreglo, al tocar «Entrar» la pantalla quedaba para siempre en «Desplegando el plano…», con los
// botones del 3D activos y sin la ciudad ni la línea de tiempo.
test.use({ viewport: { width: 900, height: 640 } })

/** El lienzo no da contexto WebGL: lo mismo que ve three.js en un navegador sin WebGL. */
async function sinWebgl(page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (tipo, ...resto) {
      return /webgl/i.test(String(tipo)) ? null : original.call(this, tipo, ...resto)
    }
  })
}

test('sin WebGL, al entrar hay un aviso accesible con una salida y no queda «Desplegando el plano…»', async ({ page }) => {
  await sinWebgl(page)
  await page.goto('/?intro')
  await page.getByRole('button', { name: 'Entrar' }).click()

  const aviso = page.locator('#loading')
  await expect(aviso).toHaveAttribute('role', 'alert')
  await expect(aviso).toContainText('WebGL')
  await expect(aviso).not.toContainText('Desplegando el plano')
  // la salida: los planos y sus fuentes, navegables sin el 3D
  const enlaces = aviso.getByRole('link')
  expect(await enlaces.count()).toBeGreaterThan(0)
  for (const href of await enlaces.evaluateAll((as) => as.map((a) => a.href))) expect(href).toMatch(/^https?:\/\//)

  // los controles del 3D no quedan activos sin escena; el «Acerca» (fuentes y licencias) sí
  for (const id of ['nombres', 'recorrer', 'color', 'hoy']) await expect(page.locator(`#${id}`)).toBeHidden()
  await expect(page.locator('#epocas')).toBeHidden()
  await expect(page.locator('#buscar')).toBeHidden()
  // el aviso cumple WCAG 2.2 AA (contraste, nombres de los enlaces)
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))))
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  await page.locator('#ayuda').click()
  await expect(page.locator('#acerca')).toHaveClass(/ver/)
})

test('en un teléfono acostado el aviso se desplaza y llega hasta el último enlace', async ({ page }) => {
  // revisión de Codex en #608: con html y body sin desborde, la lista de planos se salía de la pantalla
  await page.setViewportSize({ width: 667, height: 320 }) // un teléfono chico acostado, con las barras del navegador
  await sinWebgl(page)
  await page.goto('/?sinintro')
  const ultimo = page.locator('#loading a').last()
  await expect(ultimo).toContainText('catálogo')
  await expect(page.locator('#loading a')).not.toHaveCount(2) // ya llegaron los planos de época
  // con la rueda sobre el aviso, como lo haría alguien (scrollIntoView movería hasta lo que no se desplaza)
  const hoja = await page.locator('#loading .sin-webgl').boundingBox()
  await page.mouse.move(hoja.x + hoja.width / 2, 160)
  await page.mouse.wheel(0, 2000)
  await expect(ultimo).toBeInViewport({ ratio: 1 })
})

test('el aviso de los datos que no llegan sigue siendo otro que el de WebGL', async ({ page }) => {
  await sinWebgl(page)
  await page.route('**/datos/ciudad.json', (r) => r.fulfill({ status: 503, body: '' }))
  await page.goto('/?sinintro')
  await expect(page.locator('#loading')).toContainText('No se pudo cargar el plano')
  await expect(page.locator('#loading')).not.toContainText('WebGL')
})
