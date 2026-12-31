import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { hayDato } from './datos.js'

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
  // Chromium puede apagar WebGL hasta que se reinicia si la GPU se cae varias veces: recargar no lo devuelve
  await expect(aviso).toContainText('cierra el navegador por completo')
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

// #663: sin 3D no hace falta la ciudad. Antes, el script de index.html pedía el pak entero (3,3 MB) apenas bajaba el
// del centro, sin saber todavía si el navegador podía crear el contexto.
test('sin WebGL no se pide la ciudad entera, y los planos de la salida responden', async ({ page }) => {
  const pedidos = []
  page.on('request', (r) => pedidos.push(new URL(r.url()).pathname))
  // el pak del centro termina de una de dos maneras: bajó entero antes del aviso, o el corte lo canceló (quizá sin
  // haber recibido ni las cabeceras: ahí no hay respuesta que esperar)
  const esElCentro = (r) => new URL(r.url()).pathname.endsWith('/datos/ciudad-centro.pak')
  const centro = Promise.race([page.waitForEvent('requestfinished', esElCentro), page.waitForEvent('requestfailed', esElCentro)])
  await sinWebgl(page)
  await page.goto('/?sinintro&sinsw')

  await expect(page.locator('#loading')).toHaveAttribute('role', 'alert')
  await expect(page.locator('#loading a')).not.toHaveCount(2) // ya llegaron los planos de época
  // el pak entero salía cuando terminaba el del centro (o no estaba): se le da tiempo de sobra
  await centro
  await page.waitForTimeout(1500)
  expect(pedidos.filter((ruta) => ruta.endsWith('/datos/ciudad.pak'))).toEqual([])

  // los enlaces siguen operativos: cada plano de la salida responde con una imagen
  const planos = await page.locator('#loading a').evaluateAll((as) => as.map((a) => a.href).filter((h) => h.startsWith(location.origin)))
  expect(planos.length).toBeGreaterThan(0)
  test.skip(!(await hayDato(page, 'plano/medio-4k.webp', 'image/')), 'sin los planos (datos fuera del repo)')
  for (const href of planos) {
    const r = await page.request.get(href)
    expect(r.ok(), href).toBe(true)
    expect(r.headers()['content-type'], href).toContain('image/')
  }
})

test('sin WebGL, los pedidos del 3D que todavía bajan se cancelan', async ({ page }) => {
  // el centro y el relieve quedan en camino, sin responder, como en una red lenta
  const cancelados = []
  page.on('requestfailed', (r) => cancelados.push(new URL(r.url()).pathname))
  const pedidos = []
  page.on('request', (r) => pedidos.push(new URL(r.url()).pathname))
  await page.route('**/datos/ciudad-centro.pak', () => {})
  await page.route('**/datos/relieve-compacto.bin', () => {})
  await sinWebgl(page)
  await page.goto('/?sinintro&sinsw')

  await expect(page.locator('#loading')).toHaveAttribute('role', 'alert')
  await expect.poll(() => cancelados.filter((ruta) => /ciudad-centro\.pak$|relieve-compacto\.bin$/.test(ruta)).sort())
    .toEqual(['/datos/ciudad-centro.pak', '/datos/relieve-compacto.bin'])
  // ni el pak entero ni el relieve clásico salen como respaldo de lo cancelado
  await page.waitForTimeout(500)
  expect(pedidos.filter((ruta) => /\/datos\/(ciudad\.pak|relieve\.bin)$/.test(ruta))).toEqual([])
  // el aviso sigue entero, con los planos de época
  await expect(page.locator('#loading a')).not.toHaveCount(2)
})
