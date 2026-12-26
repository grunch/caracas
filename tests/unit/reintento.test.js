// Un pedido que se guarda mientras sale bien y se olvida si falla (#543): las huellas de los hitos se piden una vez
// al arrancar, pero si ese import() falla, el siguiente intento (otra vez 1946, por ejemplo) tiene que volver a pedirlas.
import { describe, expect, test } from 'vitest'
import { conInsistencia, conReintento, ESPERAS_MS } from '../../src/reintento.js'

describe('conReintento', () => {
  test('pide una sola vez mientras el pedido no falla', async () => {
    // Arrange
    let pedidos = 0
    const pedir = conReintento(() => { pedidos++; return Promise.resolve('dato') })

    // Act
    const [a, b] = await Promise.all([pedir(), pedir()])
    const c = await pedir()

    // Assert
    expect([a, b, c]).toEqual(['dato', 'dato', 'dato'])
    expect(pedidos).toBe(1)
  })

  test('si el pedido falla, el siguiente llamado vuelve a pedir', async () => {
    // Arrange
    let pedidos = 0
    const pedir = conReintento(() => { pedidos++; return pedidos === 1 ? Promise.reject(new Error('sin red')) : Promise.resolve('dato') })

    // Act
    const primero = pedir()
    await expect(primero).rejects.toThrow('sin red')
    const segundo = await pedir()

    // Assert
    expect(segundo).toBe('dato')
    expect(pedidos).toBe(2)
  })

  test('quien ya esperaba el pedido fallido recibe el error', async () => {
    // Arrange
    const pedir = conReintento(() => Promise.reject(new Error('sin red')))

    // Act / Assert
    await expect(Promise.all([pedir(), pedir()])).rejects.toThrow('sin red')
  })
})

describe('conInsistencia', () => {
  /** Un pedido que falla las primeras `fallas` veces, con esperas que no esperan. */
  function armar({ fallas, sigue = () => true, esperas }) {
    const visto = { pedidos: 0, esperas: [], errores: [] }
    const pedir = conInsistencia(
      () => (++visto.pedidos <= fallas ? Promise.reject(new Error('sin red')) : Promise.resolve('dato')),
      { sigue, esperas, alFallar: (e) => visto.errores.push(e.message), esperar: async (ms) => { visto.esperas.push(ms) } },
    )
    return { pedir, visto }
  }
  const asentar = () => new Promise((ok) => setTimeout(ok))

  test('si falla, vuelve a pedir solo hasta que llega, y después no pide más', async () => {
    const { pedir, visto } = armar({ fallas: 2 })

    await pedir() // no rechaza
    await asentar()

    expect(visto).toEqual({ pedidos: 3, esperas: ESPERAS_MS.slice(0, 2), errores: ['sin red', 'sin red'] })
    expect(await pedir()).toBe('dato')
    expect(visto.pedidos).toBe(3)
  })

  test('deja de insistir cuando ya no hace falta', async () => {
    const { pedir, visto } = armar({ fallas: 9, sigue: () => false })

    await pedir()
    await asentar()

    expect(visto.pedidos).toBe(1)
  })

  test('agotadas las esperas, repite la última mientras haga falta', async () => {
    let quedan = 6
    const { pedir, visto } = armar({ fallas: 99, esperas: [1, 2], sigue: () => quedan-- > 0 })

    await pedir()
    await asentar()

    expect(visto.pedidos).toBe(7) // el primero y los seis en que todavía hacía falta
    expect(visto.esperas).toEqual([1, 2, 2, 2, 2, 2, 2])
  })

  test('dos llamados que esperan el mismo pedido fallido no insisten por duplicado', async () => {
    const { pedir, visto } = armar({ fallas: 1 })

    await Promise.all([pedir(), pedir()])
    await asentar()

    expect(visto.pedidos).toBe(2)
    expect(visto.esperas).toHaveLength(1)
  })
})
