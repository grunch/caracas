// Un pedido que se guarda mientras sale bien y se olvida si falla (#543): las huellas de los hitos se piden una vez
// al arrancar, pero si ese import() falla, el siguiente intento (otra vez 1946, por ejemplo) tiene que volver a pedirlas.
import { describe, expect, test } from 'vitest'
import { conReintento } from '../../src/reintento.js'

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
