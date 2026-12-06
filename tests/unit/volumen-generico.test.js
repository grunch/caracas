import { describe, test, expect } from 'vitest'
import { areaConSigno } from '../../src/poligono.js'
import { piezasConPatios, pisosGenericos, volumenGenerico, ALTO_PISO_PUBLICO_M } from '../../src/hitos/volumen-generico.js'

const area = (ps) => ps.reduce((s, p) => s + Math.abs(areaConSigno(p)), 0)
const cuadrado = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]

describe('piezasConPatios: el contorno convexo menos sus patios, en piezas convexas', () => {
  test('sin patios devuelve el contorno entero', () => {
    // Arrange
    const exterior = cuadrado(0, 0, 100, 80)
    // Act
    const piezas = piezasConPatios(exterior, [])
    // Assert
    expect(area(piezas)).toBeCloseTo(8000, 6)
  })

  test('el área de las piezas es la del contorno menos la de los patios', () => {
    const exterior = [[10, 0], [100, 8], [98, 100], [0, 90]]
    const patios = [cuadrado(20, 30, 40, 50), cuadrado(60, 40, 85, 65)]
    const piezas = piezasConPatios(exterior, patios)
    expect(area(piezas)).toBeCloseTo(Math.abs(areaConSigno(exterior)) - 400 - 625, 6)
  })

  test('ninguna pieza tiene su centro dentro de un patio', () => {
    const patio = cuadrado(20, 30, 40, 50)
    const piezas = piezasConPatios(cuadrado(0, 0, 100, 100), [patio])
    const centro = (p) => [0, 1].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length)
    for (const p of piezas) {
      const [cx, cy] = centro(p)
      expect(cx > 20 && cx < 40 && cy > 30 && cy < 50).toBe(false)
    }
  })

  test('rechaza un contorno cóncavo: las piezas saldrían mal', () => {
    const concavo = [[0, 0], [100, 0], [50, 20], [100, 100], [0, 100]]
    expect(() => piezasConPatios(concavo, [])).toThrow(/convexo/)
  })
})

describe('pisosGenericos: la regla del generador para un edificio rayado (tools/geo/vectorizar.py)', () => {
  test('más de 2000 m² son tres pisos; hasta 2000, dos', () => {
    expect(pisosGenericos(2000.1)).toBe(3)
    expect(pisosGenericos(2000)).toBe(2)
    expect(pisosGenericos(120)).toBe(2)
  })
})

describe('volumenGenerico: un hito de envolvente con la planta del plano y la altura de la regla', () => {
  const base = {
    id: 'prueba', nombre: 'Prueba', x: 100, y: 100, nace: 3, muere: 0, fuente: 'plano', verificar: ['nada'],
    exterior: cuadrado(0, 0, 200, 200), patios: [cuadrado(50, 50, 70, 70)],
  }

  test('reserva el contorno exterior y la planta son las piezas sin los patios', () => {
    const h = volumenGenerico(base)
    expect(h.suprime).toEqual([base.exterior])
    expect(h.sinArboles).toEqual([base.exterior])
    expect(area(h.planta)).toBeCloseTo(40000 - 400, 6)
  })

  test('la altura es la de la regla: 0,5 m/px, (40000 − 400) px² = 9900 m², tres pisos de edificio público', () => {
    const h = volumenGenerico(base)
    expect(h.partes).toHaveLength(1)
    expect(h.partes[0].tipo).toBe('prismas')
    expect(h.partes[0].alto).toBe(3 * ALTO_PISO_PUBLICO_M)
  })

  test('las piezas van en metros del marco del hito, derecho con el plano', () => {
    const h = volumenGenerico(base)
    const todos = h.partes[0].poligonos.flat()
    expect(Math.min(...todos.map((v) => v[0]))).toBeCloseTo(-50, 6)
    expect(Math.max(...todos.map((v) => v[0]))).toBeCloseTo(50, 6)
  })

  test('lleva su vida, su fuente y lo que no tiene fuente', () => {
    const h = volumenGenerico(base)
    expect([h.nace, h.muere, h.eje]).toEqual([3, 0, [1, 0]])
    expect(h.verificar.length).toBeGreaterThan(1)
    expect(h.verificar.join(' ')).toMatch(/altura/i)
  })
})
