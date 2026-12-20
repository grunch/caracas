import { test, expect } from '@playwright/test'

for (const [query, modo, cantidad] of [
  ['graficos=clasico', 'clasico', 0],
  ['graficos=experimental', 'experimental', 0],
  ['graficos=experimental&detallecasas=1&pesado', 'experimental', 1],
  ['graficos=experimental&detallecasas=1&minimo', 'experimental', 0],
]) {
  test(`selector de gráficos y carga del piloto con ${query}`, async ({ page }) => {
    const solicitudes = []
    const avisos = []
    page.on('console', (mensaje) => {
      if (mensaje.text().startsWith('relieve:')) avisos.push(mensaje.text())
    })
    if (cantidad) {
      // El relieve puede terminar mientras main espera el import de la capa de balcones.
      const relieve = page.waitForEvent('requestfinished', r => /\/relieve(-compacto)?\.bin$/.test(new URL(r.url()).pathname))
      await page.route('**/src/detalle-colonial.js*', async ruta => {
        await relieve
        await ruta.continue()
      })
    }
    page.on('request', (r) => {
      if (new URL(r.url()).pathname === '/src/detalle-colonial.js') solicitudes.push(r.url())
    })
    await page.goto('/?sinintro&sinsw&' + query)
    await page.waitForFunction(() => window.lab?.ready)
    const estado = await page.evaluate(() => {
      const { graficos, detalleColonial, scene } = window.lab
      const grupos = scene.children.filter(g => g.name === 'Piloto de detalle colonial')
      return { modo: graficos?.modo, grupos: grupos.length, conectado: grupos.includes(detalleColonial?.grupo) }
    })
    expect(avisos).toEqual([])
    expect(estado).toEqual({ modo, grupos: cantidad, conectado: cantidad === 1 })
    expect(solicitudes).toHaveLength(cantidad)
  })
}
