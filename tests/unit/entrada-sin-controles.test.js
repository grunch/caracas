// El JS de entrada no arrastra lo que solo se usa al tocar un control (#422, Fase A4): los tres modos de
// recorrido (src/a-pie-modo.js, src/volar-modo.js, src/manejar-modo.js, con la avioneta, la flota y el
// sintetizador) y el panel del visor del plano (src/visor-plano-panel.js) llegan con un import() al abrir
// «Recorrer» o al tocar «Ver el plano de…» (src/main.js, src/visor-plano-boton.js).
// «Lo de hoy» (src/hoy-capa.js, src/hoy.js y los rótulos de src/calles.js) llega al encenderlo (#663). Un import estático de
// cualquiera de ellos desde el camino de la página los devolvería a la entrada sin que nada más avise.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'

const SRC = fileURLToPath(new URL('../../src/', import.meta.url))
const leer = (ruta) => readFileSync(ruta, 'utf8')
const hojas = [`${SRC}hitos/livianos.js`]
const DIFERIDOS = ['a-pie-modo.js', 'volar-modo.js', 'manejar-modo.js', 'manejar.js', 'volar.js', 'visor-plano-panel.js', 'visor-plano.js', 'hoy-capa.js', 'hoy.js', 'calles.js']

describe('el JS de entrada sin los modos de recorrido ni el visor del plano', () => {
  test('desde src/main.js ningún import estático llega a los modos ni al panel del visor', () => {
    // Arrange
    const entrada = alcanzables(`${SRC}main.js`, leer, { hojas })

    // Act
    const enLaEntrada = DIFERIDOS.filter((r) => entrada.has(`${SRC}${r}`))

    // Assert: el grafo se leyó entero (no un main.js vacío) y lo que queda estático sigue ahí
    expect(entrada.size).toBeGreaterThan(50)
    expect(entrada.has(`${SRC}modo-diferido.js`)).toBe(true)
    expect(entrada.has(`${SRC}visor-plano-boton.js`)).toBe(true)
    expect(enLaEntrada).toEqual([])
  })

  test('la guardia pilla un import estático: con uno agregado a main.js, el modo vuelve a la entrada', () => {
    // Arrange: el mismo main.js con una línea de más, como la que tenía antes de este cambio
    const conImport = (ruta) => (ruta === `${SRC}main.js` ? `import { crearModoManejar } from './manejar-modo.js'\n${leer(ruta)}` : leer(ruta))

    // Act
    const entrada = alcanzables(`${SRC}main.js`, conImport, { hojas })

    // Assert: entra el modo y lo que arrastra (la cuenta del coche)
    expect(entrada.has(`${SRC}manejar-modo.js`)).toBe(true)
    expect(entrada.has(`${SRC}manejar.js`)).toBe(true)
  })

  test('la guardia pilla también un import estático del panel desde el botón', () => {
    // Arrange
    const boton = `${SRC}visor-plano-boton.js`
    const conImport = (ruta) => (ruta === boton ? `import { crearVisorDePlano } from './visor-plano-panel.js'\n${leer(ruta)}` : leer(ruta))

    // Act
    const entrada = alcanzables(`${SRC}main.js`, conImport, { hojas })

    // Assert
    expect(entrada.has(`${SRC}visor-plano-panel.js`)).toBe(true)
    expect(entrada.has(`${SRC}visor-plano.js`)).toBe(true)
  })
})
