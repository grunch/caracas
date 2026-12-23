import { expect, test } from '@playwright/test'

// Lienzo menor, sin mirar píxeles; la pantalla, que decide la calidad, sigue siendo de escritorio (docs/visor-672.md)
test.use({ viewport: { width: 640, height: 360 }, screen: { width: 1280, height: 720 } })

// Las casas de asistencia de #348, #349, #353 y #355 en la malla del sitio: cada una con la vida que dicen sus
// fuentes, y las seis épocas se dibujan sin errores.
test('Beneficencia, Huérfanos, Mendigos de Cotiza y el Psiquiátrico viven en sus épocas', async ({ page }) => {
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready)
  const ids = ['casa-beneficencia', 'asilo-huerfanos', 'asilo-mendigos-cotiza', 'hospital-psiquiatrico']
  // lo que nace en 1946 va en otra malla, que se arma al llegar a esa época (src/main.js, prepararSilencio)
  await page.waitForFunction(() => window.lab?.hitos?.userData?.rangos, null, { timeout: 120_000 })
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(6))
  await page.waitForFunction(() => window.lab.hitosSilencio?.userData?.rangos, null, { timeout: 120_000 })
  const fases = await page.evaluate(ids => {
    const l = window.lab
    return Object.fromEntries(ids.map(id => {
      const malla = [l.hitos, l.hitosSilencio].find(m => m?.userData.rangos.some(r => r.id === id))
      if (!malla) return [id, null]
      const vida = malla.geometry.getAttribute('aVida')
      const rango = malla.userData.rangos.find(r => r.id === id)
      const vistas = new Set()
      for (let i = rango.desde; i < rango.hasta; i++) vistas.add(`${vida.getX(i)}/${vida.getY(i)}`)
      return [id, [...vistas].sort()]
    }))
  }, ids)
  // 1889 a 1936 (épocas 3 a 5); desde 1911; los dos últimos solo desde 1946
  expect(fases).toEqual({
    'casa-beneficencia': ['3/6'], 'asilo-huerfanos': ['4/0'], 'asilo-mendigos-cotiza': ['6/0'], 'hospital-psiquiatrico': ['6/0'],
  })
  for (const epoca of [1, 2, 3, 4, 5, 6]) {
    await page.evaluate(e => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction(e => Math.round(window.lab.ciudad.U.uEpocaA.value) === e, epoca)
    await page.evaluate(() => { window.lab.levantar(true); window.lab.renderer.render(window.lab.scene, window.lab.camera) })
  }
  expect(errores).toEqual([])
})
