import { test, expect } from '@playwright/test'

// #663 (fase 1): 1946 espera a El Silencio y a su entorno (plano/1946/crece.webp, los árboles) sin tope. Un pedido
// que no termina nunca dejaba la línea de tiempo marcando 1946 sobre la ciudad de la época anterior y retenía, sin aviso ni
// reintento, cualquier época que se eligiera después.
const CRECE_1946 = /\/plano\/1946\/crece\.(webp|png)(\?.*)?$/
// corto para no esperar el tope de verdad, y con holgura para que el reintento (el campo de 1946 entero, por la
// red del servidor de pruebas) llegue antes aun con la máquina cargada
const TOPE_MS = 8000
const epocaQueRige = (page) => page.evaluate(() => {
  const { uEpocaDe, uEpocaA } = window.lab.ciudad.U
  return [uEpocaDe.value, uEpocaA.value]
})

test('si el entorno de 1946 no responde, la línea de tiempo vuelve a la época anterior, sigue andando y deja reintentar', async ({ page }) => {
  test.setTimeout(test.info().timeout + 90_000) // un tope entero de espera, dos olas de época y el reintento
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  // el primer pedido queda retenido sin respuesta; los siguientes pasan
  let pedidos = 0
  const cortados = []
  page.on('requestfailed', (r) => { if (CRECE_1946.test(r.url())) cortados.push(r.failure()?.errorText) })
  await page.route(CRECE_1946, (ruta) => {
    pedidos += 1
    return pedidos > 1 ? ruta.fallback() : new Promise(() => {})
  })
  await page.goto(`/?capture&sinintro&espera1946=${TOPE_MS}`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)
  const boton = (año) => page.getByRole('button', { name: año, exact: true })

  // 1946 con su entorno retenido: se cancela al vencer el tope y sigue rigiendo, entera, la época de antes
  const anterior = await page.evaluate(() => window.lab.lineaDeTiempo.actual)
  expect(anterior).toBeLessThan(6)
  await boton('1946').click()
  await expect(page.locator('#epocas .pie')).toContainText('Puedes volver a elegirla', { timeout: TOPE_MS + 20_000 })
  await expect(page.locator(`#epocas button[data-indice="${anterior}"]`)).toHaveAttribute('aria-pressed', 'true')
  await expect(boton('1946')).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => window.lab.lineaDeTiempo.actual)).toBe(anterior)
  expect(await epocaQueRige(page)).toEqual([anterior, anterior])
  expect(pedidos).toBe(1)
  // el pedido que no contestaba se cortó: el reintento no queda esperando al mismo
  await expect.poll(() => cortados.length).toBe(1)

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
  expect(pedidos).toBeGreaterThanOrEqual(2)
  await expect(page.locator('#epocas .pie')).toContainText('1946')
  // cada pedido cortado fue uno que venció el tope; el que llegó no se cortó
  expect(cortados).toHaveLength(pedidos - 1)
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
