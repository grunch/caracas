import { readFileSync } from 'node:fs'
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

// La ayuda táctil de cada modo se ve 12 s al entrar. Con la firma al lado, el cartel es 54 px más angosto: la ayuda no
// puede hacerlo crecer hasta los años. Los textos salen de src/main.js; los títulos son los más largos de cada modo.
test.describe('en un teléfono de pie, el cartel de un modo con su ayuda', () => {
  test.use({ hasTouch: true, isMobile: true })
  const ayudas = [...readFileSync('src/main.js', 'utf8').matchAll(/(\w+): \{ boton: .*dedos: '([^']+)'/g)].map(([, modo, dedos]) => [modo, dedos])
  const TITULOS = { caminar: 'A pie', manejar: 'Carreta de bueyes · 12 km/h', volar: 'En avión · 1200 m sobre el suelo' }

  test('no pisa los años ni la firma, de 320 a 430 px', async ({ page }) => {
    expect(ayudas.map(([modo]) => modo).sort()).toEqual(Object.keys(TITULOS).sort())
    await abrir(page, 390, 844)
    for (const ancho of [320, 340, 360, 375, 390, 412, 430]) {
      await page.setViewportSize({ width: ancho, height: 740 })
      for (const [modo, dedos] of ayudas) {
        await page.evaluate(([clase, titulo, ayuda]) => {
          document.body.classList.add('modo', clase)
          const cartel = document.getElementById('modo')
          cartel.hidden = false
          cartel.querySelector('.titulo').textContent = titulo
          cartel.querySelector('.dedos').textContent = ayuda
        }, [`modo-${modo}`, TITULOS[modo], dedos])
        await expect(page.locator('#modo .dedos')).toBeVisible()
        const c = await cajas(page)
        expect(seTocan(c.modo, c.epocas), `${modo} a ${ancho} px: el cartel pisa los años`).toBe(false)
        expect(seTocan(c.modo, c.firma), `${modo} a ${ancho} px: el cartel pisa la firma`).toBe(false)
        await page.evaluate((clase) => document.body.classList.remove('modo', clase), `modo-${modo}`)
      }
    }
  })
})
