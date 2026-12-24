import { test, expect } from '@playwright/test'

// La firma de la esquina de arriba a la derecha: «Hecho por @negrunch» con su foto, que lleva a su cuenta de X.
// En pantallas anchas, entera; hasta 1120 px (donde el buscador toma la fila de arriba), solo la foto, como un
// botón redondo al lado de la caja. Nada de esto necesita la ciudad: sin los datos pesados la página carga en un
// instante, y lo que se mide es dónde cae cada caja.
const PESADOS = /\/(datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin|relieve(-compacto)?\.bin)|plano\/[^?]*\.(webp|png))(\?.*)?$/
const NOMBRE = 'Hecho por @negrunch'

async function abrir(page, ancho, alto) {
  await page.setViewportSize({ width: ancho, height: alto })
  await page.route(PESADOS, (ruta) => ruta.fulfill({ status: 404 }))
  await page.goto('/?sinintro&quieto&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  await expect(page.locator('#buscar')).toBeVisible()
  await expect(page.locator('#epocas')).toBeVisible()
}

/** La caja de cada pieza de la fila de arriba que se ve, o null. */
function cajas(page) {
  return page.evaluate(() => {
    const caja = (selector) => {
      const e = document.querySelector(selector)
      if (!e || e.hidden || getComputedStyle(e).display === 'none') return null
      const b = e.getBoundingClientRect()
      return { izq: b.left, arriba: b.top, der: b.right, abajo: b.bottom }
    }
    return { firma: caja('#firma'), buscar: caja('#buscar'), epocas: caja('#epocas'), modo: caja('#modo') }
  })
}
const seTocan = (a, b) => a.izq < b.der && b.izq < a.der && a.arriba < b.abajo && b.arriba < a.abajo

async function laFotoCargo(firma) {
  const foto = firma.locator('img')
  await expect(foto).toBeVisible()
  await expect.poll(() => foto.evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0)
  await expect(foto).toHaveAttribute('alt', '') // el nombre del enlace ya lo dice: la foto no se lee dos veces
}

/** Lo que ocupa a la vista el texto de la firma (recortado a 1 px queda solo para el lector de pantalla). */
const anchoDelTexto = (firma) => firma.getByText('@negrunch').evaluate((b) => b.closest('#firma > *:not(img)').getBoundingClientRect().width)

/** La firma, dentro de la pantalla, arriba a la derecha y sin pisar el buscador ni los años. */
async function enSuEsquina(page, ancho) {
  const c = await cajas(page)
  expect(c.firma).not.toBeNull()
  expect(c.firma.izq).toBeGreaterThan(ancho / 2)
  expect(c.firma.der).toBeLessThanOrEqual(ancho)
  expect(c.firma.arriba).toBeGreaterThanOrEqual(0)
  expect(seTocan(c.firma, c.buscar), 'la firma pisa el buscador').toBe(false)
  expect(seTocan(c.firma, c.epocas), 'la firma pisa los años').toBe(false)
  return c
}

for (const [ancho, alto] of [[1440, 900], [1280, 800], [1121, 700]]) {
  test(`en ${ancho}×${alto}, la firma entera con la foto, arriba a la derecha`, async ({ page }) => {
    await abrir(page, ancho, alto)
    const firma = page.getByRole('link', { name: NOMBRE })
    await expect(firma).toBeVisible()
    await expect(firma).toHaveAttribute('href', 'https://x.com/negrunch')
    await expect(firma).toHaveAttribute('target', '_blank')
    await expect(firma.getByText('@negrunch')).toBeVisible()
    await laFotoCargo(firma)
    await enSuEsquina(page, ancho)
  })
}

for (const [ancho, alto, cual] of [[390, 844, 'teléfono'], [360, 740, 'teléfono chico'], [780, 560, 'tableta'], [1000, 700, 'tableta ancha'], [844, 390, 'teléfono acostado'], [740, 360, 'teléfono chico acostado']]) {
  test(`en ${cual} (${ancho}×${alto}), solo la foto, que sigue llevando a X sin pisar nada`, async ({ page }) => {
    await abrir(page, ancho, alto)
    const firma = page.getByRole('link', { name: NOMBRE }) // el texto se calla a la vista, no para el lector
    await expect(firma).toBeVisible()
    await expect(firma).toHaveAttribute('href', 'https://x.com/negrunch')
    await laFotoCargo(firma)
    await expect(firma).toContainText('@negrunch')
    expect(await anchoDelTexto(firma), 'el texto se ve').toBeLessThanOrEqual(1)
    const c = await enSuEsquina(page, ancho)
    // un blanco que se toca con el dedo (WCAG 2.5.8 pide 24 px; el sitio usa 44)
    expect(c.firma.der - c.firma.izq).toBeGreaterThanOrEqual(44)
    expect(c.firma.abajo - c.firma.arriba).toBeGreaterThanOrEqual(44)

    // a pie, el cartel del modo ocupa el lugar del buscador: tampoco lo pisa
    await page.evaluate(() => { document.body.classList.add('modo'); document.getElementById('modo').hidden = false })
    const aPie = await cajas(page)
    expect(aPie.modo).not.toBeNull()
    expect(seTocan(aPie.firma, aPie.modo), 'la firma pisa el cartel del modo').toBe(false)
  })
}
