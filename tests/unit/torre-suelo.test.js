import { expect, it, vi } from 'vitest'
import { InstancedMesh, Matrix4 } from 'three'
import { crearCalle, sueloDeTorre } from '../../src/graficos/torre-suelo.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { APOYO } from '../../src/hitos/lienzo.js'

const poligono = [[0,0], [12,0], [12,12], [0,12]]
const traza = { poligono, reservas: [], lados: [[1,1],[11,1],[11,11],[1,11]].map((a, i, puntos) => {
  const b = puntos[(i+1)%4], eje = [(b[0]-a[0])/10,(b[1]-a[1])/10]
  return { a, b, eje, normal: [eje[1], -eje[0]], largo: 10 }
}) }

it.each([1, 5])('une las cuatro esquinas, sigue el suelo y conserva un metro para el retiro en %i', epoca => {
  const d = sueloDeTorre(traza, epoca)
  const esquinas = new Set()
  let alto = 0
  for (let i = 0; i < d.posiciones.length / 3; i++) {
    const [x, y, z] = d.posiciones.subarray(3*i, 3*i+3)
    if ((x === 0 || x === 12) && (z === 0 || z === 12)) esquinas.add([x,z].join(','))
    expect(d.hitos[4*i+3]).toBe(APOYO.SUELO)
    expect(d.vidas[2*i]).toBe(epoca)
    expect(d.vidas[2*i+1]).toBe(epoca + 1)
    expect(y).toBeGreaterThan(0)
    if (x < 0 || x > 12 || z < 0 || z > 12) expect(y).toBeLessThan(0.05)
    alto = Math.max(alto, y)
  }
  expect(esquinas.size).toBe(4)
  expect(alto > 0.1).toBe(epoca === 5)
})

it('interrumpe los dos lados que tocan la reserva del hotel sólo cuando está de pie', () => {
  const reservas = [{ vida: [5,0], poligono: [[0,0],[4,0],[4,3],[0,3]] }]
  for (const epoca of [1,5]) {
    const { posiciones } = sueloDeTorre({ ...traza, reservas }, epoca)
    const invade = posiciones.some((x, i) => i%3 === 0 && x <= 4 && posiciones[i+2] <= 3)
    expect(invade).toBe(epoca === 1)
  }
})

it('aísla suelo y ambiente, recibe árboles tardíos y libera recursos al salir', () => {
  const { U, material } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [0,0], metro: .5 }, metro: .5, mapa: null })
  let arboles = null
  const calle = crearCalle({ U, traza, obtenerArboles: () => arboles })
  const vista = { epoca: 5, distancia: 12, suelo: true, ambiente: true }
  const visibles = () => calle.grupo.children.filter(m => m.visible)
  calle.actualizar(vista)
  expect(visibles()).toHaveLength(1)
  const piso = visibles()[0]
  const liberar = vi.spyOn(piso.geometry, 'dispose')
  const cerca = new InstancedMesh(undefined, undefined, 1)
  cerca.setMatrixAt(0, new Matrix4().makeScale(2,2,2).setPosition(6,0,6))
  arboles = { userData: { grupos: [{ cerca, nace: 5, muere: 6 }] } }
  expect(calle.actualizar(vista)).toBe(true)
  expect(visibles()).toHaveLength(2)
  expect(calle.actualizar(vista)).toBe(false)
  calle.actualizar({ ...vista, suelo: false })
  expect(visibles().map(m => m.castShadow)).toEqual([true])
  expect(calle.actualizar({ ...vista, ambiente: false })).toBe(true)
  expect(visibles()).toEqual([piso])
  for (const cambio of [{ epoca: 3 }, { distancia: 500 }]) {
    calle.actualizar({ ...vista, ...cambio })
    expect(visibles()).toHaveLength(0)
  }
  calle.liberar()
  expect(liberar).toHaveBeenCalledTimes(1)
  expect(calle.grupo.children).toHaveLength(0)
  material.dispose()
})

it('en la visita general no agrega volúmenes a los árboles de los patios: llevan las mismas hojas que los demás', () => {
  const { U, material } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [0,0], metro: .5 }, metro: .5, mapa: null })
  const cerca = new InstancedMesh(undefined, undefined, 1)
  cerca.setMatrixAt(0, new Matrix4().makeScale(2,2,2).setPosition(6,0,6))
  const arboles = { userData: { grupos: [{ cerca, nace: 5, muere: 6 }] } }
  const mallas = general => {
    const calle = crearCalle({ U, traza, general, obtenerArboles: () => arboles })
    calle.actualizar({ epoca: 5, distancia: 12, suelo: true, ambiente: true })
    const nombres = calle.grupo.children.map(m => m.name)
    calle.liberar()
    return nombres
  }
  expect(mallas(true)).toEqual(['La Torre · suelo'])
  expect(mallas(false)).toEqual(['La Torre · suelo', 'La Torre · patios'])
  material.dispose()
})

it('en 1772 el retiro lleva el mismo empedrado de la calle, y después no', () => {
  const { U, material } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [0,0], metro: .5 }, metro: .5, mapa: null })
  const calle = crearCalle({ U, traza, general: true })
  const vista = { distancia: 40, suelo: true, ambiente: false }
  calle.actualizar({ ...vista, epoca: 1 })
  expect(calle.grupo.children[0].material.fragmentShader).toContain('guijarros(EMPEDRADO, vMundo.xz')
  calle.actualizar({ ...vista, epoca: 2 })
  expect(calle.grupo.children[0].material.fragmentShader).not.toContain('guijarros(')
  calle.liberar()
  material.dispose()
})

it('cambia de perfil y de shader sin conservar el brocal de 1936 y respeta el margen del nivel liviano', () => {
  const { U, material } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [0,0], metro: .5 }, metro: .5, mapa: null })
  const calle = crearCalle({ U, traza, liviano: true })
  const vista = { epoca: 5, distancia: 160, suelo: true, ambiente: false }
  calle.actualizar(vista)
  const piso = calle.grupo.children[0]
  expect(piso.material.fragmentShader).toContain('vec2 losa')
  expect(piso.material.vertexShader).toContain('piso = sueloDibujado(')
  expect(piso.material.uniforms.uMallaSuelo).toBe(U.uMallaSuelo)
  calle.actualizar({ ...vista, distancia: 190 })
  expect(piso.visible).toBe(true)
  calle.actualizar({ ...vista, distancia: 201 })
  expect(piso.visible).toBe(false)
  expect(piso.parent).toBeNull()
  calle.actualizar({ ...vista, distancia: 190 })
  expect(calle.grupo.children).toHaveLength(0)
  calle.actualizar({ ...vista, epoca: 1 })
  expect(piso.parent).toBeNull()
  expect(calle.grupo.children[0].material.fragmentShader).not.toContain('vec2 losa')
  calle.liberar()
  material.dispose()
})
