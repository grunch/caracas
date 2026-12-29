import { describe, expect, test } from 'vitest'
import { Color, MathUtils } from 'three'
import { MAT } from '../../src/hitos/lienzo.js'
import { fuerzaDeRelieve } from '../../src/graficos/atlas-visita.js'
import { acabadoCiudad, reflejoDeHito } from '../../src/graficos/reflejo.js'
import { relieveVisita } from '../../src/graficos/relieve-visita.js'
import { GLSL_FACHADA } from '../../src/shader/fachada.js'
import { GLSL_ACABADO_VANOS } from '../../src/shader/acabado-vanos.js'

// El relieve de cerca es el grano del friso: solo va en las paredes de cal y en los suelos ásperos. Lo demás (puertas,
// tejas, madera, granito, bronce, copas) ya trae su dibujo. Las expresiones son GLSL que también es JS válido:
// se evalúan las mismas que llegan a la GPU.
const cuerpoDe = (glsl, firma) => glsl.split(firma)[1]?.split('\n  }')[0] ?? 'throw new Error("falta la función")'
const celdaHito = (mat) => new Function('es', cuerpoDe(reflejoDeHito, 'float celdaHito() {'))((m) => m === mat)
const celdaCiudad = new Function('piso', 'techo', cuerpoDe(acabadoCiudad, 'float celdaCiudad(float piso, float techo) {'))
const evaluar = new Function('es', 'smoothstep', 'abs', 'dot', 'vec3', 'n', 'tono', `return ${fuerzaDeRelieve('n', 'tono')}`)
const fuerza = (mat, color, y = 0) => evaluar((m) => m === mat, (a, b, x) => MathUtils.smoothstep(x, a, b), Math.abs,
  (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), (...v) => v, { y }, new Color(color).toArray())
const SIN_RELIEVE = -1
const CAL = 0
const ASPERO = 3

describe('el relieve de cerca, en los hitos', () => {
  test('una pared de cal lo lleva entero', () => {
    for (const color of ['#f2eadd', '#f0e4c9', '#e6d9ba']) expect(fuerza(MAT.LISO, color)).toBeGreaterThan(0.95)
    expect(celdaHito(MAT.LISO)).toBe(CAL)
  })

  test('el granito y el bronce del monumento, el hierro y las copas no', () => {
    for (const color of ['#5e6260', '#41584b', '#253e38', '#3e6247', '#587952']) expect(fuerza(MAT.LISO, color)).toBeLessThan(0.02)
  })

  test('las tejas, la madera y el sillar tampoco: ya tienen su dibujo', () => {
    for (const m of [MAT.TEJA, MAT.MADERA, MAT.VANO, MAT.SILLAR]) expect(celdaHito(m)).toBe(SIN_RELIEVE)
  })

  test('la tierra del mercado, los caminos y la piedra siguen ásperos', () => {
    for (const m of [MAT.TIERRA_PLAZA, MAT.CAMINO, MAT.PIEDRA]) {
      expect(celdaHito(m)).toBe(ASPERO)
      expect(fuerza(m, '#ba9e75', 1)).toBe(1)
    }
  })
})

describe('el relieve de cerca, en las casas', () => {
  test('solo en las paredes: ni en los techos ni en el suelo', () => {
    expect(celdaCiudad(0, 0)).toBe(CAL)
    expect(celdaCiudad(0, 1)).toBe(SIN_RELIEVE)
    expect(celdaCiudad(1, 0)).toBe(SIN_RELIEVE)
  })

  test('la fachada marca sus puertas y ventanas para dejarlas lisas', () => {
    const vano = GLSL_FACHADA.split('void vano(')[1].split('\n  }')[0]
    expect(vano).toContain('sinFriso(lleno(caja(q, e)')
    // antes de que la vidriera salga por su cuenta
    expect(vano.indexOf('sinFriso(')).toBeLessThan(vano.indexOf('vidriera('))
    // se declara antes de los adornos, que también la usan
    expect(GLSL_FACHADA.indexOf('void sinFriso(')).toBeLessThan(GLSL_FACHADA.indexOf('void marco('))
  })

  // Con un margen fijo de 16 cm, los 6 cm de afuera de un marco de 22 seguían rugosos: cada adorno apaga el
  // relieve con la misma máscara con la que se dibuja.
  test.each([
    ['marco', ['lleno(dm, w)', 'max(cornisita, lleno(fronton, w))', 'max(dintel, clave)']],
    ['volada', ['max(max(bastidor, repisa), sombrerete)']],
    ['balcon', ['max(losa, hierro)']],
    ['vidriera', ['letrero']],
  ])('%s: todo lo que dibuja sobre la pared queda liso', (nombre, mascaras) => {
    const cuerpo = cuerpoDe(GLSL_ACABADO_VANOS, `void ${nombre}(`)
    for (const m of mascaras) expect(cuerpo).toContain(`sinFriso(${m});`)
  })

  test('es un grano, no un papel arrugado: a lo sumo inclina la luz unos grados', () => {
    const intensidad = Number(relieveVisita.match(/gradiente\*([\d.]+)\*peso/)[1])
    expect(intensidad).toBeGreaterThan(0)
    expect(intensidad).toBeLessThanOrEqual(0.04)
  })
})
