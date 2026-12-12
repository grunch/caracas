import { test, expect } from '@playwright/test'

// #663 (fase 1): 1946 espera a El Silencio y a su entorno (plano/1946/crece.webp, los árboles) sin tope. Un pedido
// que no termina nunca dejaba la línea de tiempo marcando 1946 sobre la ciudad de 1936 y retenía, sin aviso ni
// reintento, cualquier época que se eligiera después.
const CRECE_1946 = /\/plano\/1946\/crece\.(webp|png)(\?.*)?$/
const TOPE_MS = 1500
const epocaQueRige = (page) => page.evaluate(() => {
  const { uEpocaDe, uEpocaA } = window.lab.ciudad.U
  return [uEpocaDe.value, uEpocaA.value]
})

test('si el entorno de 1946 no responde, la línea de tiempo vuelve a 1936, sigue andando y deja reintentar', async ({ page }) => {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  // el primer pedido queda retenido sin respuesta; los siguientes pasan
  let soltar
  const retenido = new Promise((ok) => { soltar = ok })
  let pedidos = 0
  let tardio = null
  await page.route(CRECE_1946, async (ruta) => {
    pedidos += 1
    if (pedidos > 1) return ruta.fallback()
    await retenido
    tardio = ruta.fallback()
  })
  await page.goto(`/?capture&sinintro&espera1946=${TOPE_MS}`)
  await page.waitForFunction(() => window.lab?.ready && window.lab.lineaDeTiempo)
  const boton = (año) => page.getByRole('button', { name: año, exact: true })

  // 1946 con su entorno retenido: se cancela al vencer el tope y rige 1936, entero
  await boton('1946').click()
  await expect(page.locator('#epocas .pie')).toContainText('Puedes volver a elegirla', { timeout: 20_000 })
  await expect(boton('1936')).toHaveAttribute('aria-pressed', 'true')
  await expect(boton('1946')).toHaveAttribute('aria-pressed', 'false')
  expect(await epocaQueRige(page)).toEqual([5, 5])
  expect(pedidos).toBe(1)

  // la siguiente elección no queda retenida detrás del pedido que no termina
  await boton('1843').click()
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 2 && window.lab.ciudad.U.uOlaEpoca.value >= 9000)
  await boton('1936').click()
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 5 && window.lab.ciudad.U.uOlaEpoca.value >= 9000)

  // el reintento pide el entorno de nuevo y esta vez 1946 llega
  await boton('1946').click()
  await page.waitForFunction(() => window.lab.hitosSilencio && window.lab.ciudad.U.uEpocaA.value === 6 && window.lab.ciudad.U.uOlaEpoca.value >= 9000)
  expect(pedidos).toBe(2)
  await expect(page.locator('#epocas .pie')).toContainText('1946')

  // el pedido retenido contesta tarde: su resultado se descarta, no se suma un segundo juego de árboles de 1946
  const enEscena = () => page.evaluate(() => window.lab.scene.children.length)
  const antes = await enEscena()
  soltar()
  await expect.poll(() => tardio).not.toBeNull()
  await tardio
  await page.waitForTimeout(1500)
  expect(await enEscena()).toBe(antes)
  expect(await epocaQueRige(page)).toEqual([6, 6])
  expect(errores).toEqual([])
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
