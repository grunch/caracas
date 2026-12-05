// Los modelos de los trenes (#554, T82.TREN.4): src/trenes/modelos.js, geometría hecha en código, una por tipo de
// vehículo, con el largo de src/trenes/movimiento.js (TRENES) y bajo un tope de triángulos por tren completo.
import { describe, test, expect } from 'vitest'
import { Box3 } from 'three'
import {
  ESTILOS, ELECTRIFICACION, TOPE_TRIANGULOS_TREN, geometriaVehiculo, geometriasDeTren, traccion, triangulos,
} from '../../src/trenes/modelos.js'
import { TRENES } from '../../src/trenes/movimiento.js'

const LINEAS = ['la-guaira', 'central', 'gran-ferrocarril']
const caja = (g) => new Box3().setFromBufferAttribute(g.attributes.position)

describe('cada vehículo tiene el largo de su constante', () => {
  for (const linea of LINEAS) {
    for (const { tipo, largoM } of TRENES[linea].vehiculos.filter((v, k, a) => a.findIndex((w) => w.tipo === v.tipo) === k)) {
      test(`${linea} · ${tipo}: ${largoM} m entre topes, centrado, sobre el riel y de ancho plausible`, () => {
        // Arrange
        const g = geometriaVehiculo(linea, tipo)

        // Act
        const b = caja(g)

        // Assert: de tope a tope el largo de movimiento.js, centrado en x; las ruedas en el riel (y = 0)
        expect(b.max.x - b.min.x).toBeCloseTo(largoM, 2)
        expect(b.max.x + b.min.x).toBeCloseTo(0, 2)
        expect(b.min.y).toBeCloseTo(0, 2)
        expect(b.max.z - b.min.z).toBeLessThanOrEqual(ESTILOS[linea].anchoM + 1e-6)
        expect(b.max.z - b.min.z).toBeGreaterThan(1.8)
        expect(b.max.y).toBeLessThan(4.6)
      })
    }
  }

  test('un tipo que el tren no lleva es un error, no una caja vacía', () => {
    expect(() => geometriaVehiculo('la-guaira', 'tender')).toThrow(/la-guaira/)
    expect(() => geometriaVehiculo('tranvia', 'coche')).toThrow(/tranvia/)
  })
})

describe('el tren completo', () => {
  for (const linea of LINEAS) {
    test(`${linea}: una geometría por tipo, con color y normal, sin texturas, y el tren entero bajo el tope`, () => {
      // Arrange
      const tipos = geometriasDeTren(linea)

      // Act: los triángulos del tren entero, cada vehículo con los de su tipo
      const total = TRENES[linea].vehiculos.reduce((s, v) => s + triangulos(tipos.find((t) => t.tipo === v.tipo).geometria), 0)

      // Assert
      expect(tipos.map((t) => t.tipo)).toEqual([...new Set(TRENES[linea].vehiculos.map((v) => v.tipo))])
      for (const { geometria } of tipos) {
        expect(Object.keys(geometria.attributes).sort()).toEqual(['aColor', 'normal', 'position'])
        expect(geometria.index).not.toBeNull()
      }
      expect(total).toBeLessThanOrEqual(TOPE_TRIANGULOS_TREN)
      expect(total).toBeGreaterThan(800) // un tren de verdad, no una caja
    })
  }

  test('la locomotora va al frente (+x): la chimenea está en la mitad delantera', () => {
    for (const linea of LINEAS) {
      const g = geometriaVehiculo(linea, 'locomotora')
      const pos = g.attributes.position
      // el punto más alto de la locomotora es la chimenea
      let [xAlto, yAlto] = [0, -Infinity]
      for (let i = 0; i < pos.count; i++) if (pos.getY(i) > yAlto) [xAlto, yAlto] = [pos.getX(i), pos.getY(i)]
      expect(xAlto).toBeGreaterThan(0)
    }
  })
})

describe('cada línea se distingue', () => {
  test('La Guaira y el Central son tanque, pero de distinto color y proporción', () => {
    const [lg, ce] = [ESTILOS['la-guaira'], ESTILOS.central]
    expect(lg.locomotora.cuerpo).not.toBe(ce.locomotora.cuerpo)
    expect(lg.coche.cuerpo).not.toBe(ce.coche.cuerpo)
    // la de La Guaira, con la chimenea más alta; la del Central, más larga y baja
    const alto = (linea) => caja(geometriaVehiculo(linea, 'locomotora')).max.y
    expect(alto('la-guaira')).toBeGreaterThan(alto('central') + 0.2)
  })

  test('el Gran Ferrocarril es el más grande: locomotora más alta y coches más largos y anchos', () => {
    const b = (linea, tipo) => caja(geometriaVehiculo(linea, tipo))
    const gf = b('gran-ferrocarril', 'coche')
    for (const linea of ['la-guaira', 'central']) {
      expect(gf.max.z - gf.min.z).toBeGreaterThan(b(linea, 'coche').max.z - b(linea, 'coche').min.z)
      expect(b('gran-ferrocarril', 'locomotora').max.y).toBeGreaterThan(b('central', 'locomotora').max.y)
    }
  })

  test('los estilos dicen que son ilustrativos', () => {
    expect(ESTILOS.nota).toMatch(/ilustrativ/i)
  })
})

describe('La Guaira eléctrica desde 1928', () => {
  test('en 1889 y 1911 va a vapor; en 1936 y 1946, eléctrica; las demás líneas, siempre a vapor', () => {
    expect([1889, 1911, 1936, 1946].map((año) => traccion('la-guaira', año))).toEqual(['vapor', 'vapor', 'electrica', 'electrica'])
    expect([1889, 1936, 1946].map((año) => traccion('gran-ferrocarril', año))).toEqual(['vapor', 'vapor', 'vapor'])
    expect(traccion('central', 1936)).toBe('vapor')
    expect(ELECTRIFICACION['la-guaira'].año).toBe(1928)
    expect(ELECTRIFICACION['la-guaira'].fuente).toMatch(/^https:\/\//)
  })

  test('la eléctrica: el mismo largo, sin chimenea (lo más alto es el pantógrafo, sobre el medio) y bajo el tope', () => {
    // Arrange
    const g = geometriaVehiculo('la-guaira', 'locomotora', 1936)
    const vapor = geometriaVehiculo('la-guaira', 'locomotora', 1911)
    const b = caja(g)
    const pos = g.attributes.position

    // Act: dónde queda lo más alto
    let [xAlto, yAlto] = [0, -Infinity]
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > yAlto) [xAlto, yAlto] = [pos.getX(i), pos.getY(i)]

    // Assert
    expect(b.max.x - b.min.x).toBeCloseTo(TRENES['la-guaira'].vehiculos[0].largoM, 2)
    expect(b.min.y).toBeCloseTo(0, 2)
    expect(b.max.z - b.min.z).toBeLessThanOrEqual(ESTILOS['la-guaira'].anchoM + 1e-6)
    expect(Math.abs(xAlto)).toBeLessThan(1.5)
    expect(yAlto).toBeLessThan(4.6)
    expect(triangulos(g)).not.toBe(triangulos(vapor))
    const total = triangulos(g) + 3 * triangulos(geometriaVehiculo('la-guaira', 'coche', 1936))
    expect(total).toBeLessThanOrEqual(TOPE_TRIANGULOS_TREN)
    expect(geometriasDeTren('la-guaira', 1936).find((t) => t.tipo === 'locomotora').geometria.index.count).toBe(g.index.count)
  })
})
