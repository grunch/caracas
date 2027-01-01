import { test, expect } from '@playwright/test'

// #663 (fase 1): 1946 espera a El Silencio y a su entorno (plano/1946/crece.webp, los árboles) sin tope. Un pedido
// que no termina nunca dejaba la línea de tiempo marcando 1946 sobre la ciudad de la época anterior y retenía, sin aviso ni
// reintento, cualquier época que se eligiera después.
const CRECE_1946 = /\/plano\/1946\/crece\.(webp|png)(\?.*)?$/
// corto para no esperar el tope de verdad, y con holgura para que el reintento (el campo de 1946 entero, por la
// red del servidor de pruebas) llegue antes aun con la máquina cargada
const TOPE_MS = 8000
// el plazo se cuenta en diez turnos del hilo (src/pedido-reintentable.js): si cada cuadro por software lo ocupa 6 s, como
// en los servidores más lentos de GitHub, el aviso sale al cabo de un minuto. Que con el hilo libre salga al
// vencer el tope lo comprueba tests/unit/pedido-reintentable.test.js
const AVISO_EN_UN_SERVIDOR_LENTO_MS = 90_000
// un reloj de la prueba con los mismos turnos que el plazo del sitio: cuenta igual en una máquina rápida que en una lenta
const TURNOS_DEL_PLAZO = 10
const TURNOS_DE_HOLGURA = 5
const contarTurnos = (page) => page.evaluate((ms) => {
  window.turnosDelAviso = 0
  const turno = () => {
    if (document.querySelector('#epocas .pie').textContent.includes('Puedes volver a elegirla')) return
    window.turnosDelAviso += 1
    setTimeout(turno, ms)
  }
  setTimeout(turno, ms)
}, TOPE_MS / TURNOS_DEL_PLAZO)
const epocaQueRige = (page) => page.evaluate(() => {
  const { uEpocaDe, uEpocaA } = window.lab.ciudad.U
  return [uEpocaDe.value, uEpocaA.value]
})

test('si el entorno de 1946 no responde, la línea de tiempo vuelve a la época anterior, sigue andando y deja reintentar', async ({ page }) => {
  test.setTimeout(test.info().timeout + 150_000) // un tope entero de espera, dos olas de época y el reintento
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  // el primer pedido queda retenido sin respuesta; los siguientes pasan
  const pedidos = []
  const resultado = new Map()
  page.on('requestfailed', (r) => { if (CRECE_1946.test(r.url())) resultado.set(r, 'cortado') })
  page.on('requestfinished', (r) => { if (CRECE_1946.test(r.url())) resultado.set(r, 'recibido') })
  await page.route(CRECE_1946, (ruta) => {
    pedidos.push(ruta.request())
    return pedidos.length > 1 ? ruta.fallback() : new Promise(() => {})
  })
  await page.goto(`/?capture&sinintro&espera1946=${TOPE_MS}`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)
  const boton = (año) => page.getByRole('button', { name: año, exact: true })

  // 1946 con su entorno retenido: se cancela al vencer el tope y sigue rigiendo, entera, la época de antes
  const anterior = await page.evaluate(() => window.lab.lineaDeTiempo.actual)
  expect(anterior).toBeLessThan(6)
  await contarTurnos(page)
  await boton('1946').click()
  await expect(page.locator('#epocas .pie')).toContainText('Puedes volver a elegirla', { timeout: AVISO_EN_UN_SERVIDOR_LENTO_MS })
  // y salió al vencer el tope que pide la página, no un múltiplo
  expect(await page.evaluate(() => window.turnosDelAviso)).toBeLessThanOrEqual(TURNOS_DEL_PLAZO + TURNOS_DE_HOLGURA)
  await expect(page.locator(`#epocas button[data-indice="${anterior}"]`)).toHaveAttribute('aria-pressed', 'true')
  await expect(boton('1946')).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => window.lab.lineaDeTiempo.actual)).toBe(anterior)
  expect(await epocaQueRige(page)).toEqual([anterior, anterior])
  expect(pedidos).toHaveLength(1)
  // el pedido que no contestaba se cortó: el reintento no queda esperando al mismo
  await expect.poll(() => resultado.get(pedidos[0])).toBe('cortado')

  // la siguiente elección no queda retenida detrás del pedido que no termina
  await boton('1843').click()
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 2 && window.lab.ciudad.U.uOlaEpoca.value >= 9000)

  // el reintento pide el entorno de nuevo y esta vez 1946 llega (con la máquina muy cargada el campo entero puede
  // pasarse del tope corto de esta prueba: entonces vuelve el aviso y se elige de nuevo, como haría una persona)
  const llego = () => page.evaluate(() => {
    const { uEpocaA, uOlaEpoca } = window.lab.ciudad.U
    return Boolean(window.lab.hitosSilencio) && uEpocaA.value === 6 && uOlaEpoca.value >= 9000
  })
  await boton('1946').click()
  await expect(async () => {
    if (await llego()) return
    if ((await page.locator('#epocas .pie').textContent()).includes('Puedes volver a elegirla')) await boton('1946').click()
    throw new Error('1946 todavía no llegó')
  }).toPass({ timeout: 90_000 })
  expect(pedidos.length).toBeGreaterThanOrEqual(2)
  await expect(page.locator('#epocas .pie')).toContainText('1946')
  // En un reintento puede llegar el campo y vencer la espera de los árboles.
  // Ningún pedido puede quedar colgado y el último tiene que haber llegado.
  await expect.poll(() => pedidos.every((r) => resultado.has(r))).toBe(true)
  expect(resultado.get(pedidos.at(-1))).toBe('recibido')
  expect(errores).toEqual([])
  await page.unrouteAll({ behavior: 'ignoreErrors' })
})

