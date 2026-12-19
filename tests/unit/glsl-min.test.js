// El GLSL de los shaders sin comentarios ni sangría (#422): los /* glsl */ del código llevan explicaciones largas en
// español que viajaban en el JS de entrada. tools/rendimiento/glsl-min.mjs las quita al construir sin tocar lo que
// compila la GPU: ni una línea de preprocesador pegada a otra, ni una interpolación ${…} perdida.
import { describe, expect, test } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { minificarGlsl, minificarGlslDelModulo, glslMinVite } from '../../tools/rendimiento/glsl-min.mjs'

const literal = (codigo) => `export const S = /* glsl */ \`${codigo}\``
/** El texto de un literal sin interpolaciones, evaluado como lo haría el navegador. */
const valor = (modulo) => new Function(`${modulo.replace('export const S =', 'return')}`)()

describe('minificarGlsl', () => {
  test('recorta separadores y operadores sin unir signos, alterar macros ni tocar interpolaciones', () => {
    const glsl = '#define PAR (x + y)\nvec2 v = vec2(a * b + 2., a - -b);\nfloat c = x / (a + b);'
    expect(minificarGlsl(glsl)).toBe('#define PAR (x + y)\nvec2 v=vec2(a*b+2.,a - -b);\nfloat c=x/(a+b);')
    const modulo = literal('float n = ${valor(1, 2)} + 1.;')
    expect(minificarGlslDelModulo(modulo)).toBe(modulo)
  })

  test('quita los comentarios de línea y de bloque', () => {
    // Arrange
    const glsl = '  /** Relleno suavizado. */\n  float lleno(float d) { return d; } // al final\n  /* dos\n     líneas */\n'

    // Act
    const min = minificarGlsl(glsl)

    // Assert
    expect(min).toBe('\nfloat lleno(float d) { return d; }\n')
  })

  test('deja una directiva del preprocesador en su propia línea', () => {
    // Arrange
    const glsl = '\n  #define PI 3.14159 // pi\n  #ifdef USE_SOMBRA\n    float a = PI;\n  #endif\n'

    // Act
    const min = minificarGlsl(glsl)

    // Assert
    expect(min.split('\n')).toEqual(['', '#define PI 3.14159', '#ifdef USE_SOMBRA', 'float a=PI;', '#endif', ''])
  })

  test('junta los espacios seguidos dentro de una línea, pero no los quita entre dos palabras', () => {
    // Arrange
    const glsl = 'vec3  c =\tmix(a,   b, t);'

    // Act
    const min = minificarGlsl(glsl)

    // Assert
    expect(min).toBe('vec3 c=mix(a,b,t);')
  })

  test('una barra sola (una división) no es un comentario', () => {
    // Arrange
    const glsl = 'float r = a / b; float s = c /d;'

    // Act
    const min = minificarGlsl(glsl)

    // Assert
    expect(min).toBe('float r=a/b; float s=c /d;')
  })
  test('conserva el borde: un trozo que se pega a otro sigue empezando y terminando en su propia línea', () => {
    // Arrange (como src/material.js, que pega un literal después de un #include o de un #endif)
    const glsl = '\n  // la ola\n  float ola = 1.0;\n  #ifdef USE_X\n  ola = 0.0;\n  #endif\n  '

    // Act
    const pegado = '#endif' + minificarGlsl(glsl) + '#include <project_vertex>'

    // Assert
    expect(pegado.split('\n')).toEqual(['#endif', 'float ola=1.0;', '#ifdef USE_X', 'ola=0.0;', '#endif', '#include <project_vertex>'])
  })

  test('un comentario de línea al final, sin salto, queda: comenta lo que se pegue después', () => {
    // Arrange
    const glsl = 'float a; // y lo que siga'

    // Act
    const min = minificarGlsl(glsl)

    // Assert
    expect(min).toBe('float a; // y lo que siga')
  })

  test('sin espacio en los bordes, no agrega ninguno', () => {
    expect(minificarGlsl('vec3(1.0)')).toBe('vec3(1.0)')
  })
})

