import { test, expect } from '@playwright/test'

for (const [query, modo, cantidad] of [
  ['graficos=clasico', 'clasico', 0],
  ['', 'experimental', 1],
  ['liviano', 'experimental', 1],
  ['graficos=experimental', 'experimental', 1],
  ['graficos=experimental&detallecasas=1&pesado', 'experimental', 1],
  ['graficos=experimental&detallecasas=1&minimo', 'experimental', 0],
]) {
  test(`selector de gráficos y carga del piloto con ${query}`, async ({ page }) => {
    // Evitar que una máquina con poca memoria active mínimo en las filas que
    // ejercitan el piloto. La GPU aún puede exigir el perfil liviano.
    await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { value: 8 }))
    const solicitudes = []
    const avisos = []
    page.on('console', (mensaje) => {
      if (mensaje.text().startsWith('relieve:')) avisos.push(mensaje.text())
    })
    if (cantidad) {
      // Fuerza la reserva clásica y señala la aplicación real, incluso si el compacto responde 404.
      await page.route('**/datos/relieve-compacto.bin', ruta => ruta.fulfill({ status: 404 }))
      await page.route(/\/src\/relieve\.js(?:\?t=\d+)?$/, ruta => ruta.fulfill({
        contentType: 'text/javascript',
        body: `
          export * from '/src/relieve.js?original'
          import { ponerRelieve as aplicar } from '/src/relieve.js?original'
          export function ponerRelieve(...args) {
            aplicar(...args)
            performance.mark('relieve-aplicado')
          }
        `,
      }))
      await page.route('**/src/detalle-colonial.js*', async ruta => {
        await page.waitForFunction(() => performance.getEntriesByName('relieve-aplicado').length > 0)
        await ruta.continue()
      })
    }
    page.on('request', (r) => {
      if (new URL(r.url()).pathname === '/src/detalle-colonial.js') solicitudes.push(r.url())
    })
    await page.goto('/?sinintro&sinsw&' + query)
    await page.waitForFunction(() => window.lab?.ready)
    const { liviano, minimo, superficies, ...estado } = await page.evaluate(() => {
      const { graficos, detalleColonial, scene, ciudad, liviano, minimo } = window.lab
      const grupos = scene.children.filter(g => g.name === 'Piloto de detalle colonial')
      return {
        liviano, minimo, superficies: ciudad.material.defines.SUPERFICIES,
        modo: graficos?.modo, grupos: grupos.length, conectado: grupos.includes(detalleColonial?.grupo),
      }
    })
    expect(avisos).toEqual([])
    if (query === 'liviano') expect(liviano).toBe(true)
    expect(superficies).toBe(minimo || modo === 'clasico' ? 0 : liviano ? 1 : 2)
    expect(estado).toEqual({ modo, grupos: cantidad, conectado: cantidad === 1 })
    expect(solicitudes).toHaveLength(cantidad)
  })
}
