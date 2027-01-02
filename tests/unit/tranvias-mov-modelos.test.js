import { describe, test, expect } from 'vitest'
import { Box3 } from 'three'
import {
  geometriaVehiculo, geometriasDeTranvia, triangulos, TOPE_TRIANGULOS_TRANVIA, ESTILOS, traccionDe,
} from '../../src/tranvias-mov/modelos.js'
import { TRANVIAS } from '../../src/tranvias-mov/movimiento.js'

describe('modelos de tranvías (#735)', () => {
  test('los largos de la geometría cuadra con TRANVIAS (tope a tope en x)', () => {
    for (const traccion of ['animal', 'electrico']) {
      for (const v of TRANVIAS[traccion].vehiculos) {
        const g = geometriaVehiculo(traccion, v.tipo)
        g.computeBoundingBox()
        const box = g.boundingBox ?? new Box3().setFromBufferAttribute(g.attributes.position)
        const largo = box.max.x - box.min.x
        expect(largo, `${traccion} ${v.tipo}`).toBeGreaterThan(v.largoM * 0.7)
        expect(largo, `${traccion} ${v.tipo}`).toBeLessThan(v.largoM * 1.35)
      }
    }
  })

  test('bajo el tope de triángulos por composición', () => {
    for (const año of [1889, 1911]) {
      const tris = geometriasDeTranvia(año).reduce((s, { geometria }) => s + triangulos(geometria), 0)
      expect(tris, String(año)).toBeLessThanOrEqual(TOPE_TRIANGULOS_TRANVIA)
    }
  })

  test('1889 animal sin pértiga alta; 1911 eléctrico más alto por la pértiga', () => {
    expect(traccionDe(1889)).toBe('animal')
    const animal = geometriaVehiculo('animal', 'coche')
    animal.computeBoundingBox()
    const altoAnimal = animal.boundingBox.max.y
    const electrico = geometriaVehiculo('electrico', 'coche')
    electrico.computeBoundingBox()
    const altoElectrico = electrico.boundingBox.max.y
    expect(altoElectrico).toBeGreaterThan(altoAnimal + 0.8) // la pértiga
    expect(ESTILOS.animal.coche).toBeTruthy()
    expect(ESTILOS.electrico.coche).toBeTruthy()
  })

  test('el tiro de 1889 existe y el eléctrico no lleva tiro', () => {
    expect(TRANVIAS.animal.vehiculos.some((v) => v.tipo === 'tiro')).toBe(true)
    const g = geometriaVehiculo('animal', 'tiro')
    g.computeBoundingBox()
    const { min, max } = g.boundingBox
    expect(min.y).toBeCloseTo(0, 1) // pisa
    expect(max.y).toBeGreaterThan(1.6) // la cabeza, por encima del lomo
    expect(max.z - min.z).toBeGreaterThan(1.1) // dos a la par
    expect(TRANVIAS.electrico.vehiculos.some((v) => v.tipo === 'tiro')).toBe(false)
    expect(() => geometriaVehiculo('electrico', 'tiro')).toThrow(/tiro/)
  })
})
