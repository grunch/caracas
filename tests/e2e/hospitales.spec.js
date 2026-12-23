import { expect, test } from '@playwright/test'

// Lienzo menor, sin mirar píxeles; la pantalla, que decide la calidad, sigue siendo de escritorio (docs/visor-672.md)
test.use({ viewport: { width: 640, height: 360 }, screen: { width: 1280, height: 720 } })

// Los hospitales de #350, #351 y #352 en la malla del sitio: cada uno con la vida que dicen sus fuentes, y las seis
// épocas se dibujan sin errores.
test('los hospitales de la Caridad, el Civil del Hoyo y el Linares viven en sus épocas', async ({ page }) => {
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  await page.goto('/?sinintro&capture&sinsw')
  await page.waitForFunction(() => window.lab?.ready)
  const fases = await page.evaluate(() => {
    const vida = window.lab.hitos.geometry.getAttribute('aVida')
    return Object.fromEntries(['hospital-caridad', 'hospital-civil-hoyo', 'hospital-linares'].map(id => {
      const rango = window.lab.hitos.userData.rangos.find(r => r.id === id)
      if (!rango) return [id, null]
      const vistas = new Set()
      for (let i = rango.desde; i < rango.hasta; i++) vistas.add(`${vida.getX(i)}/${vida.getY(i)}`)
      return [id, [...vistas].sort()]
    }))
  })
  // 1772 a 1889 (épocas 1 a 3); 1843 a 1889; 1911 con la planta de Razetti y desde 1936 con la del plano DCN
  expect(fases).toEqual({ 'hospital-caridad': ['1/4'], 'hospital-civil-hoyo': ['2/4'], 'hospital-linares': ['4/5', '5/0'] })
  for (const epoca of [1, 2, 3, 4, 5, 6]) {
    await page.evaluate(e => window.lab.lineaDeTiempo.elegir(e), epoca)
    await page.waitForFunction(e => Math.round(window.lab.ciudad.U.uEpocaA.value) === e, epoca)
    await page.evaluate(() => { window.lab.levantar(true); window.lab.renderer.render(window.lab.scene, window.lab.camera) })
  }
  expect(errores).toEqual([])
})
