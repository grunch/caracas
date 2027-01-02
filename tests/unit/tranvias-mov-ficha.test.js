import { describe, test, expect } from 'vitest'
import { contenidoDeTranvia, ID_FICHA_TRANVIA, FUENTES_TRANVIAS, lineaDeFicha } from '../../src/tranvias-mov/ficha.js'
import { RUTAS } from '../../src/tranvias-mov/rutas.js'

const linea1889 = RUTAS.find((r) => r.año === 1889).linea
const linea1911 = RUTAS.find((r) => r.año === 1911).linea

describe('ficha de tranvías (#735)', () => {
  test('el coche de 1911 dice de qué foto sale, qué es estimado y que uno puede subirse', () => {
    const coche = contenidoDeTranvia(linea1911, 4).parrafos.find((p) => p.rotulo === 'El coche').texto
    expect(coche).toMatch(/n\.º 35/)
    expect(coche).toMatch(/Brill Magazine/)
    expect(coche).toMatch(/estimadas/)
    expect(coche).toMatch(/colores son ilustrativos/)
    expect(coche).toMatch(/subirte/)
  })

  test('el movimiento se declara ilustrativo y sin horario', () => {
    const f = contenidoDeTranvia(linea1889, 3)
    const mov = f.parrafos.find((p) => p.rotulo === 'El movimiento')
    expect(mov.texto).toMatch(/ilustrativ/)
    expect(mov.texto).toMatch(/horario/)
  })

  test('1889 habla de animales sin pértiga; 1911, de pértiga', () => {
    const a = contenidoDeTranvia(linea1889, 3).parrafos.find((p) => p.rotulo === 'El coche').texto
    const e = contenidoDeTranvia(linea1911, 4).parrafos.find((p) => p.rotulo === 'El coche').texto
    expect(a).toMatch(/caballos|mulas/)
    expect(a).toMatch(/sin pértiga/)
    expect(e).toMatch(/pértiga/)
    expect(e).toMatch(/eléctrico/)
  })

  test('solo habla del rótulo del coche en las líneas que lo llevan', () => {
    const coche = (linea) => contenidoDeTranvia(linea, 3).parrafos.find((p) => p.rotulo === 'El coche').texto
    expect(coche('caballos-este')).toMatch(/lleva el nombre de la empresa/)
    expect(coche('caballos-noroeste')).not.toMatch(/lleva el nombre/)
    expect(coche('caballos-noroeste')).toMatch(/va sin rótulo/)
  })

  test('en una época en que no corre, la ficha describe el coche de su línea y no el del año', () => {
    const coche = (linea, epoca) => contenidoDeTranvia(linea, epoca).parrafos.find((p) => p.rotulo === 'El coche').texto
    expect(coche(linea1889, 5)).toMatch(/caballos|mulas/)
    expect(coche(linea1889, 5)).not.toMatch(/eléctrico/)
    expect(coche(linea1911, 2)).toMatch(/eléctrico/)
    expect(coche(linea1911, 2)).not.toMatch(/caballos|mulas/)
  })

  test('en una época sin servicio, existe es false y explica por qué', () => {
    const f = contenidoDeTranvia(linea1889, 2)
    expect(f.existe).toBe(false)
    expect(f.parrafos[0].texto.length).toBeGreaterThan(20)
  })

  test('enlaces con http y id con prefijo', () => {
    const f = contenidoDeTranvia(linea1911, 4)
    expect(f.id).toBe(`${ID_FICHA_TRANVIA}${linea1911}`)
    expect(lineaDeFicha(f.id)).toBe(linea1911)
    expect(f.enlaces.length).toBeGreaterThan(0)
    for (const e of f.enlaces) expect(e.href).toMatch(/^https?:/)
    expect(FUENTES_TRANVIAS.css.url).toMatch(/tramz/)
  })
})
