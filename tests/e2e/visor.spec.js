import { test, expect } from '@playwright/test'
import { hayDato } from './datos.js'
import { decodificarArboles } from '../../src/arboles.js'
import { HITOS_CON_HUELLAS } from '../../src/hitos/huellas.js'
import { suprimirArbolesDeHitos } from '../../src/hitos/suprimir-arboles.js'

// Pedir cuadros también con la cámara en reposo. Cuenta dibujos del visor,
// no el tiempo que tardó en ejecutarse el código en la máquina de CI.
async function dibujar(page, cantidad) {
  const frame = await page.evaluate(n => {
    const { renderer, pedirCuadro } = window.lab
    pedirCuadro(n + 1)
    return renderer.info.render.frame
  }, cantidad)
  await page.waitForFunction(([inicio, n]) => window.lab.renderer.info.render.frame >= inicio + n, [frame, cantidad])
}

test('el visor arranca y expone window.lab', async ({ page }) => {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  await expect(page.locator('body')).toHaveClass(/listo/)
  expect(errores).toEqual([])
})

test('no hay botón para levantar o acostar la ciudad, ni Espacio lo hace: se levanta sola al abrir la página', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.waitForFunction(() => window.lab.casasListas === true)
  await expect(page.locator('#alzar')).toHaveCount(0)
  await expect(page.locator('#botones')).not.toContainText(/Levantar|Acostar/)
  await page.locator('canvas').click({ position: { x: 20, y: 20 } })
  await page.keyboard.press('Space')
  await dibujar(page, 2)
  expect(await page.evaluate(() => window.lab.ciudad.U.uOla.value)).toBe(0) // ?sinintro empieza quieta y sigue así
})

test('la C alterna entre tinta y color', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const boton = page.locator('#color')
  await page.keyboard.press('KeyC')
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1)
  await boton.click()
  await expect(boton).toHaveAttribute('aria-pressed', 'false')
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 0)
})

test('al prender el color se pide la máscara de rótulos del plano, y sin ella el color anda igual', async ({ page }) => {
  // se baja al prender el color o, si hay línea de tiempo (la muestra de datos del CI), ya al arrancar: se escucha
  // desde antes de abrir la página
  const pedido = page.waitForRequest((r) => /\/plano\/rotulos(-2k)?\.webp$/.test(new URL(r.url()).pathname))
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  await page.keyboard.press('KeyC')
  await pedido
  // la ciudad de demostración de CI no trae la máscara: queda la de respaldo o la real, nunca nada
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1)
  expect(await page.evaluate(() => window.lab.ciudad.U.uRotulos.value?.isTexture === true)).toBe(true)
})

// Solo interacción. Los cambios de modo, shaders, medidas, transiciones y diseño
// adaptable se siguen comprobando con su configuración original (#672).
test.describe('interacción por teclado', () => {
  test.use({ viewport: { width: 800, height: 600 }, reducedMotion: 'reduce' })

  test('Espacio sobre un botón con foco activa ese botón, no levanta la ciudad', async ({ page }) => {
    await page.goto('/?sinintro&liviano&sombras=0')
    await page.waitForFunction(() => window.lab?.ready === true)
    await page.locator('#color').focus()
    await page.keyboard.press('Space')
    await expect(page.locator('#color')).toHaveAttribute('aria-pressed', 'true')
    expect(await page.evaluate(() => window.lab.ciudad.U.uOla.value)).toBe(0)
  })

  test('la H no hace nada con el foco en un botón', async ({ page }) => {
    await page.goto('/?sinintro&liviano&sombras=0')
    await page.waitForFunction(() => window.lab?.ready === true)
    await page.locator('#color').focus()
    await page.keyboard.press('KeyH')
    await expect(page.locator('#hoy')).toHaveAttribute('aria-pressed', 'false')
  })

  test('con lo de hoy, los nombres de las calles se dibujan sobre la vista y se borran al apagarlo', async ({ page }) => {
    await page.goto('/?sinintro&liviano&sombras=0')
    await page.waitForFunction(() => window.lab?.ready === true)
    const hay = await hayDato(page, 'datos/calles.bin', 'octet-stream')
    test.skip(!hay, 'sin datos/calles.bin (dato pesado fuera de git)')
    await page.evaluate(() => window.lab.cam.jump({ x: 0, z: 0, dist: 1200, yaw: 0, pitch: 1.3 }))
    await page.keyboard.press('KeyH')
    await page.waitForFunction(() => window.lab.calles?.cuantas > 0, null, { timeout: 60000 })
    await expect(page.locator('#calles')).toHaveCSS('pointer-events', 'none')
    await page.keyboard.press('KeyH')
    await page.waitForFunction(() => window.lab.calles.cuantas === 0, null, { timeout: 60000 })
  })
})

