import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { crearVisorDiferido, rotularBoton } from '../../src/visor-plano-boton.js'

/** Lo justo del DOM que usa el botón: atributos, eventos y un contenedor. */
function elementoFalso(etiqueta) {
  const oyentes = {}
  const e = {
    etiqueta, hijos: [], atributos: {}, hidden: false, textContent: '', title: '',
    append(...h) { e.hijos.push(...h) },
    setAttribute(k, v) { e.atributos[k] = String(v) },
    addEventListener(tipo, f) { (oyentes[tipo] ??= []).push(f) },
    emitir(tipo) { for (const f of oyentes[tipo] ?? []) f({ target: e }) },
  }
  return e
}

const E1772 = { año: 1772 }
const E1843 = { año: 1843 }
const OPCIONES = { indice: () => Promise.resolve([]), base: ['plano/chico.webp'], añoBase: 1936, liviano: true }

/** Un panel falso como el de src/visor-plano-panel.js: anota lo que le piden. */
function moduloFalso() {
  const visto = { creado: null, elegidas: [], aperturas: 0 }
  const panel = {
    elegir: (e) => { visto.elegidas.push(e.año); rotularBoton(visto.creado.boton, e, panel.abierto) }, // como el de verdad
    abrir: () => { visto.aperturas++; panel.abierto = true },
    cerrar: vi.fn(() => { panel.abierto = false }),
    abierto: false,
    estado: { k: 2, x: 5, y: 6 },
  }
  return { visto, panel, modulo: { crearVisorDePlano: (op) => { visto.creado = op; return panel } } }
}

describe('el botón «Ver el plano de…», con el visor diferido (#422)', () => {
  let contenedor
  beforeEach(() => {
    contenedor = elementoFalso('div')
    vi.stubGlobal('document', { createElement: elementoFalso })
  })
  afterEach(() => vi.unstubAllGlobals())

  test('el botón está desde el principio, nombra la época y no baja el visor', () => {
    // Arrange
    const cargar = vi.fn()

    // Act
    const visor = crearVisorDiferido({ contenedor, cargar, ...OPCIONES })
    const oculto = visor.boton.hidden
    visor.elegir(E1772)

    // Assert
    expect(contenedor.hijos).toEqual([visor.boton])
    expect(oculto).toBe(true)
    expect(visor.boton.id).toBe('ver-plano')
    expect(visor.boton.className).toBe('ver-plano')
    expect(visor.boton.hidden).toBe(false)
    expect(visor.boton.textContent).toBe('Ver el plano de 1772')
    expect(visor.boton.title).toContain('(P)')
    expect(visor.boton.atributos['aria-haspopup']).toBe('dialog')
    expect(visor.boton.atributos['aria-expanded']).toBe('false')
    expect(visor.abierto).toBe(false)
    expect(visor.estado).toEqual({ k: 1, x: 0, y: 0 })
    expect(cargar).not.toHaveBeenCalled()
  })

  test('al tocarlo baja el visor una vez, con el mismo botón, y lo abre en la época elegida', async () => {
    // Arrange
    const { visto, panel, modulo } = moduloFalso()
    const cargar = vi.fn(async () => modulo)
    const visor = crearVisorDiferido({ contenedor, cargar, ...OPCIONES })
    visor.elegir(E1772)

    // Act
    visor.boton.emitir('click')
    visor.elegir(E1843) // el ▶ sigue andando mientras baja
    await visor.abrir()

    // Assert
    expect(cargar).toHaveBeenCalledTimes(1)
    expect(visto.creado).toEqual({ ...OPCIONES, boton: visor.boton })
    expect(visto.elegidas.at(-1)).toBe(1843)
    expect(visto.aperturas).toBe(2) // el panel ignora la segunda (ya está abierto)
    expect(visor.abierto).toBe(true)
    expect(visor.estado).toBe(panel.estado)
  })

  test('ya cargado, elegir y cerrar van al panel', async () => {
    // Arrange
    const { visto, panel, modulo } = moduloFalso()
    const visor = crearVisorDiferido({ contenedor, cargar: async () => modulo, ...OPCIONES })
    visor.elegir(E1772)
    await visor.abrir()

    // Act
    visor.elegir(E1843)
    visor.cerrar()

    // Assert
    expect(visto.elegidas.at(-1)).toBe(1843)
    expect(panel.cerrar).toHaveBeenCalledTimes(1)
  })

  test('sin época elegida no baja nada; cerrar antes de cargar no rompe', async () => {
    // Arrange
    const cargar = vi.fn()
    const visor = crearVisorDiferido({ contenedor, cargar, ...OPCIONES })

    // Act
    visor.cerrar()
    await visor.abrir()

    // Assert
    expect(cargar).not.toHaveBeenCalled()
  })

  test('acercarse al botón (puntero o foco) adelanta la bajada', async () => {
    // Arrange
    const { modulo } = moduloFalso()
    const cargar = vi.fn(async () => modulo)
    const visor = crearVisorDiferido({ contenedor, cargar, ...OPCIONES })

    // Act
    visor.boton.emitir('pointerenter')
    visor.boton.emitir('focus')
    await Promise.resolve()

    // Assert
    expect(cargar).toHaveBeenCalledTimes(1)
  })

  test('precargar() baja el panel sin abrirlo, una sola vez, y no falla aunque no haya red', async () => {
    // Arrange
    const { visto, modulo } = moduloFalso()
    const cargar = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValueOnce(modulo)
    const visor = crearVisorDiferido({ contenedor, cargar, ...OPCIONES })
    visor.elegir(E1772)

    // Act
    visor.precargar()
    await Promise.resolve()
    await Promise.resolve()
    visor.precargar()
    await Promise.resolve()
    visor.precargar()

    // Assert: el fallo no queda guardado; la segunda vez baja y la tercera no repite
    expect(cargar).toHaveBeenCalledTimes(2)
    expect(visto.aperturas).toBe(0)
    expect(visor.abierto).toBe(false)
  })

  test('si la bajada falla lo avisa en el botón y el toque siguiente la reintenta', async () => {
    // Arrange
    const { visto, modulo } = moduloFalso()
    const cargar = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValueOnce(modulo)
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const visor = crearVisorDiferido({ contenedor, cargar, ...OPCIONES })
    visor.elegir(E1772)

    // Act
    await visor.abrir()
    const titulo = visor.boton.title
    await visor.abrir()

    // Assert
    expect(titulo).toMatch(/No se pudo abrir el plano/)
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining('sin red'))
    expect(cargar).toHaveBeenCalledTimes(2)
    expect(visto.aperturas).toBe(1)
    expect(visor.boton.title).toContain('(P)')
  })
})

describe('el rótulo del botón', () => {
  test('nombra el año, avisa que abre un diálogo y si está abierto', () => {
    // Arrange
    const boton = elementoFalso('button')

    // Act
    rotularBoton(boton, E1843, true)

    // Assert
    expect(boton.hidden).toBe(false)
    expect(boton.textContent).toBe('Ver el plano de 1843')
    expect(boton.title).toBe('Ver el plano de 1843, aparte (P)')
    expect(boton.atributos['aria-expanded']).toBe('true')
  })

  test('sin época se esconde', () => {
    // Arrange
    const boton = elementoFalso('button')

    // Act
    rotularBoton(boton, null, false)

    // Assert
    expect(boton.hidden).toBe(true)
  })
})
