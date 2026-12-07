import { describe, test, expect } from 'vitest'
import { Sphere, MeshBasicMaterial } from 'three'
import { PASO_POSICION_M, compactarPosiciones, posicionDeVertice } from '../../src/posicion-compacta.js'
import { ATRIBUTOS, PASO_ANCLA_M, paqueteDeGeometria, anclaDeVertice } from '../../src/ciudad.js'
import { geometriaDePaquete } from '../../src/ciudad-geometria.js'
import { crearCasas } from '../../src/casas.js'
import { crearMaterialCiudad, crearMaterialSombraCiudad } from '../../src/material.js'
import { extraerFrentes } from '../../src/detalle-colonial-plan.js'

/** Lo que da extruirCasas para unos vértices sueltos de una casa con centro en `centro`. */
function crudo({ posiciones = [4000.253, 0, -1200.507, 4010.751, 6.2, -1190.249, 4005, 3, -1195], centro = [4005.13, -1195.37] } = {}) {
  const n = posiciones.length / 3
  return {
    posiciones: new Float32Array(posiciones), normales: new Float32Array(n * 3), info: new Float32Array(n * 4), vidas: new Float32Array(n * 2),
    anclas: new Float32Array(Array.from({ length: n }, () => centro).flat()), paredes: new Float32Array(n * 3), cubiertas: new Float32Array(n * 4),
    historias: new Float32Array(n * 2), indices: new Uint32Array([0, 1, 2]),
  }
}

describe('compactarPosiciones: metros del mundo → enteros de 16 bits y su fracción en un byte, desde un origen', () => {
  test('da enteros de 16 bits, la fracción en bytes, un origen en metros enteros y un paso que es potencia de dos', () => {
    // Act
    const { enteros, finos, origen, paso } = compactarPosiciones(crudo().posiciones)

    // Assert
    expect(enteros).toBeInstanceOf(Int16Array)
    expect(enteros).toHaveLength(9)
    expect(finos).toBeInstanceOf(Uint8Array)
    expect(finos).toHaveLength(9)
    expect(paso).toBe(PASO_POSICION_M)
    expect(PASO_POSICION_M).toBe(1 / 64)
    expect(origen.every(Number.isInteger)).toBe(true)
  })

  test('el origen queda en el medio de la caja en x y en z, y en el suelo en y', () => {
    const { origen } = compactarPosiciones(new Float32Array([100, 0, 200, 300, 9, 600]))
    expect(origen).toEqual([200, 0, 400])
  })

  test('cada vértice reconstruido queda a menos de 0,04 mm del original', () => {
    // Arrange
    const c = crudo()
    const paquete = paqueteDeGeometria(c)

    // Act + Assert
    for (let k = 0; k < 3; k++) {
      const p = posicionDeVertice(paquete, k)
      for (let e = 0; e < 3; e++) expect(Math.abs(p[e] - c.posiciones[k * 3 + e])).toBeLessThanOrEqual(PASO_POSICION_M / 512 + 1e-9)
    }
  })

  test('el pie de la casa (y = 0) sigue exactamente en 0: el shader lo reconoce por eso', () => {
    const { enteros, finos } = compactarPosiciones(new Float32Array([10, 0, 10, 20, 4.5, 20]))
    expect([enteros[1], finos[1]]).toEqual([0, 0])
  })

  test('lejos de la plaza, x y z vuelven exactas: dos paredes en el mismo plano siguen en el mismo plano', () => {
    // Arrange: float32 a más de 512 m del origen del mundo (ahí su rejilla es más gruesa que la nuestra)
    const posiciones = new Float32Array([4000.253, 0, -1200.507, 4010.751, 0, -1190.249, 4123.456, 0, -1300.789])
    const { enteros, finos, origen, paso } = compactarPosiciones(posiciones)
    const paquete = { atributos: { position: enteros, aFino: finos }, origen, paso }

    // Act + Assert
    for (let k = 0; k < 3; k++) {
      const [x, , z] = posicionDeVertice(paquete, k)
      expect(x).toBe(posiciones[k * 3])
      expect(z).toBe(posiciones[k * 3 + 2])
    }
  })

  test('la fracción de un vértice a la izquierda del origen también va de 0 a 255', () => {
    const { enteros, finos, origen, paso } = compactarPosiciones(new Float32Array([-10.3, 0, 0, 10.3, 0, 0]))
    expect(enteros[0]).toBeLessThan(0)
    expect(origen[0] + (enteros[0] + finos[0] / 256) * paso).toBeCloseTo(-10.3, 4)
  })

  test('una baldosa de más de 512 m desde su centro usa un paso del doble, en vez de fallar', () => {
    // Act
    const { enteros, origen, paso } = compactarPosiciones(new Float32Array([-600, 0, 0, 600, 0, 0]))

    // Assert
    expect(paso).toBe(PASO_POSICION_M * 2)
    expect(origen[0] + enteros[0] * paso).toBeCloseTo(-600, 5)
    expect(origen[0] + enteros[3] * paso).toBeCloseTo(600, 5)
  })

  test('sin vértices: nada, con el origen en la plaza', () => {
    expect(compactarPosiciones(new Float32Array(0))).toEqual({ enteros: new Int16Array(0), finos: new Uint8Array(0), origen: [0, 0, 0], paso: PASO_POSICION_M })
  })

  test('posicionDeVertice lee también un paquete sin compactar (sin origen ni paso)', () => {
    expect(posicionDeVertice({ atributos: { position: new Float32Array([1.5, 2, 3]) } }, 0)).toEqual([1.5, 2, 3])
  })
})

