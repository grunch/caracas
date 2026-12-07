import { describe, test, expect } from 'vitest'
import { compactarHitos, BYTES_POR_VERTICE } from '../../src/hitos/compactar.js'
import { crearMallaHitos } from '../../src/hitos/malla.js'
import { repartirHitosEnBaldosas } from '../../src/hitos/baldosas-hitos.js'
import { crearMaterialCiudad } from '../../src/material.js'

/** Tres vértices de un hito, con todo en float32, como salen del lienzo. */
function datosDePrueba({ normales = [0, 1, 0, 0.6, 0, -0.8, -1, 0, 0], hitos = [1234.4, 7, 3, 1, 1234.4, 7, 3, 0, 1234.4, 7, 8, 2], vidas = [1, 0, 3, 6, 6, 0] } = {}) {
  return {
    posiciones: new Float32Array([0, 0, 0, 4, 10, 0, 0, 10, 4]), normales: new Float32Array(normales), colores: new Float32Array(9).fill(0.5),
    hitos: new Float32Array(hitos), vidas: new Float32Array(vidas), anclas: new Float32Array(12), uvs: new Float32Array(6),
    indices: new Uint32Array([0, 1, 2]), rangos: [{ id: 'prueba', desde: 0, hasta: 3 }],
  }
}

describe('compactarHitos: los atributos de los hitos, en menos bytes (#614, fase 2.1)', () => {
  test('la normal va en bytes con signo: la misma dirección, a menos de medio grado', () => {
    // Act
    const { normales } = compactarHitos(datosDePrueba())

    // Assert
    expect(normales).toBeInstanceOf(Int8Array)
    expect([...normales]).toEqual([0, 127, 0, 76, 0, -102, -127, 0, 0])
    const [x, z] = [normales[3] / 127, normales[5] / 127]
    const grados = (Math.acos((x * 0.6 + z * -0.8) / Math.hypot(x, z)) * 180) / Math.PI
    expect(grados).toBeLessThan(0.5)
  })

  test('la vida va en bytes, exacta', () => {
    const { vidas } = compactarHitos(datosDePrueba())
    expect(vidas).toBeInstanceOf(Uint8Array)
    expect([...vidas]).toEqual([1, 0, 3, 6, 6, 0])
  })

  test('aHito va en enteros de 16 bits: la distancia a la plaza al metro, y semilla, material y apoyo exactos', () => {
    const { hitos } = compactarHitos(datosDePrueba())
    expect(hitos).toBeInstanceOf(Uint16Array)
    expect([...hitos]).toEqual([1234, 7, 3, 1, 1234, 7, 3, 0, 1234, 7, 8, 2])
  })

  test('lo demás no se toca: posición, color, ancla y uv siguen en float32, y son los mismos arreglos', () => {
    const datos = datosDePrueba()
    const compacto = compactarHitos(datos)
    for (const k of ['posiciones', 'colores', 'anclas', 'uvs', 'indices', 'rangos']) expect(compacto[k], k).toBe(datos[k])
  })

  test('no cambia los datos que recibe', () => {
    const datos = datosDePrueba()
    compactarHitos(datos)
    expect(datos.normales).toBeInstanceOf(Float32Array)
    expect(datos.hitos[0]).toBeCloseTo(1234.4, 3)
  })

  test('falla, en vez de recortar en silencio, si un valor no cabe en su tipo', () => {
    expect(() => compactarHitos(datosDePrueba({ vidas: [1, 0, 3, 6, 300, 0] }))).toThrow(/vida/)
    expect(() => compactarHitos(datosDePrueba({ vidas: [1, 0, 3, 6, 2.5, 0] }))).toThrow(/vida/)
    expect(() => compactarHitos(datosDePrueba({ hitos: [70000, 7, 3, 1, 1, 7, 3, 0, 1, 7, 8, 2] }))).toThrow(/aHito/)
    expect(() => compactarHitos(datosDePrueba({ hitos: [10, 7.5, 3, 1, 1, 7, 3, 0, 1, 7, 8, 2] }))).toThrow(/aHito/)
    expect(() => compactarHitos(datosDePrueba({ hitos: [-3, 7, 3, 1, 1, 7, 3, 0, 1, 7, 8, 2] }))).toThrow(/aHito/)
  })

  test('de 84 a 61 bytes por vértice', () => {
    expect(BYTES_POR_VERTICE).toEqual({ antes: 84, ahora: 61 })
    const c = compactarHitos(datosDePrueba())
    const bytes = ['posiciones', 'normales', 'colores', 'hitos', 'vidas', 'anclas', 'uvs'].reduce((s, k) => s + c[k].byteLength, 0)
    expect(bytes / 3).toBe(BYTES_POR_VERTICE.ahora)
  })
})

describe('la malla con los atributos compactos', () => {
  function malla(datos) {
    const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
    const { indices: indicesPorBaldosa, baldosas } = repartirHitosEnBaldosas(datos)
    return crearMallaHitos({ datos: { ...datos, indicesPorBaldosa, baldosas }, U })
  }

  test('la normal en bytes llega normalizada al shader (−1…1), y la vida y aHito como enteros sin normalizar', () => {
    // Act
    const { normal, aVida, aHito } = malla(compactarHitos(datosDePrueba())).geometry.attributes

    // Assert
    expect(normal.normalized).toBe(true)
    expect(normal.getY(0)).toBeCloseTo(1, 5)
    expect(aVida.normalized).toBe(false)
    expect(aVida.getY(1)).toBe(6)
    expect(aHito.normalized).toBe(false)
    expect(aHito.getX(0)).toBe(1234)
  })

  test('con los arreglos en float32 la malla sigue como antes', () => {
    const { normal } = malla(datosDePrueba()).geometry.attributes
    expect(normal.normalized).toBe(false)
    expect(normal.array).toBeInstanceOf(Float32Array)
  })

  test('las baldosas se reparten igual con los datos compactos: mismos tramos de vida', () => {
    const datos = datosDePrueba()
    const [a, b] = [repartirHitosEnBaldosas(datos), repartirHitosEnBaldosas(compactarHitos(datos))]
    expect(b.baldosas.map((x) => x.tramos)).toEqual(a.baldosas.map((x) => x.tramos))
    expect([...b.indices]).toEqual([...a.indices])
  })
})