test('la H prende y apaga lo de hoy: botón, leyenda y estampa', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const boton = page.locator('#hoy')
  const leyenda = page.locator('#leyenda')
  await expect(boton).toHaveAttribute('aria-pressed', 'false')
  await expect(leyenda).toBeHidden()
  await page.keyboard.press('KeyH')
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  await expect(leyenda).toBeVisible()
  await expect(leyenda.getByRole('link', { name: /OpenStreetMap/ })).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright')
  await page.waitForFunction(() => window.lab.ciudad.U.uHoy.value === 1)
  await boton.click()
  await expect(boton).toHaveAttribute('aria-pressed', 'false')
  await expect(leyenda).toBeHidden()
  await page.waitForFunction(() => window.lab.ciudad.U.uHoy.value === 0)
})

test('lo de hoy baja su textura de lejos la primera vez que se prende', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const hay = await hayDato(page, 'plano/hoy-lejos.webp', 'image/webp')
  test.skip(!hay, 'sin plano/hoy-lejos.webp (dato pesado fuera de git)')
  await page.keyboard.press('KeyH')
  await page.waitForFunction(() => window.lab.ciudad.U.tHoyLejos.value.image?.width === 2048, null, { timeout: 30000 })
})

test('de cerca carga las teselas finas que rodean lo que se mira', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  // laminas.json está en el repo, las teselas no (datos fuera de git): sin la primera, no hay qué probar
  const hay = await hayDato(page, 'plano/f/0-0.webp', 'image/webp')
  test.skip(!hay, 'sin teselas en plano/f/ (datos fuera del repo)')
  // lab.ready no espera a laminas.json: sin el controlador creado, la caché vacía de abajo no probaría nada
  await page.waitForFunction(() => window.lab.teselas != null, null, { timeout: 30000 })
  // La tinta usa la hoja a cualquier época. En color estable de 1772 el suelo omite el dibujo de 1936.
  await page.locator('#color').click()
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1)
  await page.evaluate(() => window.lab.cam.jump({ x: 0, z: 0, dist: 600 }))
  await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))))
  expect(await page.evaluate(() => window.lab.teselas.cargadas)).toEqual([])
  await page.locator('#color').click()
  await page.waitForFunction(() => window.lab.teselas?.cargadas.length >= 4, null, { timeout: 30000 })
  await page.waitForFunction(() => window.lab.ciudad.U.uFinoOn.value.some((v) => v === 1), null, { timeout: 30000 })
})

test('la línea de tiempo arranca en la primera época y lleva la ciudad a la elegida', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const hay = await hayDato(page, 'datos/crece.json', 'json')
  test.skip(!hay, 'sin datos/crece.json (datos fuera del repo)')
  const botones = page.locator('#epocas .años button:not(.andar)')
  await expect(botones.first()).toHaveAttribute('aria-pressed', 'true')
  const n = await botones.count()
  await botones.nth(n - 1).click()
  await expect(botones.nth(n - 1)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#epocas .pie')).toContainText(await botones.nth(n - 1).textContent())
  // la época de destino se fija y la ola arranca (cuánto tarda en llegar depende de la velocidad del render)
  // (los botones llevan el índice de época de crece.json: la 0, 1578, no se muestra)
  const ultima = Number(await botones.nth(n - 1).getAttribute('data-indice'))
  expect(await botones.first().textContent()).toBe('1772')
  await page.waitForFunction((k) => window.lab.ciudad.U.uEpocaA.value === k && window.lab.ciudad.U.uOlaEpoca.value > 0, ultima, { timeout: 20000 })
})

