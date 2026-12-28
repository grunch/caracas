// Los archivos del ave (src/guacamayas/guacamaya.pak, *.webp, esqueleto-datos.js), que genera tools/guacamayas/generar.py:
// que lo que el visor lee sea lo que el generador escribió, y que no engorden sin que alguien lo decida.
import { describe, test, expect } from 'vitest'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { decodificarPak } from '../../../src/pak.js'
import { ESPECIES, HUESOS } from '../../../src/guacamayas/esqueleto-datos.js'
import { MALLAS, TIPOS_DEL_PAK, geometriaDe } from '../../../src/guacamayas/malla.js'

const ruta = (n) => fileURLToPath(new URL(`../../../src/guacamayas/${n}`, import.meta.url))
const crudo = gunzipSync(readFileSync(ruta('guacamaya.pak')))
const partes = decodificarPak(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength), TIPOS_DEL_PAK)

describe('las mallas', () => {
  test.each(MALLAS)('%s: índices y huesos dentro de lo que hay', (nombre) => {
    const vertices = partes[`${nombre}Pos`].length / 4
    expect(Math.max(...partes[`${nombre}Ind`])).toBeLessThan(vertices)
    expect(partes[`${nombre}Nor`]).toHaveLength(vertices * 4)
    expect(partes[`${nombre}Uv`]).toHaveLength(vertices * 2)
    const huesos = nombre.startsWith('vuelo') ? HUESOS.length : 5
    for (let k = 0; k < vertices; k++) { expect(partes[`${nombre}Hue`][k * 4]).toBeLessThan(huesos); expect(partes[`${nombre}Hue`][k * 4 + 1]).toBeLessThan(huesos) }
  })

  test('la de cerca lleva cada pluma; la de lejos, unos cientos de triángulos', () => {
    const triangulos = Object.fromEntries(MALLAS.map((n) => [n, partes[`${n}Ind`].length / 3]))
    expect(triangulos.vuelo0).toBeGreaterThan(4000); expect(triangulos.vuelo0).toBeLessThan(7000)
    expect(triangulos.posada0).toBeLessThan(4500)
    expect(triangulos.vuelo1).toBeLessThan(1000); expect(triangulos.posada1).toBeLessThan(1000)
  })

  test('las alas abiertas miden lo que en una guacamaya azul y amarilla: algo más de un metro', () => {
    let [a, b] = [0, 0]
    const pos = partes.vuelo0Pos
    for (let k = 0; k < pos.length; k += 4) { a = Math.min(a, pos[k]); b = Math.max(b, pos[k]) }
    expect((b - a) / 32000).toBeGreaterThan(1.0); expect((b - a) / 32000).toBeLessThan(1.2)
  })

  test('la geometría de three trae sus atributos y arranca sin ninguna ave', () => {
    const g = geometriaDe(partes, 'vuelo1', 6)
    expect(g.instanceCount).toBe(0)
    expect(Object.keys(g.attributes).sort()).toEqual(['aAve', 'aHue', 'aNor', 'aPos', 'aUv'])
    expect(g.attributes.aAve.count).toBe(6)
  })
})

test('el ave entera pesa menos de 280 kB', () => {
  const kB = ['guacamaya.pak', 'detalle.webp', 'colores.webp'].reduce((s, n) => s + statSync(ruta(n)).size, 0) / 1000
  expect(kB).toBeLessThan(280)
})

test('cuatro especies; la primera, la azul y amarilla', () => {
  expect(ESPECIES.map((e) => e.cientifico)).toEqual(['Ara ararauna', 'Ara chloropterus', 'Ara macao', 'Ara severus'])
})
