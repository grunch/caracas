import { describe, test, expect } from 'vitest'
import { crearLienzo, MAT, APOYO } from '../../src/hitos/lienzo.js'
import { suelo } from '../../src/hitos/suelo.js'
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
  const apoyos = new Set()
  for (let i = 3; i < d.hitos.length; i += 4) apoyos.add(d.hitos[i])
  return { apoyos, anclas: d.anclas, posiciones: d.posiciones, puntos, normales, materiales, triangulos: d.indices.length / 3, sano: d.posiciones.every(Number.isFinite) && d.normales.every(Number.isFinite) }
}
// un cuadro de 10 × 6 m partido en dos triángulos (girados en sentidos distintos) y un triángulo suelto
const CUADRO = [[[0, 0], [10, 0], [10, 6]], [[0, 0], [0, 6], [10, 6]]]
const SUELTO = [[20, 0], [24, 0], [20, 3]]

describe('suelo: una losa de triángulos con pared solo en su borde', () => {
  test('techo a la altura pedida y pared solo en las aristas que no comparte: 2 + 2·4 triángulos el cuadro', () => {
    const d = dibujar((p) => suelo(p, { triangulos: CUADRO, alto: 0.15 }))
    expect(d.sano).toBe(true)
    expect(d.triangulos).toBe(2 + 2 * 4)
    const [as, ys, bs] = [0, 1, 2].map((e) => d.puntos.map((q) => q[e]))
    expect([Math.min(...as), Math.max(...as), Math.min(...bs), Math.max(...bs)]).toEqual([0, 10, 0, 6])
    expect(Math.min(...ys)).toBe(0)
    expect(Math.max(...ys)).toBeCloseTo(0.15, 6)
    // el techo mira hacia arriba: dos triángulos enteros con la normal vertical; nada mira hacia abajo
    expect(d.normales.filter(([, ny]) => ny > 0.99).length).toBe(2 * 3)
    expect(d.normales.some(([, ny]) => ny < -0.5)).toBe(false)
  })

  test('cuesta mucho menos que los mismos triángulos como prismas, que levantan pared en cada arista', () => {
    const tris = [...CUADRO, SUELTO]
    const losa = dibujar((p) => suelo(p, { triangulos: tris, alto: 0.15 }))
    const caja = dibujar((p) => prismas(p, { poligonos: tris, alto: 0.15 }))
    expect(losa.triangulos).toBe(3 + 2 * (4 + 3))
    expect(caja.triangulos).toBe(3 * 7)
  })

  test('las paredes miran hacia afuera del borde', () => {
    const d = dibujar((p) => suelo(p, { triangulos: CUADRO, alto: 1 }))
    for (let k = 0; k < d.puntos.length; k++) {
      const [nx, ny, nz] = d.normales[k]
      if (Math.abs(ny) > 0.5) continue
      const [x, , z] = d.puntos[k]
      expect(nx * (x - 5) + nz * (z - 3)).toBeGreaterThan(0)
    }
  })

  test('material liso por omisión, o el pedido; rechaza un alto que no sea positivo', () => {
    expect(dibujar((p) => suelo(p, { triangulos: CUADRO, alto: 0.15 })).materiales).toEqual(new Set([MAT.LISO]))
    expect(dibujar((p) => suelo(p, { triangulos: CUADRO, alto: 0.15, mat: MAT.JARDIN })).materiales).toEqual(new Set([MAT.JARDIN]))
    expect(() => dibujar((p) => suelo(p, { triangulos: CUADRO, alto: 0 }))).toThrow(/alto/)
  })

  test('es una parte de los hitos, y cada vértice va sobre el suelo dibujado que tiene debajo', () => {
    expect(typeof parteDe('suelo')).toBe('function')
    const d = dibujar((p) => parteDe('suelo')(p, { triangulos: CUADRO, alto: 0.15 }))
    expect(d.triangulos).toBe(10)
    expect(d.apoyos).toEqual(new Set([APOYO.SUELO]))
    for (let i = 0; i < d.posiciones.length / 3; i++) {
      expect(d.anclas[i * 4]).toBeCloseTo(d.posiciones[i * 3], 5) // el ancla de cada vértice es él mismo
      expect(d.anclas[i * 4 + 1]).toBeCloseTo(d.posiciones[i * 3 + 2], 5)
    }
  })
})
