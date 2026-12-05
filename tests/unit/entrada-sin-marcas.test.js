// El JS de entrada no arrastra los datos de las marcas (#422, Fase A4). src/marcas-datos.js y los src/*-datos.js
// que reúne (los nombres de los lugares por época, con sus fuentes, y las fichas que comparten archivo con ellos)
// llegan con un import() después del primer cuadro (src/main.js, src/fichas-partes.js). Un import estático de
// cualquiera de ellos desde el camino de la página los devolvería a la entrada sin que nada más avise.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'

const SRC = fileURLToPath(new URL('../../src/', import.meta.url))
const leer = (ruta) => readFileSync(ruta, 'utf8')
const hojas = [`${SRC}hitos/livianos.js`]
// lo que marcas-datos comparte con la página a propósito: las constantes de fuentes de los hitos (1,4 kB gzip)
const COMPARTIDOS = ['hitos/fuentes.js']

describe('el JS de entrada sin los datos de las marcas', () => {
  test('desde src/main.js ningún import estático llega a src/marcas-datos.js ni a los módulos que reúne', () => {
    // Arrange
    const deMarcas = [...alcanzables(`${SRC}marcas-datos.js`, leer, { hojas })].map((r) => r.slice(SRC.length))

    // Act
    const entrada = alcanzables(`${SRC}main.js`, leer, { hojas })
    const enLaEntrada = deMarcas.filter((r) => !COMPARTIDOS.includes(r) && entrada.has(`${SRC}${r}`))

    // Assert: el grafo se leyó entero (no un main.js vacío) y marcas-datos sigue reuniendo sus módulos
    expect(entrada.size).toBeGreaterThan(50)
    expect(deMarcas).toContain('puentes-cruces-datos.js')
    expect(enLaEntrada.sort()).toEqual([])
  })

  test('la guardia pilla un import estático: con uno agregado a main.js, marcas-datos vuelve a la entrada', () => {
    // Arrange: el mismo main.js con una línea de más, como la que tenía antes de este cambio
    const conImport = (ruta) => (ruta === `${SRC}main.js` ? `import { MARCAS } from './marcas-datos.js'\n${leer(ruta)}` : leer(ruta))

    // Act
    const entrada = alcanzables(`${SRC}main.js`, conImport, { hojas })

    // Assert
    expect(entrada.has(`${SRC}marcas-datos.js`)).toBe(true)
    expect(entrada.has(`${SRC}religiosos-datos.js`)).toBe(true)
  })
})
