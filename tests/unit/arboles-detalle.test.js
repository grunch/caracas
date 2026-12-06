import { describe, test, expect } from 'vitest'
import { PerspectiveCamera } from 'three'
import { crearArboles, distanciaDeDetalle, distanciaACaja, DIST_DETALLE_M } from '../../src/arboles.js'
import { crearCoords } from '../../src/coords.js'
import { crearMaterialCiudad } from '../../src/material.js'

describe('distanciaDeDetalle: hasta dónde un árbol se dibuja entero (#614, 1.1)', () => {
  test('sale de los píxeles que ocupa el árbol: a 35° y 800 px de alto, unos 530 m', () => {
    // Act
    const d = distanciaDeDetalle({ fov: 35, altoPx: 800 })

    // Assert: un árbol de 10 m mide 24 px a esa distancia
    expect(d).toBeGreaterThan(500)
    expect(d).toBeLessThan(560)
  })

  test('con el doble de píxeles de alto, el doble de lejos', () => {
    expect(distanciaDeDetalle({ fov: 35, altoPx: 1600 })).toBeCloseTo(2 * distanciaDeDetalle({ fov: 35, altoPx: 800 }), 6)
  })

  test('con un campo de visión más abierto el árbol mide menos píxeles: se simplifica antes', () => {
    expect(distanciaDeDetalle({ fov: 70, altoPx: 800 })).toBeLessThan(distanciaDeDetalle({ fov: 35, altoPx: 800 }))
  })

  test('nunca pasa del corte de siempre, por grande que sea la pantalla', () => {
    expect(distanciaDeDetalle({ fov: 35, altoPx: 8000 })).toBe(DIST_DETALLE_M)
  })

  test('sin saber el tamaño de la vista, el corte de siempre', () => {
    expect(distanciaDeDetalle({ fov: 35, altoPx: null })).toBe(DIST_DETALLE_M)
    expect(distanciaDeDetalle({})).toBe(DIST_DETALLE_M)
  })
})

describe('distanciaACaja', () => {
  const caja = { x0: 0, x1: 100, y0: 0, y1: 20, z0: 0, z1: 100 }

  test('adentro, cero', () => {
    expect(distanciaACaja([50, 10, 50], caja)).toBe(0)
  })

  test('encima, la altura sobre la tapa: mirar una baldosa desde 1 km de alto es estar a 1 km de sus árboles', () => {
    expect(distanciaACaja([50, 1020, 50], caja)).toBe(1000)
  })

  test('al costado y en diagonal, hasta la arista o la esquina más cercana', () => {
    expect(distanciaACaja([-30, 10, 50], caja)).toBe(30)
    expect(distanciaACaja([103, 24, 112], caja)).toBe(13) // 3, 4 y 12
  })
})

describe('actualizar con el tamaño de la vista', () => {
  const coords = crearCoords({ ancho: 1000, alto: 1000, metro: 0.5, plaza: [500, 500] })
  const datos = {
    n: 1, x: new Uint16Array([500]), y: new Uint16Array([500]), radio: new Float32Array([3]),
    nace: new Uint16Array([0]), muere: new Uint16Array([0]), silvestre: new Uint8Array([0]),
  }
  const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
  const camaraEn = (x, y, z) => { const c = new PerspectiveCamera(35); c.position.set(x, y, z); c.updateMatrixWorld(); return c }

  test('a 800 m, un árbol que mide pocos píxeles va con la copa simple aunque esté a menos de 1.200 m', () => {
    // Arrange
    const arboles = crearArboles({ datos, coords, U })

    // Act
    const cuenta = arboles.actualizar({ camara: camaraEn(0, 800, 0), color: 1, altoPx: 800 })

    // Assert
    expect(cuenta).toEqual({ cerca: 0, lejos: 1 })
  })

  test('a 800 m, sin el tamaño de la vista, sigue entero (el corte de siempre)', () => {
    const arboles = crearArboles({ datos, coords, U })
    expect(arboles.actualizar({ camara: camaraEn(0, 800, 0), color: 1 })).toEqual({ cerca: 1, lejos: 0 })
  })

  test('a 200 m va entero también con el tamaño de la vista', () => {
    const arboles = crearArboles({ datos, coords, U })
    expect(arboles.actualizar({ camara: camaraEn(0, 200, 0), color: 1, altoPx: 800 })).toEqual({ cerca: 1, lejos: 0 })
  })

  test('la distancia es a la caja de la baldosa, no a su esfera: desde 900 m de alto sobre ella, copa simple', () => {
    // Arrange: dos árboles a 900 m uno del otro en la misma baldosa; su esfera mide más de 450 m de radio y
    // con ella la cámara, a 900 m de alto sobre el centro, quedaba a menos de 530 m «del grupo»
    const lejanos = { ...datos, n: 2, x: new Uint16Array([520, 2320]), y: new Uint16Array([520, 520]), radio: new Float32Array([3, 3]), nace: new Uint16Array([0, 0]), muere: new Uint16Array([0, 0]), silvestre: new Uint8Array([0, 0]) }
    const grande = crearCoords({ ancho: 4000, alto: 1000, metro: 0.5, plaza: [500, 500] })
    const arboles = crearArboles({ datos: lejanos, coords: grande, U })
    expect(arboles.userData.grupos).toHaveLength(1)

    // Act
    const cuenta = arboles.actualizar({ camara: camaraEn(460, 900, 10), color: 1, altoPx: 800 })

    // Assert
    expect(cuenta).toEqual({ cerca: 0, lejos: 2 })
  })
})
