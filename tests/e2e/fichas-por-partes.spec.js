import { test, expect } from '@playwright/test'

// Las fichas viajan por partes (src/fichas-partes.js): un bloque por cada src/*-fichas.js, pedidos en reposo.
// Como en fichas.spec.js, no hacen falta la ciudad ni el plano: las marcas no dependen de los datos pesados, así
// que corre igual sobre la muestra de CI y sobre los datos completos.
test.use({ viewport: { width: 1100, height: 720 } })

const PESADOS = /\/(datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin|relieve(-compacto)?\.bin)|plano\/[^?]*\.(webp|png))(\?.*)?$/
// en el servidor de desarrollo, /src/<tema>-fichas.js; en el sitio construido, assets/<tema>-fichas-<hash>.js
const BLOQUE = /\/([a-z0-9-]+-fichas)(?:-[\w-]+)?\.js(?:\?.*)?$/

/** Carga la página sin datos pesados ni animaciones y anota qué bloques de fichas pide. */
async function listo(page) {
  const bloques = new Set()
  page.on('request', (r) => { const m = r.url().match(BLOQUE); if (m) bloques.add(m[1]) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/datos/crece.json', (ruta) => ruta.fulfill({ status: 404 }))
  await page.route('**/datos/fotos.json', (ruta) => ruta.fulfill({ status: 404 }))
  await page.route(PESADOS, (ruta) => ruta.fulfill({ status: 404 }))
  await page.goto('/?sinintro&capture')
  await page.waitForFunction(() => window.lab?.ready === true)
  return bloques
}

async function ver(page, epoca) {
  await page.evaluate((epoca) => {
    const { ciudad: { U }, cam, pedirCuadro } = window.lab
    U.uEpocaDe.value = U.uEpocaA.value = epoca
    U.uOlaEpoca.value = 9000
    cam.jump({ x: 0, z: 40, dist: 800, yaw: 0, pitch: 0.9 })
    window.__cuadro = false
    requestAnimationFrame(() => { pedirCuadro(3); requestAnimationFrame(() => requestAnimationFrame(() => { window.__cuadro = true })) })
  }, epoca)
  await page.waitForFunction(() => window.__cuadro === true)
}

test('sin tocar nada, el visor pide los bloques de las fichas por separado cuando queda libre', async ({ page }) => {
  const bloques = await listo(page)
  await expect.poll(() => bloques.size, { timeout: 20_000 }).toBeGreaterThan(5)
  await expect.poll(() => [...bloques], { timeout: 20_000 }).toEqual(expect.arrayContaining(['centro-fichas', 'plazas-fichas', 'valle-fichas']))
  expect(await page.evaluate(() => window.lab.fichas.abierta)).toBe(null)
})

test('las fichas de dos épocas, cada una de su bloque, se abren con su texto y sin aviso de que falta', async ({ page }) => {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await listo(page)
  const panel = page.locator('#ficha')

  // 1772: la plaza mayor, cuyo texto vive en src/centro-fichas.js
  await ver(page, 1)
  await page.locator('#marcas .marca.ver .tag', { hasText: 'Plaza Mayor' }).click()
  await expect(panel.locator('h2')).toHaveText('Plaza Mayor')
  await expect(panel.locator('.era')).toHaveText('Hacia 1772')
  await expect(panel.locator('.texto p.epoca.rige')).toContainText('mercado')
  await expect(panel.locator('.faltan')).toHaveCount(0)

  // 1936: la plaza del Panteón, cuyo texto vive en src/plazas-fichas.js
  await ver(page, 5)
  await page.evaluate(() => window.lab.fichas.abrir('plaza-panteon'))
  await expect(panel.locator('h2')).toHaveText('Plaza del Panteón')
  await expect(panel.locator('.era')).toHaveText('Hacia 1936')
  await expect(panel.locator('.texto p.epoca.rige')).toContainText('nueve canteros')
  await expect(panel.locator('.faltan')).toHaveCount(0)
  expect(errores).toEqual([])
})
