import { describe, test, expect } from 'vitest'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Sphere, Vector3 } from 'three'
import { repartoDeSombra } from '../../src/acabado.js'
import { ajustesDeAcabado, ALCANCE_SOMBRA_ARBOLES_M, ALCANCE_SOMBRA_CONSTRUIDO_M, ALCANCE_SOMBRA_CONSTRUIDO_LIVIANO_M } from '../../src/luz.js'
import { crearCasas } from '../../src/casas.js'
import { crearMallaHitos } from '../../src/hitos/malla.js'
import { crearMaterialCiudad } from '../../src/material.js'

/** Una baldosa de prueba: una malla que tira sombra, con su esfera a `x` metros del origen. */
function baldosa(x) {
  const m = new Mesh(new BoxGeometry(10, 10, 10), new MeshBasicMaterial())
  m.castShadow = true
  m.customDepthMaterial = new MeshBasicMaterial()
  m.geometry.boundingSphere = new Sphere(new Vector3(x, 0, 0), 300)
  return m
}
const construido = (...xs) => { const g = new Group(); g.userData.sombraLarga = true; g.add(...xs.map(baldosa)); return g }
const ojo = new Vector3(0, 0, 0)

describe('el alcance de sombra de las casas (#614, fase 1.2)', () => {
  test('una baldosa de casas más lejos que el alcance no entra al mapa de sombras; la de cerca sí', () => {
    // Arrange
    const casas = construido(100, 6000)

    // Act
    const { tiran, ocultos } = repartoDeSombra([casas], { ojo, alcanceLargo: 4500 })

    // Assert
    expect(tiran).toEqual([casas.children[0]])
    expect(ocultos).toEqual([casas.children[1]])
  })

  test('el alcance se mide al borde de la baldosa: una que lo cruza todavía tira', () => {
    const casas = construido(4700) // su esfera de 300 m llega hasta los 4.400
    expect(repartoDeSombra([casas], { ojo, alcanceLargo: 4500 }).tiran).toHaveLength(1)
  })

  test('sin alcance, todo tira como siempre', () => {
    const casas = construido(100, 6000)
    expect(repartoDeSombra([casas], { ojo }).tiran).toHaveLength(2)
  })

  test('lo que no está marcado no tiene alcance: un grupo cualquiera tira a cualquier distancia', () => {
    const otro = construido(6000)
    otro.userData.sombraLarga = false
    expect(repartoDeSombra([otro], { ojo, alcanceLargo: 4500 }).tiran).toHaveLength(1)
  })

  test('el alcance de los árboles (corto) y el de lo construido (largo) no se mezclan', () => {
    // Arrange: una baldosa de casas a 3.800 m: fuera del alcance de los árboles, dentro del suyo
    const casas = construido(3800)

    // Act
    const { tiran } = repartoDeSombra([casas], { ojo, alcanceCorto: 3000, alcanceLargo: 4500 })

    // Assert
    expect(tiran).toHaveLength(1)
  })

  test('si todas las baldosas de un grupo quedan fuera, el grupo entero se oculta en la pasada', () => {
    const casas = construido(6000, 7000)
    const { tiran, ocultos } = repartoDeSombra([casas], { ojo, alcanceLargo: 4500 })
    expect(tiran).toEqual([])
    expect(ocultos).toEqual([casas])
  })
})

describe('los ajustes', () => {
  const con = (opciones = {}) => ajustesDeAcabado({ params: new URLSearchParams(''), ...opciones })

  test('lo construido tiene un alcance más largo que el de los árboles, y más corto en liviano', () => {
    expect(con().alcanceSombraConstruido).toBe(ALCANCE_SOMBRA_CONSTRUIDO_M)
    expect(con({ liviano: true }).alcanceSombraConstruido).toBe(ALCANCE_SOMBRA_CONSTRUIDO_LIVIANO_M)
    expect(ALCANCE_SOMBRA_CONSTRUIDO_M).toBeGreaterThan(ALCANCE_SOMBRA_ARBOLES_M)
    expect(ALCANCE_SOMBRA_CONSTRUIDO_LIVIANO_M).toBeLessThan(ALCANCE_SOMBRA_CONSTRUIDO_M)
  })
})

describe('quién lleva la marca', () => {
  test('el grupo de las casas', () => {
    const casas = crearCasas({ material: new MeshBasicMaterial(), materialDeSombra: new MeshBasicMaterial() })
    expect(casas.grupo.userData.sombraLarga).toBe(true)
  })

  test('los hitos no: son altos, y sin su sombra la ciudad lejana queda plana', () => {
    const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
    const vacio = { posiciones: new Float32Array(0), normales: new Float32Array(0), colores: new Float32Array(0), hitos: new Float32Array(0), vidas: new Float32Array(0), anclas: new Float32Array(0), uvs: new Float32Array(0), indices: new Uint32Array(0), indicesPorBaldosa: new Uint32Array(0), baldosas: [], rangos: [] }
    expect(crearMallaHitos({ datos: vacio, U }).userData.sombraLarga).toBeUndefined()
  })
})