test('al elegir 1843 la hoja recibe el plano de Jesurún calzado: la ola va hacia su textura', async ({ page }) => {
  await page.goto('/?sinintro&planos')
  await page.waitForFunction(() => window.lab?.ready === true)
  const hay = (await hayDato(page, 'datos/crece.json', 'json')) && (await hayDato(page, 'plano/1843/chico.webp', 'image/webp'))
  test.skip(!hay, 'sin crece.json o sin los planos de época (datos fuera del repo)')
  await page.locator('#epocas .años button', { hasText: '1843' }).click()
  // la ola arranca cuando llegó el plano (o a los 2,5 s, con 1936): la ranura "a" apunta a la textura de 1843
  await page.waitForFunction(() => {
    const { uPlanoA, uEpocaA } = window.lab.ciudad.U
    return uEpocaA.value === 2 && /plano\/1843\//.test(uPlanoA.value.image?.src ?? '')
  }, null, { timeout: 30000 })
  expect(await page.evaluate(() => window.lab.planos.cargados)).toContain(1843)
  const rect = await page.evaluate(() => window.lab.ciudad.U.uPlanoARect.value.toArray())
  expect(rect[0]).toBeGreaterThan(0)
  expect(rect[2]).toBeLessThan(1)
})

test('el relieve se hincha con la ola: acostado es liso, levantado aparece el Ávila', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const hay = await page.waitForFunction(() => window.lab.relieve, null, { timeout: 10000 }).then(() => true, () => false)
  test.skip(!hay, 'sin datos/relieve.bin (dato pesado fuera de git)')
  const AVILA = { x: 1500, z: -2800 } // ladera sur del Ávila, al norte de la plaza
  expect(await page.evaluate(({ x, z }) => window.lab.sueloEn(x, z), AVILA)).toBe(0)
  expect(await page.evaluate(({ x, z }) => window.lab.relieve.alturaEn(x, z), AVILA)).toBeGreaterThan(300)
  await page.evaluate(() => window.lab.levantar(true))
  // la ola tarda 5 s en un equipo normal; con render por software y la máquina cargada, bastante más
  await page.waitForFunction(({ x, z }) => window.lab.sueloEn(x, z) > 300, AVILA, { timeout: 60000 })
  // la cámara mira al suelo: su objetivo va a la altura del terreno
  await expect.poll(() => page.evaluate(() => {
    const { cam, sueloEn } = window.lab
    return Math.abs(cam.goal.y - sueloEn(cam.goal.x, cam.goal.z))
  }), { timeout: 5000 }).toBeLessThan(1)
})

test('los árboles llegan después de la ciudad: mallas instanciadas que suman un árbol por tramo de vida', async ({ page }) => {
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const hay = await hayDato(page, 'datos/arboles.bin', 'octet-stream')
  test.skip(!hay, 'sin datos/arboles.bin (dato pesado fuera del repo)')
  const crudos = await page.evaluate(async () => [...new Uint8Array(await (await fetch('datos/arboles.bin')).arrayBuffer())])
  const bytes = Uint8Array.from(crudos).buffer
  await page.waitForFunction(() => window.lab.arboles, null, { timeout: 60000 })
  const malla = await page.evaluate(() => {
    const m = window.lab.arboles
    const grupos = m.userData.grupos
    return {
      // cada grupo, dos mallas instanciadas (de cerca y de lejos) con los mismos árboles
      instanciadas: grupos.every((g) => g.cerca.isInstancedMesh && g.lejos.isInstancedMesh && g.cerca.count === g.cuantos && g.lejos.count === g.cuantos),
      count: m.count, suma: grupos.reduce((s, g) => s + g.cuantos, 0), enEscena: m.parent === window.lab.scene,
      mismoColor: m.material.uniforms.uColor === window.lab.ciudad.U.uColor,
    }
  })
  // un árbol que tapa un hito solo en algunas épocas va en dos tramos (src/hitos/suprimir-arboles.js): se cuentan los del dato
  // ya partidos, no los registros del archivo
  const { n } = suprimirArbolesDeHitos(decodificarArboles(bytes), HITOS_CON_HUELLAS)
  expect(n).toBeGreaterThanOrEqual(bytes.byteLength / 8)
  expect(malla).toEqual({ instanciadas: true, count: n, suma: n, enEscena: true, mismoColor: true })
})

