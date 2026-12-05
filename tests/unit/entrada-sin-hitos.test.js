// El JS de entrada no arrastra los datos de los hitos (#422, Fase A4). En el build, src/hitos/livianos.js se
// reemplaza por los livianos ya calculados (tools/rendimiento/hitos-livianos-vite.mjs) y src/hitos/datos/ solo viaja
// a los workers; pero si una ficha importa una constante de un módulo de src/hitos/datos/, ese módulo (con sus
// partes) vuelve a la entrada. Las fuentes que comparten fichas e hitos viven en src/hitos/fuentes.js.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'

const raiz = (ruta) => fileURLToPath(new URL(`../../${ruta}`, import.meta.url))
const DATOS = raiz('src/hitos/datos/')
// los únicos módulos de src/hitos/datos/ que la página necesita al abrir: las fases de la geometría del lienzo
const PERMITIDOS = ['fases-geometricas.js']

describe('el JS de entrada sin src/hitos/datos/', () => {
  test('desde src/main.js ningún import estático llega a los datos de un hito', () => {
    // Arrange
    const leer = (ruta) => readFileSync(ruta, 'utf8')

    // Act
    const vistos = alcanzables(raiz('src/main.js'), leer, { hojas: [raiz('src/hitos/livianos.js')] })
    const datos = [...vistos].filter((r) => r.startsWith(DATOS)).map((r) => r.slice(DATOS.length))

    // Assert: los permitidos pueden dejar de llegar; cualquier otro módulo de datos, no
    expect(vistos.size).toBeGreaterThan(50)
    expect(datos.filter((r) => !PERMITIDOS.includes(r)).sort()).toEqual([])
  })

  test('las huellas de los hitos (src/hitos/huellas.js) no van en la entrada: main.js las pide con import()', () => {
    // Arrange
    const leer = (ruta) => readFileSync(ruta, 'utf8')
    const huellas = raiz('src/hitos/huellas.js')

    // Act
    const vistos = alcanzables(raiz('src/main.js'), leer, { hojas: [raiz('src/hitos/livianos.js')] })

    // Assert
    expect(vistos.has(huellas)).toBe(false)
    expect(leer(raiz('src/main.js'))).toMatch(/import\(\s*'\.\/hitos\/huellas\.js'\s*\)/)
  })
})

describe('el pedido de las huellas en src/main.js (#543)', () => {
  test('se puede reintentar: un import() fallido no queda guardado', () => {
    const main = readFileSync(raiz('src/main.js'), 'utf8')
    expect(main).toMatch(/conReintento\(\s*\(\)\s*=>\s*import\(\s*'\.\/hitos\/huellas\.js'\s*\)/)
  })
})