describe('el paquete de una baldosa lleva la posición compacta (#614, fase 2.2)', () => {
  test('position va en Int16 y su fracción en aFino, con el origen y el paso de la baldosa: 62 bytes por vértice', () => {
    // Act
    const paquete = paqueteDeGeometria(crudo())

    // Assert
    expect(ATRIBUTOS.position.Tipo).toBe(Int16Array)
    expect(paquete.atributos.position).toBeInstanceOf(Int16Array)
    expect(ATRIBUTOS.aFino).toMatchObject({ n: 3, Tipo: Uint8Array })
    expect(paquete.atributos.aFino).toBeInstanceOf(Uint8Array)
    expect(paquete.origen).toEqual([4006, 0, -1195])
    expect(paquete.paso).toBe(PASO_POSICION_M)
    const bytes = Object.entries(ATRIBUTOS).reduce((s, [, { n, Tipo }]) => s + n * Tipo.BYTES_PER_ELEMENT, 0)
    expect(bytes).toBe(62)
  })

  test('la esfera del paquete sigue en metros del mundo, medida con las posiciones originales', () => {
    const { esfera } = paqueteDeGeometria(crudo())
    expect(esfera.centro[0]).toBeCloseTo((4000.253 + 4010.751) / 2, 2)
    expect(esfera.radio).toBeGreaterThan(5)
  })

  test('el ancla se mide desde el vértice ya compacto: reconstruida queda a menos de un paso de ancla', () => {
    // Arrange
    const c = crudo()
    const paquete = paqueteDeGeometria(c)

    // Act + Assert
    for (let k = 0; k < 3; k++) {
      const [x, z] = anclaDeVertice(paquete, k)
      expect(Math.abs(x - c.anclas[k * 2])).toBeLessThan(PASO_ANCLA_M)
      expect(Math.abs(z - c.anclas[k * 2 + 1])).toBeLessThan(PASO_ANCLA_M)
    }
  })
})

describe('la malla de la baldosa pone el origen y el paso en su matriz', () => {
  const paquete = () => paqueteDeGeometria(crudo())

  test('la geometría lleva los enteros tal cual y su esfera en las unidades de la malla', () => {
    // Arrange
    const p = paquete()

    // Act
    const g = geometriaDePaquete(p)

    // Assert
    expect(g.attributes.position.array).toBeInstanceOf(Int16Array)
    expect(g.attributes.position.normalized).toBe(false)
    expect(g.attributes.aFino.itemSize).toBe(3)
    expect(g.attributes.aFino.normalized).toBe(false)
    expect(g.boundingSphere.center.x).toBeCloseTo((p.esfera.centro[0] - p.origen[0]) / p.paso, 3)
    expect(g.boundingSphere.radius).toBeCloseTo(p.esfera.radio / p.paso, 3)
  })

  test('crearCasas coloca la malla en el origen, a la escala del paso, y su esfera vuelve a quedar en el mundo', () => {
    // Arrange
    const p = paquete()
    const casas = crearCasas({ material: new MeshBasicMaterial(), materialDeSombra: new MeshBasicMaterial() })

    // Act
    const malla = casas.agregar({ id: '0,0', pase: 0, paquete: p, tramos: [{ nace: 0, muere: 0, desde: 0, cuantos: 3 }] })
    malla.updateMatrixWorld()
    const enMundo = new Sphere().copy(malla.geometry.boundingSphere).applyMatrix4(malla.matrixWorld)

    // Assert
    expect(malla.position.toArray()).toEqual(p.origen)
    expect(malla.scale.toArray()).toEqual([p.paso, p.paso, p.paso])
    expect(enMundo.center.x).toBeCloseTo(p.esfera.centro[0], 2)
    expect(enMundo.center.z).toBeCloseTo(p.esfera.centro[2], 2)
    expect(enMundo.radius).toBeCloseTo(p.esfera.radio, 2)
  })

  test('al poner el relieve, la esfera sube en metros del mundo aunque la geometría esté en pasos', () => {
    // Arrange
    const p = paquete()
    const casas = crearCasas({ material: new MeshBasicMaterial(), materialDeSombra: new MeshBasicMaterial() })
    const malla = casas.agregar({ id: '0,0', pase: 0, paquete: p, tramos: [{ nace: 0, muere: 0, desde: 0, cuantos: 3 }] })
    malla.updateMatrixWorld()

    // Act
    casas.ponerRelieve(() => 80)
    const enMundo = new Sphere().copy(malla.geometry.boundingSphere).applyMatrix4(malla.matrixWorld)

    // Assert
    // la esfera cubre de la hoja (y = 0) al terreno (y = 80): su centro queda a media altura
    expect(enMundo.center.y).toBeGreaterThan(30)
    expect(enMundo.center.y + enMundo.radius).toBeGreaterThan(80)
  })
})

