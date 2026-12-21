import { test, expect } from '@playwright/test'

test('el visor corriente no descarga el laboratorio', async ({ page }) => {
  const pedidos = []
  page.on('request', r => { if (/\/graficos\/(laboratorio|muestra)\./.test(r.url())) pedidos.push(r.url()) })
  await page.goto('/?sinintro&sinsw&graficos=experimental')
  await page.waitForFunction(() => window.lab?.ready)
  expect(pedidos).toEqual([])
})

test('compara las cuatro cámaras sin mover la ciudad y libera los recursos al cerrar', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 500 })
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  await page.goto('/?laboratorio=1&capture&sinsw&semilla=42&pesado')
  await page.waitForFunction(() => window.lab?.ready && window.lab.laboratorio)
  const panel = page.getByRole('dialog', { name: 'Laboratorio de materiales' })
  await expect(panel).toContainText('Semilla 42')
  await expect(page.locator('#marcas')).toBeHidden()
  const pares = await page.evaluate(() => {
    const { laboratorio: lab, renderer } = window.lab
    const tomar = modo => {
      lab.configurar({ modo })
      lab.dibujar()
      return renderer.domElement.toDataURL()
    }
    return ['aerea', 'oblicua', 'intermedia', 'a-pie'].map(camara => {
      lab.configurar({ camara })
      const a = tomar('clasico')
      const b = tomar('experimental')
      return a !== b && b === tomar('experimental') && a === tomar('clasico')
    })
  })
  expect(pares).toEqual([true, true, true, true])
  await panel.getByRole('button', { name: 'Experimental' }).click()
  await panel.getByLabel('Friso').uncheck()
  await expect(panel.getByLabel('Friso')).not.toBeChecked()
  await panel.getByLabel('Friso').check()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(panel.getByLabel('Friso')).toBeInViewport()
  const limpieza = await page.evaluate(() => {
    const { laboratorio: lab, renderer } = window.lab
    lab.dibujar()
    const pendientes = new Set()
    function registrar(recurso) {
      if (!recurso) return
      pendientes.add(recurso)
      recurso.addEventListener('dispose', () => pendientes.delete(recurso))
    }
    lab.escena.traverse(o => {
      registrar(o.geometry)
      registrar(o.material)
      registrar(o.material?.map)
      registrar(o.shadow?.map)
      if (o.isInstancedMesh) registrar(o)
    })
    const recursos = pendientes.size
    lab.cerrar()
    return { recursos, restantes: pendientes.size, sombras: renderer.shadowMap.enabled }
  })
  expect(limpieza.recursos).toBeGreaterThan(5)
  expect(limpieza.restantes).toBe(0)
  expect(limpieza.sombras).toBe(false)
  await expect(panel).toHaveCount(0)
  expect(await page.evaluate(() => window.lab.laboratorio)).toBeNull()
  await expect(page.locator('#view canvas').first()).toBeVisible()
  expect(errores).toEqual([])
})

test('mínimo táctil conserva el visor y sale con Esc', async ({ browser, baseURL }) => {
  const pagina = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 })
  try {
    await pagina.goto('/?laboratorio=1&graficos=experimental&minimo&sinsw')
    await pagina.waitForFunction(() => window.lab?.ready && window.lab.laboratorio)
    await expect(pagina.locator('#laboratorio')).toContainText('minimo')
    await pagina.getByRole('button', { name: 'Clásico' }).tap()
    await pagina.getByRole('button', { name: 'Experimental' }).tap()
    const estado = await pagina.evaluate(() => {
      const { camera, laboratorio } = window.lab
      const antes = camera.matrixWorld.clone()
      laboratorio.configurar({ camara: 'a-pie' })
      laboratorio.dibujar()
      return { conserva: camera.matrixWorld.equals(antes), sombra: laboratorio.escena.children.some(o => o.shadow?.map) }
    })
    expect(estado).toEqual({ conserva: true, sombra: false })
    await pagina.keyboard.press('Escape')
    await pagina.waitForFunction(() => window.lab.laboratorio === null)
  } finally {
    await pagina.close()
  }
})

test('aplica los niveles de la maqueta por distancia sin modificar el encuadre de referencia', async ({ page }) => {
  await page.goto('/?laboratorio=1&niveles=1&graficos=experimental&pesado&capture&sinsw')
  await page.waitForFunction(() => window.lab?.laboratorio)
  const mapas = await page.evaluate(() => {
    const lab = window.lab.laboratorio
    return ['aerea', 'a-pie', 'oblicua'].map(camara => {
      lab.configurar({ camara })
      lab.dibujar()
      return Boolean(lab.escena.getObjectByName('Friso').material.map)
    })
  })
  expect(mapas).toEqual([false, true, false])
})

test('el perfil liviano distingue el tamaño proyectado de una teja y del friso', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 })
  await page.goto('/?laboratorio=1&niveles=1&graficos=experimental&liviano&capture&sinsw&camara=a-pie')
  await page.waitForFunction(() => window.lab?.laboratorio)
  const muestra = () => page.evaluate(() => {
    const lab = window.lab.laboratorio
    lab.dibujar()
    const colores = lab.escena.getObjectByName('Tejas').instanceColor.array
    return {
      grano: Boolean(lab.escena.getObjectByName('Friso').material.map),
      variacion: colores.some((c, i) => c !== colores[i % 3]),
    }
  })
  expect(await muestra()).toEqual({ grano: true, variacion: false })
  await page.setViewportSize({ width: 960, height: 600 })
  await expect.poll(muestra).toEqual({ grano: true, variacion: true })
})