describe('minificarGlslDelModulo', () => {
  test('minifica el literal marcado con /* glsl */ y deja igual el resto del módulo', () => {
    // Arrange
    const modulo = `// un comentario de JS\nconst x = 1 // otro\n${literal('\n  // la luz\n  float luz;\n')}\nconst y = \`  // no es glsl\n\``

    // Act
    const min = minificarGlslDelModulo(modulo)

    // Assert
    expect(min).toBe(`// un comentario de JS\nconst x = 1 // otro\n${literal('\nfloat luz;\n')}\nconst y = \`  // no es glsl\n\``)
  })

  test('conserva cada interpolación, en orden, también las que llevan llaves y plantillas adentro', () => {
    // Arrange
    const modulo = 'export const S = /* glsl */ `\n  // primero\n  ${A}\n  float b = ${ {a:1}.a }; // b\n  ${xs.map((x) => `float ${x};`).join(\'\')}\n`'

    // Act
    const min = minificarGlslDelModulo(modulo)

    // Assert
    expect(min).toBe('export const S = /* glsl */ `\n${A}\nfloat b = ${ {a:1}.a };\n${xs.map((x) => `float ${x};`).join(\'\')}\n`')
  })

  test('un comentario que encierra una interpolación queda (su valor podría cerrarlo antes)', () => {
    // Arrange
    const modulo = 'export const S = /* glsl */ `\n  // usa ${N} muestras\n  /* a ${M}\n     b */ float a; // c\n`'

    // Act
    const min = minificarGlslDelModulo(modulo)

    // Assert
    expect(min).toBe('export const S = /* glsl */ `\n// usa ${N} muestras\n/* a ${M}\nb */ float a;\n`')
  })

  test('respeta los escapes del literal', () => {
    // Arrange
    const modulo = literal('\n  // con \\` adentro\n  #define X(a) \\\n    a\n')

    // Act
    const min = minificarGlslDelModulo(modulo)

    // Assert
    expect(valor(min)).toBe('\n#define X(a) a\n') // la barra antes del salto de línea es la continuación de JS
  })

  test('un módulo sin /* glsl */ vuelve igual', () => {
    // Arrange
    const modulo = 'const a = `// hola`\n'

    // Act
    const min = minificarGlslDelModulo(modulo)

    // Assert
    expect(min).toBe(modulo)
  })

  test('un literal sin cerrar es un error, no un módulo roto en silencio', () => {
    // Arrange
    const modulo = 'export const S = /* glsl */ `float a;'

    // Act
    const minificar = () => minificarGlslDelModulo(modulo)

    // Assert
    expect(minificar).toThrow(/sin cerrar/)
  })
})

describe('los shaders del sitio', () => {
  const carpeta = new URL('../../src/', import.meta.url).pathname
  const modulos = readdirSync(carpeta, { recursive: true })
    .filter((r) => r.endsWith('.js') && readFileSync(join(carpeta, r), 'utf8').includes('/* glsl */'))

  test('hay shaders que minificar', () => {
    expect(modulos.length).toBeGreaterThan(15)
  })

  test.each(modulos)('%s: sin comentarios, con las mismas palabras de GLSL y las mismas interpolaciones', async (ruta) => {
    // Arrange
    const codigo = readFileSync(join(carpeta, ruta), 'utf8')
    const literales = (c) => [...c.matchAll(/\/\* glsl \*\/\s*`/g)].length
    const interpolaciones = (c) => (c.match(/\$\{/g) ?? []).length
    // sin comentarios (los de JS se van igual de los dos lados), las mismas palabras en el mismo orden
    const palabras = (c) => c.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '').match(/\w+|\+\+|--|[-+*/=!<>]=|[^\s`]/g)

    // Act
    const min = minificarGlslDelModulo(codigo)

    // Assert
    expect(literales(min)).toBe(literales(codigo))
    expect(interpolaciones(min)).toBe(interpolaciones(codigo))
    expect(palabras(min)).toEqual(palabras(codigo))
    expect(min.length).toBeLessThan(codigo.length)
  })
})

describe('glslMinVite', () => {
  test('transforma los módulos de src/ con GLSL y deja pasar los demás', () => {
    // Arrange
    const plugin = glslMinVite()
    const con = literal('\n  // nada\n  float a;\n')

    // Act
    const hecho = plugin.transform(con, '/repo/src/shader/x.js')
    const otro = plugin.transform('const a = 1', '/repo/src/x.js')
    const css = plugin.transform(con, '/repo/src/x.css')

    // Assert
    expect(hecho.code).toBe(literal('\nfloat a;\n'))
    expect(otro).toBeNull()
    expect(css).toBeNull()
  })
})