test('si el entorno de 1946 tarda menos que el tope, 1946 llega sin aviso de error', async ({ page }) => {
  let pedidos = 0
  await page.route(CRECE_1946, async (ruta) => {
    pedidos += 1
    await new Promise((ok) => setTimeout(ok, 1000))
    await ruta.fallback()
  })
  await page.goto('/?capture&sinintro&espera1946=30000')
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)

  await page.getByRole('button', { name: '1946', exact: true }).click()

  await page.waitForFunction(() => window.lab.hitosSilencio && window.lab.ciudad.U.uEpocaA.value === 6)
  await expect(page.locator('#epocas .pie')).not.toContainText('No se pudo cargar')
  expect(pedidos).toBe(1)
})

test('si el worker ya empezó a construir El Silencio y tarda más que el tope, 1946 llega igual', async ({ page }) => {
  // #672: en una máquina lenta, con todo bajado, construir los edificios pasaba del tope y el sitio volvía a la época
  // anterior como si el servidor no contestara. Aquí la respuesta del worker con los edificios se retrasa más que el tope
  // (más holgado que TOPE_MS: aquí la red tiene que llegar a tiempo también en un servidor lento)
  const tope = 15000
  await page.addInitScript((espera) => {
    window.Worker = class extends Worker {
      set onmessage(atender) {
        super.onmessage = (evento) => {
          if (window.demorarHitos && evento.data.datos) setTimeout(() => atender.call(this, evento), espera)
          else atender.call(this, evento)
        }
      }
    }
  }, tope + 4000)
  await page.goto(`/?capture&sinintro&espera1946=${tope}`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)
  await page.evaluate(() => { window.demorarHitos = true })

  await page.getByRole('button', { name: '1946', exact: true }).click()

  await page.waitForFunction(() => window.lab.hitosSilencio && window.lab.ciudad.U.uEpocaA.value === 6
    || document.querySelector('#epocas .pie').textContent.includes('Puedes volver a elegirla'))
  await expect(page.locator('#epocas .pie')).not.toContainText('No se pudo cargar')
  expect(await page.evaluate(() => window.lab.ciudad.U.uEpocaA.value)).toBe(6)
})

test('si los cuadros ocupan el hilo más que el tope, lo que ya llegó por la red se atiende y 1946 llega', async ({ page }) => {
  // #672: en un servidor lento de GitHub cada cuadro por software ocupaba el hilo 6 s. La red contestaba enseguida, pero
  // el entorno de 1946 necesita varios turnos del hilo y su plazo de reloj vencía antes. Aquí cada cuadro lo ocupa medio tope
  const tope = 6000
  await page.addInitScript((ms) => {
    const cuadro = () => {
      const fin = performance.now() + (window.ocuparHilo ? ms : 0)
      while (performance.now() < fin);
      requestAnimationFrame(cuadro)
    }
    requestAnimationFrame(cuadro)
  }, tope / 2)
  const avisos = []
  page.on('console', (m) => { if (m.text().startsWith('época:')) avisos.push(m.text()) })
  await page.goto(`/?capture&sinintro&liviano&sombras=0&espera1946=${tope}`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)

  await page.evaluate(() => { window.ocuparHilo = true; window.lab.lineaDeTiempo.elegir(6) })

  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 6
    || document.querySelector('#epocas .pie').textContent.includes('Puedes volver a elegirla'))
  expect(avisos).toEqual([])
  expect(await page.evaluate(() => window.lab.ciudad.U.uEpocaA.value)).toBe(6)
})

test('el detalle lejano se pide recién en 1946 y si falla queda El Silencio entero', async ({ page }) => {
  let pedidos = 0
  let en1946 = false
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  await page.route(/\/src\/hitos\/detalle\.js(?:\?.*)?$/, ruta => {
    pedidos++
    return en1946 ? ruta.abort() : ruta.continue()
  })
  await page.goto('/?capture&sinintro&liviano&sombras=0&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)
  expect(pedidos).toBe(0)
  en1946 = true
  const aviso = page.waitForEvent('console', m => m.text().startsWith('el silencio de lejos:'))
  await page.evaluate(() => window.lab.lineaDeTiempo.elegir(6))
  await aviso
  await page.waitForFunction(() => window.lab.hitosSilencio?.visible && window.lab.hitosSilencio.cuenta.vivos > 0)
  expect(pedidos).toBe(1)
  expect((await epocaQueRige(page))[1]).toBe(6)
  expect(await page.evaluate(() => window.lab.hitosSilencioLejos)).toBeNull()
  expect(errores).toEqual([])
})
