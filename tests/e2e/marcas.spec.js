import { test, expect } from '@playwright/test'

// Las marcas no dependen de los datos pesados: sus posiciones están en el código y la época se fija con los
// uniforms (como en hitos.spec.js), así que corren igual sobre la ciudad de demostración de CI.
test.use({ viewport: { width: 900, height: 640 } })

const listo = async (page, soloInteraccion = false, liviano = soloInteraccion) => {
  // sin línea de tiempo, también con los datos reales: si crece.json llegara después de fijar los uniforms, la
  // línea de tiempo volvería la época a la primera en medio del test
  await page.route('**/datos/crece.json', (ruta) => ruta.fulfill({ status: 404 }))
  // Teclado, clic y foco solo necesitan las etiquetas. La visibilidad por época
  // y los solapes de los carteles siguen probándose con la muestra completa.
  if (soloInteraccion) {
    await page.route(/\/datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin)(\?.*)?$/, r => r.fulfill({ status: 404 }))
  }
  await page.goto('/?sinintro&capture' + (liviano ? '&liviano&sombras=0' : ''))
  await page.waitForFunction(() => window.lab?.ready === true)
}

/** Fija la época (sin ola) y la cámara, y espera a que el bucle dibuje las marcas de ese cuadro. */
async function ver(page, epoca, vista = { x: 0, z: 40, dist: 800, yaw: 0, pitch: 0.9 }) {
  await page.evaluate(({ epoca, vista }) => {
    const { ciudad: { U }, cam, pedirCuadro } = window.lab
    U.uEpocaDe.value = U.uEpocaA.value = epoca
    U.uOlaEpoca.value = 9000
    cam.jump(vista)
    window.__cuadro = false
    requestAnimationFrame(() => { pedirCuadro(3); requestAnimationFrame(() => requestAnimationFrame(() => { window.__cuadro = true })) })
  }, { epoca, vista })
  await page.waitForFunction(() => window.__cuadro === true)
  return page.evaluate(() => window.lab.marcas.visibles)
}
const nombres = (visibles) => visibles.map((v) => v.nombre)

test('las marcas cambian con la época: Plaza Mayor en 1772, Plaza Bolívar y Capitolio en 1889', async ({ page }) => {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await listo(page)

  const en1772 = nombres(await ver(page, 1))
  expect(en1772).toContain('Plaza Mayor')
  expect(en1772).not.toContain('Plaza Bolívar')
  expect(en1772).not.toContain('Capitolio')
  await expect(page.locator('#marcas .marca.ver .tag', { hasText: 'Plaza Mayor' })).toBeVisible()

  const en1889 = nombres(await ver(page, 3))
  expect(en1889).toContain('Plaza Bolívar')
  expect(en1889).toContain('Capitolio')
  expect(en1889).not.toContain('Plaza Mayor')
  await expect(page.locator('#marcas .marca.ver .tag', { hasText: 'Plaza Bolívar' })).toBeVisible()
  await expect(page.locator('#marcas .marca.ver .tag', { hasText: 'Plaza Mayor' })).toHaveCount(0)
  expect(errores).toEqual([])
})

test('de lejos solo se ven las marcas de nivel 1; al acercarse aparecen las demás, sin pisarse', async ({ page }) => {
  await listo(page)
  const lejos = await ver(page, 5, { x: 0, z: 0, dist: 7000, yaw: 0, pitch: 1 })
  expect(lejos.length).toBeGreaterThan(0)
  expect(lejos.every((v) => v.nivel === 1)).toBe(true)

  const cerca = await ver(page, 5)
  expect(cerca.some((v) => v.nivel === 3)).toBe(true)
  expect(cerca.length).toBeGreaterThan(lejos.length)
  // los carteles que se ven no se tocan entre sí
  const cajas = await page.locator('#marcas .marca.ver .tag').evaluateAll((tags) => tags.map((t) => t.getBoundingClientRect().toJSON()))
  expect(cajas.length).toBe(cerca.length)
  for (const [i, a] of cajas.entries()) {
    for (const b of cajas.slice(i + 1)) {
      expect(a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, `${JSON.stringify(a)} con ${JSON.stringify(b)}`).toBe(false)
    }
  }
})

test('la M y el botón «Nombres» muestran y ocultan las marcas', async ({ page }) => {
  await listo(page, true)
  await ver(page, 5)
  const boton = page.getByRole('button', { name: 'Nombres' })
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#marcas .marca.ver .tag').first()).toBeVisible()

  await page.keyboard.press('KeyM')
  await expect(boton).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#marcas')).toBeHidden()
  expect(await page.evaluate(() => window.lab.marcas.visibles.length)).toBe(0)

  await boton.click()
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  // como en el resto del archivo: esperar el cuadro que vuelve a dibujar las marcas antes de mirarlas. Con el
  // render por software del CI un cuadro tarda segundos, y el cartel recién prendido sigue en su transición de
  // visibilidad (ya con la clase `ver`, todavía oculto)
  expect((await ver(page, 5)).length).toBeGreaterThan(0)
  await expect(page.locator('#marcas .marca.ver .tag').first()).toBeVisible({ timeout: 15_000 })
})

