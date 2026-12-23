// El contenido del «Acerca» (los textos de src/acerca.js y los elementos que los muestran, src/acerca-bloques.js) no
// viaja en el JS de entrada (#663): el panel lo pide con un import() en reposo o al abrirse. La bienvenida sí está en
// la entrada, porque es lo primero que se ve.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'

const SRC = fileURLToPath(new URL('../../src/', import.meta.url))
const leer = (ruta) => readFileSync(ruta, 'utf8')
const hojas = [`${SRC}hitos/livianos.js`]
const CONTENIDO = ['acerca.js', 'acerca-bloques.js']

describe('el JS de entrada sin el contenido del «Acerca»', () => {
  test('desde src/main.js ningún import estático llega a los textos del panel; la bienvenida sigue en la entrada', () => {
    const entrada = alcanzables(`${SRC}main.js`, leer, { hojas })
    expect(entrada.has(`${SRC}acerca-panel.js`)).toBe(true)
    expect(entrada.has(`${SRC}intro.js`)).toBe(true)
    expect(CONTENIDO.filter((r) => entrada.has(`${SRC}${r}`))).toEqual([])
  })

  test('el contenido no importa nada de la entrada que espere a que el visor termine de arrancar', () => {
    // sin WebGL el módulo de entrada se corta con un error: el «Acerca» tiene que abrir igual
    const contenido = alcanzables(`${SRC}acerca-bloques.js`, leer)
    expect(contenido.has(`${SRC}main.js`)).toBe(false)
    expect(contenido.has(`${SRC}acerca-panel.js`)).toBe(false)
  })
})
