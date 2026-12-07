import { describe, test, expect } from 'vitest'
import { ATRIBUTOS, PASO_ANCLA_M, paqueteDeGeometria, anclaDeVertice } from '../../src/ciudad.js'
import { pasoDeAncla } from '../../src/ancla.js'
import { PASO_POSICION_M } from '../../src/posicion-compacta.js'
import { crearMaterialCiudad, crearMaterialSombraCiudad } from '../../src/material.js'

/** Lo que da extruirCasas para dos vértices de una casa cuyo centro está en (`cx`, `cz`). */
function crudo({ posiciones = [4000.25, 0, -1200.5, 4010.75, 6, -1190.25], centro = [4005.13, -1195.37] } = {}) {
  const n = posiciones.length / 3
  return {
    posiciones: new Float32Array(posiciones), normales: new Float32Array(n * 3), info: new Float32Array(n * 4), vidas: new Float32Array(n * 2),
    anclas: new Float32Array(Array.from({ length: n }, () => centro).flat()), paredes: new Float32Array(n * 3), cubiertas: new Float32Array(n * 4),
    historias: new Float32Array(n * 2), indices: new Uint32Array([0, 1, 0]),
  }
}

describe('el ancla de cada casa, en enteros de 16 bits (#614, fase 2.2)', () => {
  test('aAncla va en Int16: 4 bytes por vértice en vez de 8', () => {
    expect(ATRIBUTOS.aAncla.Tipo).toBe(Int16Array)
    expect(paqueteDeGeometria(crudo()).atributos.aAncla).toBeInstanceOf(Int16Array)
  })

  test('guarda lo que hay del vértice al ancla, en pasos de PASO_ANCLA_M', () => {
    // Act
    const { aAncla } = paqueteDeGeometria(crudo({ posiciones: [100, 0, 200, 110, 6, 190], centro: [105, 195] })).atributos

    // Assert: del primer vértice, +5 m y −5 m; del segundo, −5 m y +5 m
    expect([...aAncla]).toEqual([5, -5, -5, 5].map((m) => Math.round(m / PASO_ANCLA_M)))
  })

  test('el ancla que se reconstruye (vértice + desplazamiento) queda a menos de un paso de la original, lejos del origen también', () => {
    // Arrange
    const c = crudo()
    const paquete = paqueteDeGeometria(c)

    // Act + Assert
    for (let k = 0; k < 2; k++) {
      const [x, z] = anclaDeVertice(paquete, k)
      expect(Math.abs(x - c.anclas[k * 2])).toBeLessThan(PASO_ANCLA_M)
      expect(Math.abs(z - c.anclas[k * 2 + 1])).toBeLessThan(PASO_ANCLA_M)
    }
  })

  test('el paso es fino: mover el ancla un paso cambia la altura del terreno menos de un centímetro en una cuesta del 30 %', () => {
    expect(PASO_ANCLA_M * 0.3).toBeLessThan(0.01)
  })

  test('una casa común no cambia: paso de posición de 1/64 m y ancla en pasos de 2 cm', () => {
    const paquete = paqueteDeGeometria(crudo())
    expect(paquete.paso).toBe(PASO_POSICION_M)
    expect(pasoDeAncla(paquete.paso)).toBe(PASO_ANCLA_M)
  })

  test('una casa enorme (sus puntas a 700 m del ancla) no tumba la baldosa: usa un paso más grande, como la posición', () => {
    // Arrange: el desplazamiento no cabe en 16 bits de 2 cm (±655 m)
    const c = crudo({ posiciones: [-700, 0, 0, 700, 6, 10], centro: [0, 5] })

    // Act
    const paquete = paqueteDeGeometria(c)

    // Assert: carga, con el paso doblado, y el ancla que se reconstruye sigue a menos de un paso de la original
    expect(paquete.paso).toBeGreaterThan(PASO_POSICION_M)
    for (let k = 0; k < 2; k++) {
      const [x, z] = anclaDeVertice(paquete, k)
      expect(Math.abs(x - c.anclas[k * 2])).toBeLessThan(pasoDeAncla(paquete.paso))
      expect(Math.abs(z - c.anclas[k * 2 + 1])).toBeLessThan(pasoDeAncla(paquete.paso))
    }
  })

  test('aunque el ancla quede fuera de la casa (dato roto), tampoco falla ni recorta', () => {
    const c = crudo({ posiciones: [0, 0, 0, 1, 0, 1], centro: [40000 * PASO_ANCLA_M, 0] })
    const paquete = paqueteDeGeometria(c)
    expect(Math.abs(anclaDeVertice(paquete, 0)[0] - c.anclas[0])).toBeLessThan(pasoDeAncla(paquete.paso))
  })

  test('un ancla que no es un número sí falla, y lo dice', () => {
    expect(() => paqueteDeGeometria(crudo({ centro: [Infinity, 0] }))).toThrow(/ancla/)
    expect(() => paqueteDeGeometria(crudo({ centro: [NaN, 0] }))).toThrow(/ancla/)
  })

  test('lo que queda en float32 viaja sin copia: es el mismo arreglo', () => {
    const c = crudo()
    expect(paqueteDeGeometria(c).atributos.aPared).toBe(c.paredes)
  })
})

describe('el shader arma el ancla con el vértice', () => {
  const { U, material } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  function vertice() {
    const s = { uniforms: {}, vertexShader: '#include <common>\nvoid main() {\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n}', fragmentShader: '#include <common>\nvoid main() {\n#include <color_fragment>\n}' }
    material.onBeforeCompile(s)
    return s.vertexShader
  }
  // el paso del ancla sigue al de la posición, que la malla lleva en la escala de su matriz: × 1 en una baldosa común
  const LINEA = `vec2 ancla = enMundo.xz + aAncla * ${PASO_ANCLA_M} * (modelMatrix[0][0] * ${1 / PASO_POSICION_M}.0);`

  test('el de la ciudad y el de sombra reconstruyen el ancla igual, y la usan para apoyar la casa', () => {
    for (const v of [vertice(), crearMaterialSombraCiudad(U).vertexShader]) {
      expect(v).toContain(LINEA)
      expect(v).toContain('sueloEn(ancla)')
      expect(v).toContain('apoyoCasa(ancla, transformed.xz, enMundo.y < 0.01)')
      expect(v).not.toContain('sueloEn(aAncla)')
    }
  })
})
