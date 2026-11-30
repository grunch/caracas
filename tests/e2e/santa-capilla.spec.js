import { test, expect } from '@playwright/test'

// La esquina de San Mauricio / Santa Capilla (#253): la marca y la ficha cambian con la época. La geometría de cada
// etapa la mide tests/e2e/hitos.spec.js («en la esquina de San Mauricio el edificio cambia con la época»).
test.use({ viewport: { width: 900, height: 600 } })

const listo = async (page) => {
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab?.marcasDelMapa && window.lab?.fichas && window.lab?.lineaDeTiempo)
}

test('la marca sale del hito de la Santa Capilla desde 1772 y los dos hitos están en la malla', async ({ page }) => {
  await listo(page)
  const marca = await page.evaluate(() => { const m = window.lab.marcasDelMapa.find((x) => x.id === 'santa-capilla'); return [m.hito, m.nace, m.px, m.py] })
  expect(marca).toEqual(['santa-capilla', 1, 8949, 6487])
  const ids = await page.evaluate(() => window.lab.hitos.userData.rangos.map((r) => r.id))
  expect(ids).toEqual(expect.arrayContaining(['san-mauricio', 'santa-capilla']))
})

test('la ficha se llama San Mauricio hasta 1843 y Santa Capilla desde 1889, con el texto de cada etapa', async ({ page }) => {
  test.setTimeout(180_000) // seis épocas seguidas con el render por software del CI
  await listo(page)
  const ETAPAS = [
    [1, 'San Mauricio', 'tres puertas principales hacia el occidente'],
    [2, 'San Mauricio', 'quedó el primer cuerpo'],
    [3, 'Santa Capilla', 'una capilla neogótica de una sola nave'],
    [4, 'Santa Capilla', 'una torre con aguja'],
    [5, 'Santa Capilla', 'Luis B. Castillo'],
    [6, 'Santa Capilla', 'Luis B. Castillo'],
  ]
  for (const [epoca, titulo, frase] of ETAPAS) {
    // Sí hay que esperar la ola, al contrario de lo que decía acá antes. Con la ficha abierta, el panel se repinta
    // desde `fichas.actualizar()`, que corre en cada cuadro del bucle de render y lee la época que **llega con la
    // ola** (src/main.js: «con la ficha abierta, sigue a la época que llega con la ola»; en src/ficha-panel.js,
    // `actualizar` sale temprano si la época del lugar no cambió). Y el render es bajo demanda. Así que entre
    // `elegir(e)` y el título nuevo pasa lo que tarde la ola, que con el render por software del CI son decenas de
    // segundos: asegurar dentro de los 5 s de `toHaveText` dejaba el título en el de la época anterior. Este test
    // se cayó tres veces el 29-11-2026 en PRs que no tocan nada de esto (#432, que solo cambia tres cadenas de
    // prosa, y dos veces el #403) y pasaba al relanzarlo. Esperar los uniforms es lo que ya hacen
    // manzanas-modernas.spec.js y suelo-moderno-1946.spec.js.
    await page.evaluate((e) => { window.lab.lineaDeTiempo.elegir(e); window.lab.fichas.abrir('santa-capilla') }, epoca)
    await page.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, epoca)
    await expect(page.locator('#ficha h2'), `época ${epoca}`).toHaveText(titulo)
    await expect(page.locator('#ficha'), `época ${epoca}`).toContainText(frase)
  }
})
