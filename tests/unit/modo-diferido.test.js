import { describe, test, expect, vi } from 'vitest'
import { crearModoDiferido, crearTurnos, crearVentanaDeModos } from '../../src/modo-diferido.js'

const modoFalso = () => ({ activo: false, entrar: vi.fn(() => true), salir: vi.fn() })

describe('un modo de recorrido que llega con import() (#422)', () => {
  test('antes de pedirlo no está activo y salir no hace nada', () => {
    // Arrange
    const cargar = vi.fn()
    const modo = crearModoDiferido(cargar)

    // Act
    modo.salir()

    // Assert
    expect(modo.activo).toBe(false)
    expect(modo.modo).toBeNull()
    expect(cargar).not.toHaveBeenCalled()
  })

  test('se carga una sola vez aunque se pida dos veces seguidas', async () => {
    // Arrange
    const real = modoFalso()
    const cargar = vi.fn(async () => real)
    const modo = crearModoDiferido(cargar)

    // Act
    const [a, b] = await Promise.all([modo.pedir(), modo.pedir()])

    // Assert
    expect(cargar).toHaveBeenCalledTimes(1)
    expect(a).toBe(real)
    expect(b).toBe(real)
    expect(modo.modo).toBe(real)
  })

  test('cargado, activo y salir son los del modo de verdad', async () => {
    // Arrange
    const real = modoFalso()
    const modo = crearModoDiferido(async () => real)
    await modo.pedir()

    // Act
    real.activo = true
    modo.salir()

    // Assert
    expect(modo.activo).toBe(true)
    expect(real.salir).toHaveBeenCalledTimes(1)
  })

  test('si la carga falla no queda guardada: el pedido siguiente la vuelve a intentar', async () => {
    // Arrange
    const real = modoFalso()
    const cargar = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValueOnce(real)
    const modo = crearModoDiferido(cargar)

    // Act
    await expect(modo.pedir()).rejects.toThrow('sin red')
    const segundo = await modo.pedir()

    // Assert
    expect(cargar).toHaveBeenCalledTimes(2)
    expect(segundo).toBe(real)
  })

  test('un cargar que lanza sin promesa también se informa como rechazo', async () => {
    // Arrange
    const modo = crearModoDiferido(() => { throw new Error('roto') })

    // Act + Assert
    await expect(modo.pedir()).rejects.toThrow('roto')
    expect(modo.modo).toBeNull()
  })
})

describe('los turnos: solo cuenta el último toque', () => {
  test('un turno vale hasta que se pide otro', () => {
    // Arrange
    const turno = crearTurnos()

    // Act
    const primero = turno()
    const vigenteAntes = primero()
    const segundo = turno()

    // Assert
    expect(vigenteAntes).toBe(true)
    expect(primero()).toBe(false)
    expect(segundo()).toBe(true)
  })
})

describe('la ventana de los modos: sus teclas en el lugar de siempre', () => {
  /** Una ventana falsa que guarda los oyentes con sus opciones, en orden. */
  const ventanaFalsa = () => {
    const oyentes = []
    return { oyentes, addEventListener: (tipo, f, opciones) => oyentes.push({ tipo, f, opciones }) }
  }

  test('registra teclas en captura y blur sin captura, ya al crearse', () => {
    // Arrange
    const ventana = ventanaFalsa()

    // Act
    crearVentanaDeModos(ventana)

    // Assert
    expect(ventana.oyentes.map(({ tipo, opciones }) => [tipo, Boolean(opciones?.capture)])).toEqual([
      ['keydown', true], ['keyup', true], ['blur', false],
    ])
  })

  test('reparte cada evento a los modos que se engancharon después, en orden', () => {
    // Arrange
    const ventana = ventanaFalsa()
    const deModos = crearVentanaDeModos(ventana)
    const vistos = []
    deModos.addEventListener('keydown', (e) => vistos.push(['a', e.code]), { capture: true })
    deModos.addEventListener('keydown', (e) => vistos.push(['b', e.code]), { capture: true })
    deModos.addEventListener('blur', () => vistos.push(['blur']))
    const emitir = (tipo, e) => ventana.oyentes.filter((o) => o.tipo === tipo).forEach((o) => o.f(e))

    // Act
    emitir('keydown', { code: 'KeyW' })
    emitir('keyup', { code: 'KeyW' })
    emitir('blur', {})

    // Assert
    expect(vistos).toEqual([['a', 'KeyW'], ['b', 'KeyW'], ['blur']])
  })

  test('un tipo de evento que no reparte se rechaza en vez de perderse callado', () => {
    // Arrange
    const deModos = crearVentanaDeModos(ventanaFalsa())

    // Act + Assert
    expect(() => deModos.addEventListener('wheel', () => {})).toThrow(/wheel/)
  })
})
