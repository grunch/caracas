import { describe, test, expect } from 'vitest'
import { crearLienzo, MAT } from '../../src/hitos/lienzo.js'
import { prismas } from '../../src/hitos/prisma.js'
import { parteDe } from '../../src/hitos/partes.js'

function dibujar(fn) {
  const lienzo = crearLienzo()
  fn(lienzo.hito({ origen: { x: 0, z: 0 } }))
  const d = lienzo.datos()
  const puntos = []
  for (let i = 0; i < d.posiciones.length; i += 3) puntos.push([d.posiciones[i], d.posiciones[i + 1], d.posiciones[i + 2]])
  const normales = []
  for (let i = 0; i < d.normales.length; i += 3) normales.push([d.normales[i], d.normales[i + 1], d.normales[i + 2]])
  const materiales = new Set()
  for (let i = 2; i < d.hitos.length; i += 4) materiales.add(d.hitos[i])
  return { puntos, normales, materiales, indices: d.indices, triangulos: d.indices.length / 3, sano: d.posiciones.every(Number.isFinite) && d.normales.every(Number.isFinite) }
}
const CUADRO = [[0, 0], [10, 0], [10, 6], [0, 6]]
const TRAPECIO = [[20, -4], [30, -2], [30, 8], [20, 4]]

describe('prismas: plantas convexas levantadas a una altura, con techo plano', () => {
  test('cada polígono queda en su lugar del marco: a sobre el eje, b a su derecha, y sube hasta el alto pedido', () => {
    // Arrange / Act
    const d = dibujar((p) => prismas(p, { poligonos: [CUADRO], alto: 8 }))

    // Assert
    expect(d.sano).toBe(true)
    const [as, ys, bs] = [0, 1, 2].map((e) => d.puntos.map((p) => p[e]))
    expect([Math.min(...as), Math.max(...as)]).toEqual([0, 10])
    expect([Math.min(...bs), Math.max(...bs)]).toEqual([0, 6])
    expect([Math.min(...ys), Math.max(...ys)]).toEqual([0, 8])
  })

  test('lleva techo y paredes, sin piso: un polígono de n lados son n − 2 triángulos de techo y 2n de pared', () => {
    const d = dibujar((p) => prismas(p, { poligonos: [CUADRO, TRAPECIO], alto: 5 }))
    expect(d.triangulos).toBe(2 * (2 + 8))
    // el techo mira hacia arriba y está entero a la altura pedida
    const arriba = d.normales.filter(([, ny]) => ny > 0.99).length
    expect(arriba).toBe(2 * 2 * 3)
    expect(d.normales.some(([, ny]) => ny < -0.5)).toBe(false)
  })

  test('las paredes miran hacia afuera, venga el polígono en un sentido o en el otro', () => {
    for (const poligono of [CUADRO, [...CUADRO].reverse()]) {
      const d = dibujar((p) => prismas(p, { poligonos: [poligono], alto: 4 }))
      const centro = [5, 3]
      for (let k = 0; k < d.puntos.length; k++) {
        const [nx, ny, nz] = d.normales[k]
        if (Math.abs(ny) > 0.5) continue
        const [x, , z] = d.puntos[k]
        expect(nx * (x - centro[0]) + nz * (z - centro[1])).toBeGreaterThan(0)
      }
    }
  })

  test('las paredes bajan al terreno (pie) y el material es liso por omisión', () => {
    const d = dibujar((p) => prismas(p, { poligonos: [CUADRO], alto: 4 }))
    expect(d.puntos.some(([, y]) => y === 0)).toBe(true)
    expect(d.materiales).toEqual(new Set([MAT.LISO]))
  })

  test('rechaza un polígono de menos de tres vértices o un alto que no es positivo', () => {
    const p = crearLienzo().hito({ origen: { x: 0, z: 0 } })
    expect(() => prismas(p, { poligonos: [[[0, 0], [1, 1]]], alto: 3 })).toThrow(/tres vértices/)
    expect(() => prismas(p, { poligonos: [CUADRO], alto: 0 })).toThrow(/alto/)
  })

  test('rechaza un polígono cóncavo o sin área: el techo en abanico solo vale para convexos', () => {
    const p = crearLienzo().hito({ origen: { x: 0, z: 0 } })
    const ele = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]]
    expect(() => prismas(p, { poligonos: [ele], alto: 3 })).toThrow(/convexos/)
    expect(() => prismas(p, { poligonos: [[...ele].reverse()], alto: 3 })).toThrow(/convexos/)
    expect(() => prismas(p, { poligonos: [[[0, 0], [5, 0], [10, 0]]], alto: 3 })).toThrow(/convexos/)
    // un vértice alineado en un lado no lo vuelve cóncavo
    expect(() => prismas(p, { poligonos: [[[0, 0], [5, 0], [10, 0], [10, 6], [0, 6]]], alto: 3 })).not.toThrow()
  })

  test('está registrado como tipo de parte', () => {
    const d = dibujar((p) => parteDe('prismas')(p, { poligonos: [CUADRO], alto: 3 }))
    expect(d.triangulos).toBe(10)
  })
})
