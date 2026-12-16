import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { contenidoDeTren, FUENTES_TRENES, ID_FICHA_TREN, lineaDeFicha } from '../../src/trenes/ficha.js'
import { LINEAS_SERVICIO, AÑOS, servicio } from '../../src/trenes/servicio.js'
import { ELECTRIFICACION } from '../../src/trenes/modelos.js'
import { FICHAS_ESTE } from '../../src/este-fichas.js'
import { FICHAS_OESTE } from '../../src/oeste-fichas.js'
import { patioCentral } from '../../src/hitos/datos/ferrocarriles.js'
import { lineasFerrocarril } from '../../src/hitos/datos/ferrocarriles-lineas.js'

// La ficha de cada tren (#554, T82.TREN.5): la línea, la apertura y el cierre con su certeza y su fuente (de
// docs/evidencias/rieles.json, como src/trenes/servicio.js), el tren y el movimiento marcados como ilustrativos, y en
// 1946 el Central como reconstrucción probable.
const RIELES = JSON.parse(readFileSync(new URL('../../docs/evidencias/rieles.json', import.meta.url), 'utf8'))
const LINEAS = LINEAS_SERVICIO.map((l) => l.linea)
const texto = (c) => [c.titulo, c.cuando, ...c.parrafos.map((p) => `${p.rotulo} ${p.texto}`), c.dudas].join('\n')
const enlaces = (c) => c.enlaces.map((e) => e.href)
const url = (clave) => RIELES.fuentes[clave].url

/** Todas las claves de fuente que usa la tabla de servicio. */
const clavesDeServicio = () => new Set(LINEAS_SERVICIO.flatMap((l) => [
  ...l.nace.fuentes, ...l.muere.fuentes, ...l.sinResolver.flatMap((s) => s.fuentes), ...l.probables.flatMap((p) => p.fuentes),
  ...l.contradicciones.flatMap((c) => c.afirmaciones.map((a) => a.fuente)),
]))