test('pasar el mouse por una marca vela las demás; al tocarla la cámara vuela al lugar y avisa', async ({ page }) => {
  await listo(page, true)
  await ver(page, 5)
  await page.evaluate(() => {
    window.__abiertas = []
    window.lab.marcas.alAbrirMarca = (m) => window.__abiertas.push(`callback:${m.id}`)
    addEventListener('abrirmarca', (e) => window.__abiertas.push(`evento:${e.detail.id}`))
  })
  const cartel = page.locator('#marcas .marca.ver .tag', { has: page.locator('b', { hasText: /^Capitolio$/ }) })
  await cartel.hover()
  await expect(page.locator('#marcas')).toHaveClass(/velo/)
  expect(await page.evaluate(() => window.lab.marcas.sobre)).toBe('capitolio')

  await cartel.click()
  expect(await page.evaluate(() => window.__abiertas)).toEqual(['callback:capitolio', 'evento:capitolio'])
  const { destino, marca } = await page.evaluate(() => {
    const { cam, marcas } = window.lab
    return { destino: { x: cam.goal.x, z: cam.goal.z, dist: cam.goal.dist }, marca: marcas.marcas.find((m) => m.id === 'capitolio') }
  })
  expect(destino.x).toBeCloseTo(marca.x, 3)
  expect(destino.z).toBeCloseTo(marca.z, 3)
  expect(destino.dist).toBeLessThanOrEqual(800)
  expect(await page.evaluate(() => window.lab.marcas.abierta)).toBe('capitolio')
})

test('las marcas son botones con nombre: se llega con el teclado', async ({ page }) => {
  await listo(page, true)
  await ver(page, 5)
  const lugares = page.getByRole('group', { name: 'Lugares de la ciudad' })
  await expect(lugares).toBeVisible()
  // La acción «Explorar la Plaza Bolívar» lleva a la plaza, el rótulo abre su ficha.
  const plaza = lugares.getByRole('button', { name: 'Plaza Bolívar', exact: true })
  await plaza.focus()
  await expect(plaza).toBeFocused()
  expect(await page.evaluate(() => window.lab.marcas.sobre)).toBe('plaza-bolivar')
  await plaza.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Plaza Bolívar' })).toBeVisible()
})

test('un rótulo sin edificio dibujado avisa que es aproximado, en el cartel y en la ficha, solo en esas épocas (#979)', async ({ page }) => {
  test.setTimeout(150000) // dos épocas en una visita: con SwiftShader y carga, los 90 s no alcanzan
  await listo(page, false, true) // con la muestra completa, pero sin sombras: solo lee el cartel y la ficha
  const vista = { x: 45, z: -487, dist: 260, yaw: 0, pitch: 1.2 }
  const merced = page.locator('#marcas .marca[data-id="las-mercedes"]')

  await ver(page, 1, vista)
  await expect(merced).toHaveClass(/aprox/)
  const cartel = page.getByRole('button', { name: 'Convento de La Merced' })
  await expect(cartel).toHaveAccessibleDescription(/^Ubicación aproximada: en 1772/)
  await cartel.click()
  await expect(page.locator('#ficha .aproximada')).toContainText('Ubicación aproximada: en 1772 no dibujamos el edificio')

  await ver(page, 3, vista)
  await expect(merced).not.toHaveClass(/aprox/)
  await expect(page.locator('#ficha')).toContainText('Las Mercedes')
  await expect(page.locator('#ficha .aproximada')).toHaveCount(0)
})

test('un cartel no se ve por delante del edificio que lo tapa, y vuelve al destaparse', async ({ page }) => {
  await listo(page, true) // los que tapan son hitos: sin las casas ni los árboles la prueba es la misma y más corta
  await page.evaluate(() => window.lab.levantar(true)) // acostada en la hoja, la ciudad no tapa nada
  // los paneles de arriba también apagan los carteles que pisan: sin ellos solo decide lo que está dibujado
  await page.addStyleTag({ content: '#epocas,#buscar,#firma{display:none!important}' })
  const ids = () => page.evaluate(() => window.lab.marcas.visibles.map((v) => v.id))
  // 1772, desde el lado este de la plaza hacia el noroeste: el Ayuntamiento tapa la casa del Conde de San Javier
  await ver(page, 1, { x: 15, z: 5, dist: 60, yaw: 1, pitch: 0.22 })
  // la profundidad del cuadro se lee sin frenarlo: la respuesta llega unos cuadros después
  await expect.poll(ids, { timeout: 30_000 }).not.toContain('casa-conde-san-javier')
  await expect.poll(ids, { timeout: 30_000 }).toContain('casa-amarilla')
  // desde detrás del Palacio Episcopal hacia el norte: el palacio tapa la Plaza Mayor
  await ver(page, 1, { x: 15, z: 62, dist: 75, yaw: 0.2, pitch: 0.15 })
  await expect.poll(ids, { timeout: 30_000 }).not.toContain('plaza-bolivar')
  await expect.poll(ids, { timeout: 30_000 }).toContain('santa-capilla')
  await expect(page.locator('#marcas .marca.ver[data-id="plaza-bolivar"]')).toHaveCount(0)

  // desde arriba nada tapa la plaza: su cartel vuelve
  await ver(page, 1)
  await expect.poll(ids, { timeout: 30_000 }).toEqual(expect.arrayContaining(['plaza-bolivar', 'casa-amarilla']))
})
