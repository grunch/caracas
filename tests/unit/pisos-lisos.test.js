import { describe, expect, test } from 'vitest'
import { MathUtils } from 'three'
import { MAT } from '../../src/hitos/lienzo.js'
import * as atlas from '../../src/graficos/atlas-visita.js'

// Cuánto relieve lleva cada material de los hitos según la inclinación de la cara. Es GLSL, pero la expresión
// también es JS válido: se evalúa la misma que llega a la GPU.
const expresion = atlas.fuerzaDeRelieve('n', 'tono')
const CLARO = [1, 1, 1] // el tono de una pared de cal; lo oscuro no lleva relieve (relieve-friso.test.js)
const evaluar = new Function('es', 'smoothstep', 'abs', 'dot', 'vec3', 'n', 'tono', `return ${expresion}`)
const fuerza = (mat, y) => evaluar((m) => m === mat, (a, b, x) => MathUtils.smoothstep(x, a, b), Math.abs,
  (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), (...v) => v, { y }, CLARO)
const PISO = 1
const PARED = 0

describe('el relieve de cal en los hitos', () => {
  test('un piso liso no lo lleva, ni con la pendiente de la plaza: sus baldosas son lisas', () => {
    expect(fuerza(MAT.LISO, PISO)).toBe(0)
    expect(fuerza(MAT.LISO, Math.cos(Math.atan(0.1)))).toBe(0)
  })

  test('las paredes lisas conservan su friso', () => {
    expect(fuerza(MAT.LISO, PARED)).toBe(1)
  })

  test('en lo curvo se apaga de a poco: una cúpula o una copa no muestran un borde', () => {
    const pasos = Array.from({ length: 91 }, (_, g) => fuerza(MAT.LISO, Math.sin(MathUtils.degToRad(g))))
    const saltos = pasos.slice(1).map((v, i) => Math.abs(v - pasos[i]))
    expect(Math.max(...saltos)).toBeLessThan(0.12)
    expect(pasos.at(-1)).toBe(0)
  })

  test('los suelos ásperos lo conservan entero: tierra, piedra, caminos y tejas', () => {
    for (const m of [MAT.TIERRA_PLAZA, MAT.PIEDRA, MAT.CAMINO, MAT.TEJA]) expect(fuerza(m, PISO)).toBe(1)
  })
})