describe('las fuentes de la ficha de los trenes', () => {
  test('cada fuente tiene nombre y el mismo enlace que en docs/evidencias/rieles.json', () => {
    for (const [clave, f] of Object.entries(FUENTES_TRENES)) {
      expect(RIELES.fuentes[clave], clave).toBeDefined()
      expect(f.url, clave).toBe(RIELES.fuentes[clave].url)
      expect(f.nombre.trim().length, clave).toBeGreaterThan(3)
      expect(f.url, clave).toMatch(/^https:\/\//)
    }
  })

  test('el nombre no dice «no cotejado» de una fuente que el catálogo registra como cotejada (#762)', () => {
    // Arrange
    const cotejadas = Object.keys(FUENTES_TRENES).filter((clave) => /Se cotejó/.test(RIELES.fuentes[clave]?.nota ?? ''))
    // Act
    const desfasadas = cotejadas.filter((clave) => /no cotejad/i.test(FUENTES_TRENES[clave].nombre))
    // Assert
    expect(cotejadas).toContain('gfv1891')
    expect(desfasadas).toEqual([])
  })

  test('están todas las que usa la tabla de servicio (src/trenes/servicio.js)', () => {
    for (const clave of clavesDeServicio()) expect(FUENTES_TRENES[clave], clave).toBeDefined()
  })
})

describe('contenidoDeTren', () => {
  test('La Guaira en 1889: la línea, apertura y cierre con su certeza, vapor ilustrativo y sus fuentes con enlace', () => {
    // Act
    const c = contenidoDeTren('la-guaira', 3)
    // Assert
    expect(c).toMatchObject({ id: `${ID_FICHA_TREN}la-guaira`, epoca: 3, año: 1889, existe: true, propia: true })
    expect(c.titulo).toBe('Ferrocarril La Guaira–Caracas')
    expect(c.cuando).toBe('Hacia 1889')
    const fechas = c.parrafos.find((p) => p.rotulo === 'Apertura y cierre').texto
    expect(fechas).toMatch(/1883/)
    expect(fechas).toMatch(/documentada/)
    expect(fechas).toMatch(/1951/)
    expect(fechas).toMatch(/dudosa/)
    const tren = c.parrafos.find((p) => p.rotulo === 'El tren').texto
    expect(tren).toMatch(/vapor/)
    expect(tren).toMatch(/ilustrativo/)
    expect(tren).toMatch(/no (copia )?una (máquina|locomotora) concreta/)
    expect(tren).toMatch(/1928/) // la electrificación, aunque en 1889 todavía va a vapor
    const movimiento = c.parrafos.find((p) => p.rotulo === 'El movimiento').texto
    expect(movimiento).toMatch(/ilustrativ/)
    expect(movimiento).toMatch(/horario/)
    expect(enlaces(c)).toEqual(expect.arrayContaining([url('css'), url('dhv'), url('cil'), url('lcs'), url('f46')]))
  })

  test('La Guaira desde 1936: la eléctrica, con la electrificación de 1928 y su fuente', () => {
    const c = contenidoDeTren('la-guaira', 5)
    const tren = c.parrafos.find((p) => p.rotulo === 'El tren').texto
    expect(tren).toMatch(/eléctrica/)
    expect(tren).toMatch(/9 abril 1928/)
    expect(tren).toMatch(/Morrison/)
    expect(enlaces(c)).toContain(ELECTRIFICACION['la-guaira'].fuente)
  })

  test('el Central en 1946: reconstrucción probable, con la FAC, Cilento, la otra entrada de la FAC y Stiles', () => {
    const c = contenidoDeTren('central', 6)
    expect(c.existe).toBe(true)
    expect(c.cuando).toBe('En 1946: reconstrucción probable')
    expect(c.parrafos.find((p) => p.rotulo === 'En 1946').texto).toMatch(/reconstrucción probable/)
    expect(texto(c)).toMatch(/1953/)
    expect(texto(c)).toMatch(/1947/)
    expect(texto(c)).not.toMatch(/hacia 1947/)
    expect(enlaces(c)).toEqual(expect.arrayContaining([url('fsr'), url('cil21'), url('f46'), url('stiles49'), url('plano1946')]))
    expect(c.dudas).toMatch(/Cuándo deja de funcionar/)
  })

  test('el Central antes de 1946 no es probable: corre, con su cierre en disputa', () => {
    const c = contenidoDeTren('central', 5)
    expect(c.cuando).toBe('Hacia 1936')
    expect(texto(c)).not.toMatch(/reconstrucción probable/)
    expect(c.dudas).toMatch(/1947/)
  })

  test('el Gran Ferrocarril en 1889 no corre: va en obra, y la ficha lo dice', () => {
    const c = contenidoDeTren('gran-ferrocarril', 3)
    expect(c.existe).toBe(false)
    expect(c.cuando).toBe('En 1889 no corre')
    expect(c.parrafos[0].rotulo).toBe('En 1889')
    expect(c.parrafos[0].texto).toMatch(/en obra/)
    expect(enlaces(c)).toContain(url('plano1889'))
  })

  test('en 1772 ninguno corre todavía', () => {
    for (const linea of LINEAS) {
      const c = contenidoDeTren(linea, 1)
      expect(c.existe, linea).toBe(false)
      expect(c.parrafos[0].texto, linea).toMatch(/todavía no corre/)
    }
  })

  test('en cada época y línea: párrafos con texto, el tren y el movimiento ilustrativos, enlaces https sin repetir', () => {
    for (const linea of LINEAS) {
      for (let epoca = 1; epoca < AÑOS.length; epoca++) {
        const c = contenidoDeTren(linea, epoca)
        const clave = `${linea} ${AÑOS[epoca]}`
        expect(c.existe, clave).toBe(servicio(linea, epoca).corre)
        expect(c.parrafos.every((p) => p.texto.trim() && p.rotulo.trim() && p.rige), clave).toBe(true)
        expect(texto(c), clave).toMatch(/no hay horario/)
        expect(c.enlaces.length, clave).toBeGreaterThan(0)
        expect(c.enlaces.every((e) => /^https:\/\//.test(e.href) && e.texto.trim()), clave).toBe(true)
        expect(new Set(enlaces(c)).size, clave).toBe(c.enlaces.length)
        expect(c).toMatchObject({ fotos: [], nombres: [], hayDeEpoca: false, fuente: '' })
      }
    }
  })

  test('una línea que no existe es un error, y una época fuera de la línea de tiempo también', () => {
    expect(() => contenidoDeTren('tranvia', 3)).toThrow(/tranvia/)
    expect(() => contenidoDeTren('central', 9)).toThrow(/época/)
  })

  test('lineaDeFicha: la línea de un id de ficha de tren, o null', () => {
    expect(lineaDeFicha(`${ID_FICHA_TREN}central`)).toBe('central')
    expect(lineaDeFicha('fc-central')).toBe(null)
  })
})

describe('los textos del sitio sobre el Central y La Guaira (#554, paso 5)', () => {
  const textosDeFicha = (f) => [...f.textos.map(([, t]) => t), f.dudas ?? ''].join('\n')
  const centrales = () => [
    textosDeFicha(FICHAS_ESTE['fc-central']),
    patioCentral.fuente, ...patioCentral.verificar,
    ...lineasFerrocarril.verificar,
  ].join('\n')

  const NO_SE_SABE = /Si (en 1946 )?había servicio (en 1946 )?no se sabe|si en 1946 había servicio/i

  test('el filtro pilla las tres formas viejas y deja pasar las nuevas', () => {
    for (const viejo of ['Si en 1946 había servicio no se sabe.', 'Si había servicio en 1946 no se sabe.',
      'si en 1946 había servicio en la del Central, que deja de funcionar hacia 1947, no se sabe.']) expect(viejo).toMatch(NO_SE_SABE)
    expect('Ninguna fuente de 1946 atestigua el servicio ni da su horario.').not.toMatch(NO_SE_SABE)
  })

  test('ya no dicen que el Central dejó de funcionar «hacia 1947» ni que en 1946 no se sabe si corría', () => {
    expect(centrales()).not.toMatch(/hacia 1947/)
    expect(centrales()).not.toMatch(NO_SE_SABE)
  })

  test('dicen lo que trae la evidencia: hasta 1953 (FAC y Cilento), «en 1947» (la otra de la FAC), Stiles en 1949', () => {
    const ficha = textosDeFicha(FICHAS_ESTE['fc-central'])
    for (const t of [ficha, patioCentral.verificar.join('\n')]) {
      expect(t).toMatch(/1953/)
      expect(t).toMatch(/en 1947/)
      expect(t).toMatch(/Stiles/)
      expect(t).toMatch(/1949/)
      expect(t).toMatch(/reconstrucción probable/)
    }
    expect(patioCentral.fuente).toContain(url('fsr'))
    expect(patioCentral.fuente).toContain(url('cil21'))
    expect(patioCentral.fuente).toContain(url('stiles49'))
  })

  test('la ficha de Caño Amarillo cuenta la electrificación de 1928, con su fuente', () => {
    const t = textosDeFicha(FICHAS_OESTE['cano-amarillo'])
    expect(t).toMatch(/1928/)
    expect(t).toMatch(/Morrison/)
  })
})