describe('los shaders de las casas llevan el vértice al mundo con la matriz de su malla', () => {
  const { U, material } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  function vertice() {
    const s = { uniforms: {}, vertexShader: '#include <common>\nvoid main() {\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n}', fragmentShader: '#include <common>\nvoid main() {\n#include <color_fragment>\n}' }
    material.onBeforeCompile(s)
    return s.vertexShader
  }

  test('el de la ciudad y el de sombra calculan enMundo y no vuelven a leer position como si fuera del mundo', () => {
    for (const v of [vertice(), crearMaterialSombraCiudad(U).vertexShader]) {
      expect(v).toContain('attribute vec3 aFino;')
      expect(v).toContain('vec3 enMundo = (modelMatrix * vec4(position + aFino * 0.00390625, 1.0)).xyz;')
      expect(v).toContain('vec3 transformed = enMundo;')
      expect(v).toContain(`vec2 ancla = enMundo.xz + aAncla * ${PASO_ANCLA_M} * (modelMatrix[0][0] * 64.0);`)
      expect(v).toContain('apoyoCasa(ancla, transformed.xz, enMundo.y < 0.01)')
      expect(v).not.toMatch(/position\.(xz|y)\b/)
    }
  })

  test('el de la ciudad proyecta lo ya llevado al mundo solo con la cámara: no le aplica la matriz otra vez', () => {
    const v = vertice()
    expect(v).not.toContain('#include <begin_vertex>')
    expect(v).not.toContain('#include <project_vertex>')
    expect(v).not.toContain('#include <worldpos_vertex>')
    expect(v).toContain('vec4 mvPosition = viewMatrix * vec4(transformed, 1.0);')
    expect(v).toContain('gl_Position = projectionMatrix * mvPosition;')
    expect(v).toContain('vec4 worldPosition = vec4(transformed, 1.0);')
    expect(v).toContain('vMundo = transformed;')
  })
})

describe('el detalle colonial lee los frentes de un paquete compacto', () => {
  const manzana = { id: 'm', poligono: [[0, 0], [20, 0], [20, 20], [0, 20]] }
  /** Una pared de 20 m sobre el borde sur de la manzana, colonial, viva en las épocas 1 a 2. */
  function pared() {
    return {
      atributos: {
        position: new Float32Array([0, 0, 0, 20, 0, 0, 20, 9.2, 0, 0, 9.2, 0]), normal: new Float32Array([0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1]),
        aPared: new Float32Array([0, 20, 4.6, 20, 20, 4.6, 20, 20, 4.6, 0, 20, 4.6]), aInfo: new Uint16Array([10, 123, 256, 2, 10, 123, 256, 2, 10, 123, 256, 2, 10, 123, 256, 2]),
        aVida: new Uint8Array([1, 2, 1, 2, 1, 2, 1, 2]), aAncla: new Int16Array([500, 500, -500, 500, -500, 500, 500, 500]), aTecho: new Float32Array(16),
      },
      indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
    }
  }

  test('da el mismo frente con la posición en enteros desde un origen que con la posición en metros', () => {
    // Arrange: la misma pared, corrida 4.000 m, en metros y compacta
    const lejos = pared()
    for (let k = 0; k < 4; k++) lejos.atributos.position[k * 3] += 4000
    const m = { ...manzana, poligono: manzana.poligono.map(([x, z]) => [x + 4000, z]) }
    const { enteros, finos, origen, paso } = compactarPosiciones(lejos.atributos.position)
    const compacto = { ...lejos, atributos: { ...lejos.atributos, position: enteros, aFino: finos }, origen, paso }

    // Act
    const [enMetros] = extraerFrentes(lejos, [m])
    const [enEnteros] = extraerFrentes(compacto, [m])

    // Assert
    expect(enEnteros.manzana).toBe('m')
    expect(enEnteros.origen[0]).toBeCloseTo(enMetros.origen[0], 2)
    expect(enEnteros.origen[1]).toBeCloseTo(enMetros.origen[1], 2)
    expect(enEnteros.eje[0]).toBeCloseTo(enMetros.eje[0], 4)
    expect(enEnteros.ancla[0]).toBeCloseTo(enMetros.ancla[0], 2)
  })
})