test('el material de la ciudad compila con las fachadas, en tinta y en color', async ({ page }) => {
  const errores = []
  page.on('console', (m) => { if (m.type() === 'error' && /shader|WebGLProgram|GLSL/i.test(m.text())) errores.push(m.text()) })
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const dosCuadros = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  if (await hayDato(page, 'datos/ciudad.pak', 'octet-stream')) {
    // con la ciudad: sus paredes traen dónde está cada punto de la pared (aPared) y sus techos, el faldón (aTecho)
    await page.waitForFunction(() => window.lab.casasListas && window.lab.casas.baldosas.every(({ malla }) =>
      malla.geometry.attributes.aPared.itemSize === 3 && malla.geometry.attributes.aTecho.itemSize === 3), null, { timeout: 60000 })
  }
  await page.evaluate(() => window.lab.pedirCuadro(4))
  await dosCuadros()
  await page.evaluate(() => window.lab.alternarColor(true))
  await page.waitForFunction(() => window.lab.ciudad.U.uColor.value === 1)
  await dosCuadros()
  expect(errores).toEqual([])
})

test('sin ?planos carga el índice para1946 pero no pega hojas antiguas al abrir', async ({ page }) => {
  const pedidos = []
  page.on('request', (r) => pedidos.push(r.url()))
  await page.goto('/?sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  // El índice se pide incluso sin crece.json. En ese caso no hay línea
  // de tiempo, pero se deben comprobar igual las solicitudes de planos.
  if (await hayDato(page, 'datos/crece.json', 'json')) {
    await page.waitForFunction(() => window.lab.lineaDeTiempo)
  }
  await dibujar(page, 2)
  expect(pedidos.filter((u) => u.includes('plano/epocas.json'))).toHaveLength(1)
  expect(pedidos.filter((u) => /plano\/(1772|1843|1889|1911|1946)\/.*\.webp/.test(u))).toEqual([])
})

// a 800 px, con la ciudad levantada, la barra tiene cinco botones (los modos, bajo «Recorrer», y sin el de levantar
// la ciudad; antes eran ocho): por encima
// de 640 px no partía en filas y su borde derecho fijo dejaba los de la izquierda fuera de la ventana (o los
// apretaba hasta partirles el texto); con lo de hoy prendido, la leyenda queda encima de la barra
for (const ancho of [700, 800]) {
  test(`a ${ancho} px con la ciudad levantada, todos los botones de abajo quedan dentro de la ventana`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 600 })
    await page.goto('/?sinintro')
    await page.waitForFunction(() => window.lab?.ready === true)
    await page.evaluate(() => window.lab.levantar(true))
    await page.locator('#hoy').click()
    await expect(page.locator('#leyenda')).toBeVisible()
    const cajas = await page.locator('#botones .panel:visible').evaluateAll((bs) => bs.map((b) => {
      const r = b.getBoundingClientRect()
      return { id: b.id, izq: r.left, der: r.right, arriba: r.top, abajo: r.bottom, alto: r.height }
    }))
    expect(cajas.length).toBeGreaterThanOrEqual(5)
    for (const c of cajas) {
      expect(c.izq, c.id).toBeGreaterThanOrEqual(0)
      expect(c.der, c.id).toBeLessThanOrEqual(ancho)
      expect(c.arriba, c.id).toBeGreaterThanOrEqual(0)
      expect(c.abajo, c.id).toBeLessThanOrEqual(600)
      expect(c.alto, `${c.id}: el texto en una sola línea`).toBeLessThan(50)
    }
    const leyenda = await page.locator('#leyenda').evaluate((l) => l.getBoundingClientRect().bottom)
    expect(leyenda).toBeLessThanOrEqual(Math.min(...cajas.map((c) => c.arriba)))
  })
}

// la vitrina gira sola alrededor del edificio hasta la primera interacción; el teclado también la detiene
test('en la vitrina, mover la vista con el teclado detiene el giro', async ({ page }) => {
  await page.goto('/?vitrina&sinintro')
  await page.waitForFunction(() => window.lab?.ready === true)
  const id = await page.evaluate(() => window.lab.marcasDelMapa[0].id)
  await page.evaluate((id) => window.postMessage({ vitrina: { ir: id } }, location.origin), id)
  const yaw = () => page.evaluate(() => window.lab.cam.goal.yaw)
  // gira solo
  const antes = await yaw()
  await expect.poll(yaw, { timeout: 10000 }).not.toBe(antes)
  await page.keyboard.press('ArrowLeft')
  await dibujar(page, 1)
  const quieto = await yaw()
  await dibujar(page, 4)
  expect(await yaw()).toBe(quieto)
})
