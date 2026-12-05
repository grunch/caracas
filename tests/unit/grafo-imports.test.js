// El extractor de imports estáticos (tools/rendimiento/grafo-imports.mjs, #422): lo que el JS de entrada arrastra
// sin import() diferido. Casos literales que debe pillar y los que debe dejar pasar.
import { describe, test, expect } from 'vitest'
import { importsEstaticos, alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'

describe('importsEstaticos', () => {
  test('pilla los import con nombres, por defecto, de espacio de nombres y de efecto', () => {
    // Arrange
    const codigo = [
      "import { a, b } from './a.js'",
      "import c from '../c.js'",
      "import * as d from './d/d.js'",
      "import './efecto.js'",
      'import e, { f } from "./e.js"',
    ].join('\n')

    // Act
    const rutas = importsEstaticos(codigo)

    // Assert
    expect(rutas).toEqual(['./a.js', '../c.js', './d/d.js', './efecto.js', './e.js'])
  })

  test('pilla un import que sigue a otra sentencia en la misma línea', () => {
    // Arrange
    const codigo = "const a = 1; import './despues-de-otra.js'; import { b } from './b.js'"

    // Act
    const rutas = importsEstaticos(codigo)

    // Assert
    expect(rutas).toEqual(['./despues-de-otra.js', './b.js'])
  })

  test('pilla los import en varias líneas y las reexportaciones', () => {
    // Arrange
    const codigo = "import {\n  LEAL,\n  L43_D,\n} from './hitos/datos/dominicas.js'\nexport { x } from './x.js'\nexport * from './y.js'"

    // Act
    const rutas = importsEstaticos(codigo)

    // Assert
    expect(rutas).toEqual(['./hitos/datos/dominicas.js', './x.js', './y.js'])
  })

  test('deja pasar los import() diferidos, import.meta, los paquetes y lo que está en comentarios o textos', () => {
    // Arrange
    const codigo = [
      "const m = await import('./diferido.js')",
      "const w = new Worker(new URL('./trabajador.js', import.meta.url), { type: 'module' })",
      "import * as THREE from 'three'",
      "// import { x } from './comentado.js'",
      '/**',
      " * (src/hitos/datos/villa-santa-ines.js) y from './en-un-comentario.js'",
      "import './en-un-bloque-de-comentario.js'",
      ' */',
      "const t = 'from ./texto.js'",
      "const u = `\nimport './en-una-plantilla.js'\n`",
      "const r = /import '.\\/en-una-expresion.js'/",
    ].join('\n')

    // Act
    const rutas = importsEstaticos(codigo)

    // Assert
    expect(rutas).toEqual([])
  })
})

describe('alcanzables', () => {
  test('sigue los imports estáticos desde la entrada y se detiene en las hojas pedidas', () => {
    // Arrange
    const archivos = {
      '/s/main.js': "import './a.js'\nconst b = () => import('./b.js')",
      '/s/a.js': "import { x } from './hoja.js'\nimport './c/c.js'",
      '/s/c/c.js': "import '../a.js'",
      '/s/hoja.js': "import './detras-de-la-hoja.js'",
      '/s/b.js': '',
      '/s/detras-de-la-hoja.js': '',
    }
    const leer = (ruta) => archivos[ruta]

    // Act
    const vistos = alcanzables('/s/main.js', leer, { hojas: ['/s/hoja.js'] })

    // Assert
    expect([...vistos].sort()).toEqual(['/s/a.js', '/s/c/c.js', '/s/hoja.js', '/s/main.js'])
  })
})
