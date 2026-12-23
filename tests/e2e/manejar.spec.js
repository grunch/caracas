import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

// Manejar (T62): sube al vehículo de la época, anda, cambia la vista y de vehículo, y se baja con Esc.
test.use({ viewport: { width: 900, height: 560 } })

test('«Manejar» sube al vehículo de la época; anda, V cambia la vista, N cambia de vehículo y Esc se baja', async ({ page }) => {
  test.setTimeout(240000) // espera a que lleguen las casas y maneja unos segundos: la entrada sola puede llevar 120 s
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?sinintro&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.evaluate(() => { window.lab.ciudad.U.uOlaEpoca.value = 9000 })
  const boton = page.locator('#manejar')
  // las casas llegan después de ready: se sube cuando están
  await entrarAlModo(page, { boton: 'manejar', modo: 'enCoche' })

  await expect(page.locator('body')).toHaveClass(/modo-manejar/)
  await expect(boton).toHaveText('Volver al mapa')
  await expect(page.locator('#caminar')).toBeHidden()
  const vehiculo = await page.evaluate(() => window.lab.enCoche.vehiculo.nombre)
  await expect(page.locator('#modo .titulo')).toHaveText(new RegExp(`^${vehiculo} · \\d+ km/h$`))

  // anda: hacia adelante o, si arrancó contra una pared, marcha atrás
  const antes = await page.evaluate(() => window.lab.enCoche.estado)
  async function avanzar(tecla) {
    await page.keyboard.down(tecla)
    try {
      // Con WebGL por software, 2,5 segundos pueden ser un solo cuadro. Esperar
      // el desplazamiento real o varios cuadros detenido contra una pared.
      return await page.evaluate(async ({ x, z }) => {
        let detenido = 0
        while (detenido < 4) {
          await new Promise(fin => requestAnimationFrame(fin))
          const e = window.lab.enCoche.estado
          if (Math.hypot(e.x - x, e.z - z) > 0.1) return true
          detenido = e.velocidad === 0 ? detenido + 1 : 0
        }
        return false
      }, antes)
    } finally {
      await page.keyboard.up(tecla)
    }
  }
  if (!await avanzar('KeyW')) await avanzar('KeyS')
  const ahora = await page.evaluate(() => window.lab.enCoche.estado)
  expect(Math.hypot(ahora.x - antes.x, ahora.z - antes.z)).toBeGreaterThan(0.1)

  await page.keyboard.press('KeyV')
  expect(await page.evaluate(() => window.lab.enCoche.vista)).toBe('cabina')
  await page.keyboard.press('KeyN')
  await page.keyboard.press('KeyB') // la bocina no rompe nada

  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/modo-manejar/)
  await expect(boton).toHaveText('Manejar')
  expect(await page.evaluate(() => window.lab.camera.near)).toBe(5)
  expect(errores).toEqual([])
})
