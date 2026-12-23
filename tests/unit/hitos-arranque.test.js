import { afterEach, describe, expect, it, vi } from 'vitest'
import { pedirHitos } from '../../src/pedir-hitos.js'

// #672: el tope de 1946 dice si el servidor contesta. Lo que tarda la máquina en construir los edificios no
// cuenta: en un equipo lento, con todo bajado, la vista volvía a la época anterior.
const TOPE_MS = 1000
const plano = { ancho: 1, alto: 1, metro: 1, plaza: [0, 0] }

/** Un worker que no hace nada solo: el test le hace mandar cada mensaje. */
function trabajadorManual() {
  const t = {
    terminado: false,
    postMessage: vi.fn(),
    terminate() { t.terminado = true },
    contestar: (data) => t.onmessage({ data }),
  }
  return t
}

// (el último test importa el modelado entero: segundos en una máquina lenta)
describe('el tope de arranque del worker de los hitos', { timeout: 60_000 }, () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules() })

  it('si el worker empezó a construir, espera los datos aunque pasen del tope', async () => {
    // Arrange
    vi.useFakeTimers()
    const trabajador = trabajadorManual()
    const alFallar = vi.fn()
    const pedido = pedirHitos({ plano, soloSilencio: true, tope: TOPE_MS, crearTrabajador: () => trabajador })
    pedido.catch(alFallar)

    // Act
    trabajador.contestar({ empezo: true })
    await vi.advanceTimersByTimeAsync(TOPE_MS * 2)

    // Assert
    expect(alFallar).not.toHaveBeenCalled()
    expect(trabajador.terminado).toBe(false)
    trabajador.contestar({ datos: 'los edificios' })
    await expect(pedido).resolves.toBe('los edificios')
    expect(trabajador.terminado).toBe(true)
  })

  it('si el worker no llega a empezar, vence, lo termina y lo marca como los demás topes', async () => {
    vi.useFakeTimers()
    const trabajador = trabajadorManual()
    const fallo = pedirHitos({ plano, soloSilencio: true, tope: TOPE_MS, crearTrabajador: () => trabajador }).catch((e) => e)

    await vi.advanceTimersByTimeAsync(TOPE_MS)

    expect(await fallo).toMatchObject({ vencio: true, message: expect.stringContaining(`${TOPE_MS} ms`) })
    expect(trabajador.terminado).toBe(true)
  })

  it('con el hilo de la página ocupado, atiende el aviso del worker antes de vencer', async () => {
    // Arrange: el aviso llega después de tres turnos que ocupan, juntos, más que el tope
    const tope = 100
    const trabajador = trabajadorManual()
    const pedido = pedirHitos({ plano, soloSilencio: true, tope, crearTrabajador: () => trabajador })
    pedido.catch(() => {})
    const cuadro = () => new Promise((ok) => setTimeout(() => {
      const fin = performance.now() + tope * 0.6
      while (performance.now() < fin);
      ok()
    }, 0))

    // Act
    for (let i = 0; i < 3; i++) await cuadro()
    trabajador.contestar({ empezo: true })
    trabajador.contestar({ datos: 'los edificios' })

    // Assert
    await expect(pedido).resolves.toBe('los edificios')
  })

  it('un worker que empezó y no contesta nunca tampoco deja la espera sin fin', async () => {
    vi.useFakeTimers()
    const trabajador = trabajadorManual()
    const fallo = pedirHitos({ plano, soloSilencio: true, tope: TOPE_MS, crearTrabajador: () => trabajador }).catch((e) => e)

    trabajador.contestar({ empezo: true })
    await vi.advanceTimersByTimeAsync(TOPE_MS * 3)

    expect(await fallo).toMatchObject({ vencio: true })
    expect(trabajador.terminado).toBe(true)
  })

  it('al terminar no deja el reloj corriendo', async () => {
    vi.useFakeTimers()
    const trabajador = trabajadorManual()
    const pedido = pedirHitos({ plano, tope: TOPE_MS, crearTrabajador: () => trabajador })

    trabajador.contestar({ datos: 'los edificios' })
    await pedido
    await vi.advanceTimersByTimeAsync(0)

    expect(vi.getTimerCount()).toBe(0)
  })

  it('sin tope pedido espera lo que haga falta', async () => {
    vi.useFakeTimers()
    pedirHitos({ plano, crearTrabajador: trabajadorManual })
    expect(vi.getTimerCount()).toBe(0)
  })

  it('el worker avisa que empezó antes de construir', async () => {
    // Arrange
    const mensajes = []
    const self = { postMessage: (m) => mensajes.push(m) }
    vi.stubGlobal('self', self)
    await import('../../src/hitos-trabajador.js')

    // Act: un plano que no es el de los hitos contesta enseguida con su error
    self.onmessage({ data: { plano } })

    // Assert
    expect(mensajes).toEqual([{ empezo: true }, { error: expect.stringMatching(/hitos/) }])
  })
})
