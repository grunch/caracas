import { describe, it, expect, vi, afterEach } from 'vitest'
import { conTope, crearPedidoReintentable, urlCancelable } from '../../src/pedido-reintentable.js'

/** Una promesa que se resuelve o se rechaza a mano. */
function retenida() {
  let resolver, rechazar
  const promesa = new Promise((ok, mal) => { resolver = ok; rechazar = mal })
  return { promesa, resolver, rechazar }
}

describe('conTope', () => {
  afterEach(() => vi.useRealTimers())

  it('entrega el valor de la promesa que termina antes del tope', async () => {
    await expect(conTope(Promise.resolve('listo'), 1000, 'tarde')).resolves.toBe('listo')
  })

  it('rechaza con el mensaje dado cuando la promesa no termina a tiempo', async () => {
    vi.useFakeTimers()
    const resultado = conTope(new Promise(() => {}), 1000, 'no respondió')
    const esperado = expect(resultado).rejects.toThrow('no respondió')
    await vi.advanceTimersByTimeAsync(1000)
    await esperado
  })

  it('marca el error del tope para distinguirlo del fallo del pedido', async () => {
    vi.useFakeTimers()
    const vencido = conTope(new Promise(() => {}), 50, 'tarde').catch((e) => e)
    await vi.advanceTimersByTimeAsync(50)
    const propio = await conTope(Promise.reject(new Error('404')), 50, 'tarde').catch((e) => e)

    expect((await vencido).vencio).toBe(true)
    expect(propio.vencio).toBeUndefined()
  })

  it('no rechaza antes de que venza el tope', async () => {
    vi.useFakeTimers()
    const pedido = retenida()
    const alFallar = vi.fn()
    const resultado = conTope(pedido.promesa, 1000, 'tarde')
    resultado.catch(alFallar)
    await vi.advanceTimersByTimeAsync(999)
    expect(alFallar).not.toHaveBeenCalled()
    pedido.resolver('a tiempo')
    await expect(resultado).resolves.toBe('a tiempo')
  })

  it('con el hilo ocupado por cuadros lentos, atiende lo que ya llegó antes de vencer (#672)', async () => {
    // Arrange: cada turno ocupa el hilo más de la mitad del tope, y la respuesta necesita cuatro
    const TOPE_MS = 100
    const ocupar = (ms) => { const fin = performance.now() + ms; while (performance.now() < fin); }
    const turno = () => new Promise((ok) => setTimeout(() => { ocupar(TOPE_MS * 0.6); ok() }, 0))
    const respuesta = async () => { for (let i = 0; i < 4; i++) await turno(); return 'llegó' }

    // Act + Assert
    await expect(conTope(respuesta(), TOPE_MS, 'tarde')).resolves.toBe('llegó')
  })

  it('propaga el error de la promesa y no deja el reloj corriendo', async () => {
    vi.useFakeTimers()
    await expect(conTope(Promise.reject(new Error('404')), 1000, 'tarde')).rejects.toThrow('404')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('no deja el reloj corriendo cuando la promesa termina bien', async () => {
    vi.useFakeTimers()
    await conTope(Promise.resolve(1), 1000, 'tarde')
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('crearPedidoReintentable', () => {
  it('lanza una sola vez mientras el intento sigue pendiente', () => {
    const lanzar = vi.fn(() => new Promise(() => {}))
    const pedido = crearPedidoReintentable(lanzar)

    const primera = pedido.pedir()
    const segunda = pedido.pedir()

    expect(lanzar).toHaveBeenCalledTimes(1)
    expect(segunda).toBe(primera)
  })

  it('no vuelve a lanzar lo que ya llegó, ni aunque lo abandonen después', async () => {
    const lanzar = vi.fn(() => Promise.resolve('datos'))
    const pedido = crearPedidoReintentable(lanzar)

    await expect(pedido.pedir()).resolves.toBe('datos')
    pedido.abandonar()

    await expect(pedido.pedir()).resolves.toBe('datos')
    expect(lanzar).toHaveBeenCalledTimes(1)
  })

  it('vuelve a lanzar después de un fallo', async () => {
    const lanzar = vi.fn()
      .mockImplementationOnce(() => Promise.reject(new Error('falló')))
      .mockImplementationOnce(() => Promise.resolve('datos'))
    const pedido = crearPedidoReintentable(lanzar)

    await expect(pedido.pedir()).rejects.toThrow('falló')

    await expect(pedido.pedir()).resolves.toBe('datos')
    expect(lanzar).toHaveBeenCalledTimes(2)
  })

  it('vuelve a lanzar cuando abandonan un intento que no terminaba', () => {
    const lanzar = vi.fn(() => new Promise(() => {}))
    const pedido = crearPedidoReintentable(lanzar)

    const primera = pedido.pedir()
    pedido.abandonar()
    const segunda = pedido.pedir()

    expect(lanzar).toHaveBeenCalledTimes(2)
    expect(segunda).not.toBe(primera)
  })

  it('le dice al intento abandonado que su resultado ya no sirve, y al nuevo que el suyo sí', async () => {
    const intentos = []
    const instalados = []
    const pedido = crearPedidoReintentable((señal) => {
      const r = retenida()
      intentos.push(r)
      return r.promesa.then((v) => { if (!señal.aborted) instalados.push(v) })
    })

    pedido.pedir()
    pedido.abandonar()
    const reintento = pedido.pedir()
    intentos[0].resolver('viejo') // el pedido retenido contesta tarde, con el reintento ya en marcha
    intentos[1].resolver('nuevo')
    await reintento

    expect(instalados).toEqual(['nuevo'])
  })

  it('descarta también el resultado tardío de un intento abandonado sin reintento', async () => {
    const r = retenida()
    const instalados = []
    const pedido = crearPedidoReintentable((señal) => r.promesa.then((v) => { if (!señal.aborted) instalados.push(v) }))

    const abandonado = pedido.pedir()
    pedido.abandonar()
    r.resolver('tarde')
    await abandonado

    expect(instalados).toEqual([])
  })

  it('el fallo tardío de un intento abandonado no tumba el reintento en marcha', async () => {
    const intentos = []
    const lanzar = vi.fn(() => { const r = retenida(); intentos.push(r); return r.promesa })
    const pedido = crearPedidoReintentable(lanzar)

    const abandonado = pedido.pedir()
    pedido.abandonar()
    const reintento = pedido.pedir()
    intentos[0].rechazar(new Error('tarde y mal'))
    await expect(abandonado).rejects.toThrow('tarde y mal')

    expect(pedido.pedir()).toBe(reintento)
    expect(lanzar).toHaveBeenCalledTimes(2)
  })

  it('un lanzamiento que falla al llamarlo cuenta como intento fallido y se puede repetir', async () => {
    const lanzar = vi.fn()
      .mockImplementationOnce(() => { throw new Error('ni arrancó') })
      .mockImplementationOnce(() => Promise.resolve('datos'))
    const pedido = crearPedidoReintentable(lanzar)

    await expect(pedido.pedir()).rejects.toThrow('ni arrancó')

    await expect(pedido.pedir()).resolves.toBe('datos')
  })

  it('abandonar aborta la señal del intento pendiente, para cortar sus pedidos de red', () => {
    const señales = []
    const pedido = crearPedidoReintentable((señal) => { señales.push(señal); return new Promise(() => {}) })

    pedido.pedir()
    pedido.abandonar()
    pedido.pedir()

    expect(señales.map((s) => s.aborted)).toEqual([true, false])
  })

  it('no aborta la señal de lo que ya llegó', async () => {
    let suSeñal
    const pedido = crearPedidoReintentable((señal) => { suSeñal = señal; return Promise.resolve('datos') })

    await pedido.pedir()
    pedido.abandonar()

    expect(suSeñal.aborted).toBe(false)
  })

  it('abandonar sin ningún pedido no hace nada', () => {
    const lanzar = vi.fn(() => Promise.resolve())
    const pedido = crearPedidoReintentable(lanzar)

    expect(() => pedido.abandonar()).not.toThrow()
    expect(lanzar).not.toHaveBeenCalled()
  })
})

describe('urlCancelable', () => {
  it('pide con la señal dada y entrega la URL del blob recibido', async () => {
    const blob = { tipo: 'blob de prueba' }
    const pedir = vi.fn(() => Promise.resolve({ ok: true, blob: () => Promise.resolve(blob) }))
    const crearUrl = vi.fn(() => 'blob:prueba')
    const señal = new AbortController().signal

    const url = await urlCancelable('plano/1946/crece.webp', señal, { pedir, crearUrl })

    expect(url).toBe('blob:prueba')
    expect(pedir).toHaveBeenCalledWith('plano/1946/crece.webp', { signal: señal })
    expect(crearUrl).toHaveBeenCalledWith(blob)
  })

  it('rechaza con la ruta y el estado cuando el servidor no la tiene', async () => {
    const pedir = () => Promise.resolve({ ok: false, status: 404 })

    await expect(urlCancelable('plano/1946/crece.webp', null, { pedir })).rejects.toThrow('plano/1946/crece.webp: 404')
  })

  it('rechaza cuando abortan el pedido', async () => {
    const control = new AbortController()
    const pedir = (_, { signal }) => new Promise((_ok, mal) => signal.addEventListener('abort', () => mal(signal.reason)))

    const resultado = urlCancelable('plano/1946/crece.webp', control.signal, { pedir })
    control.abort()

    await expect(resultado).rejects.toThrow()
  })
})
