import { readFileSync } from 'node:fs'
import { describe, it, expect, vi } from 'vitest'
import { unirFichas, fichasDelModulo } from '../../src/fichas.js'
import { partesDeFichas, FICHAS_DE_LA_ENTRADA } from '../../src/fichas-partes.js'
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
  it('la primera parte son las fichas que ya viajan en la entrada; cada bloque es otra, que se pide al llamarla', async () => {
    // Arrange
    const cargarA = vi.fn(async () => ({ FICHAS_A: { a: { dudas: 'a' } } }))
    const cargarB = vi.fn(async () => ({ FICHAS_B: { b: { dudas: 'b' } } }))
    // Act
    const partes = partesDeFichas({ './a-fichas.js': cargarA, './b-fichas.js': cargarB })
    // Assert: nada se pide hasta que el panel llama a la parte
    expect(partes).toHaveLength(3)
    expect(cargarA).not.toHaveBeenCalled()
    expect(await partes[0]()).toBe(FICHAS_DE_LA_ENTRADA)
    expect(await partes[1]()).toEqual({ a: { dudas: 'a' } })
    expect(await partes[2]()).toEqual({ b: { dudas: 'b' } })
    expect(cargarA).toHaveBeenCalledTimes(1)
  })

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

  it('src/fichas-datos.js no guarda textos propios: una ficha nueva va en un src/*-fichas.js', () => {
    // Arrange: el agregador solo reúne; si vuelve a guardar textos, vuelve a crecer como un bloque único
    const fuente = readFileSync(new URL('../../src/fichas-datos.js', import.meta.url), 'utf8')
    const codigo = fuente.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    // Assert: el extractor ve los textos si están, y el comentario del formato no lo engaña
    expect(codigo).not.toMatch(/textos\s*:/)
    expect('/* id: { textos: [] } */ const a = 1'.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/textos\s*:/)
    expect("x({ 'a': { textos: [] } })").toMatch(/textos\s*:/)
  })

  it('las fichas que se mudaron del agregador a sus bloques siguen ahí (muestra de cada zona)', () => {
    for (const id of ['avila', 'catedral', 'san-jacinto', 'calvario', 'candelaria', 'san-agustin']) expect(FICHAS[id], id).toBeTruthy()
  })
})
