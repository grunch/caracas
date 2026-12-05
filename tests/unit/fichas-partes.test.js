import { describe, it, expect, vi } from 'vitest'
import { unirFichas, fichasDelModulo } from '../../src/fichas.js'
import { partesDeFichas } from '../../src/fichas-partes.js'
import { FICHAS_CON_MARCAS } from '../../src/fichas-con-marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'

// Las fichas viajan por partes (perf/fichas-por-partes): cada src/*-fichas.js es su propio bloque, que el panel
// pide en reposo y une a medida que llega; src/fichas-datos.js las reúne todas para los tests y la vitrina.
const BLOQUES = import.meta.glob('../../src/*-fichas.js', { eager: true })

describe('fichasDelModulo', () => {
  it('une las exportaciones FICHAS… de un módulo y deja lo demás', () => {
    // Arrange
    const modulo = { FICHAS_A: { a: { textos: [] } }, FICHAS_B: { b: { dudas: 'x' } }, MARCAS_A: [{ id: 'a' }], SIN_LEYENDA: 'y' }
    // Act
    const fichas = fichasDelModulo(modulo)
    // Assert
    expect(fichas).toEqual({ a: { textos: [] }, b: { dudas: 'x' } })
    expect(Object.isFrozen(fichas)).toBe(true)
  })

  it('un módulo sin fichas da un objeto vacío', () => {
    expect(fichasDelModulo({ MARCAS: [] })).toEqual({})
  })
})

describe('unirFichas', () => {
  it('une las partes en un objeto congelado, sin tocarlas', () => {
    // Arrange
    const a = Object.freeze({ uno: { dudas: '1' } })
    const b = Object.freeze({ dos: { dudas: '2' } })
    // Act
    const todas = unirFichas([a, b])
    // Assert
    expect(todas).toEqual({ uno: { dudas: '1' }, dos: { dudas: '2' } })
    expect(Object.isFrozen(todas)).toBe(true)
    expect(Object.keys(a)).toEqual(['uno'])
  })

  it('una ficha en dos partes es un error que nombra el id: no se decide en silencio cuál gana', () => {
    expect(() => unirFichas([{ uno: {} }, { dos: {} }, { uno: {} }])).toThrow(/uno/)
  })
})

describe('partesDeFichas', () => {
  it('la primera parte son las fichas que comparten archivo con sus marcas; cada bloque es otra; nada se pide hasta llamarla', async () => {
    // Arrange
    const cargarA = vi.fn(async () => ({ FICHAS_A: { a: { dudas: 'a' } } }))
    const cargarB = vi.fn(async () => ({ FICHAS_B: { b: { dudas: 'b' } } }))
    const conMarcas = vi.fn(async () => ({ FICHAS_CON_MARCAS: { m: { dudas: 'm' } } }))
    // Act
    const partes = partesDeFichas({ './a-fichas.js': cargarA, './b-fichas.js': cargarB }, conMarcas)
    // Assert: ni las fichas con marcas viajan en la entrada (#422): se piden como las demás
    expect(partes).toHaveLength(3)
    expect(cargarA).not.toHaveBeenCalled()
    expect(conMarcas).not.toHaveBeenCalled()
    expect(await partes[0]()).toEqual({ m: { dudas: 'm' } })
    expect(await partes[1]()).toEqual({ a: { dudas: 'a' } })
    expect(await partes[2]()).toEqual({ b: { dudas: 'b' } })
    expect([conMarcas, cargarA].map((f) => f.mock.calls.length)).toEqual([1, 1])
  })

  it('la primera parte del sitio trae las fichas de src/fichas-con-marcas.js', async () => {
    // Act
    const [conMarcas] = partesDeFichas()
    // Assert
    expect(await conMarcas()).toEqual(FICHAS_CON_MARCAS)
    expect(Object.keys(FICHAS_CON_MARCAS).length).toBeGreaterThan(0)
  })

  // también es la guardia de que src/fichas-datos.js no vuelva a guardar textos propios: una ficha escrita ahí no
  // está en ninguna parte del sitio, y esta igualdad falla
  it('las partes del sitio, unidas, son exactamente las fichas de src/fichas-datos.js', async () => {
    // Act
    const partes = await Promise.all(partesDeFichas().map((cargar) => cargar()))
    // Assert
    expect(unirFichas(partes)).toEqual(FICHAS)
  })
})

describe('los bloques de src/*-fichas.js', () => {
  it('cada bloque trae al menos una ficha y ninguna ficha está en dos bloques', () => {
    // Act
    const porBloque = Object.entries(BLOQUES).map(([ruta, modulo]) => [ruta, Object.keys(fichasDelModulo(modulo))])
    // Assert
    expect(porBloque.filter(([, ids]) => ids.length === 0)).toEqual([])
    expect(() => unirFichas(Object.values(BLOQUES).map(fichasDelModulo))).not.toThrow()
  })

  it('las fichas que se mudaron del agregador a sus bloques siguen ahí (muestra de cada zona)', () => {
    for (const id of ['avila', 'catedral', 'san-jacinto', 'calvario', 'candelaria', 'san-agustin']) expect(FICHAS[id], id).toBeTruthy()
  })
})
