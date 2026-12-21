import { expect, it } from 'vitest'
import { InstancedMesh, Matrix4 } from 'three'
import { arbolesDePatio, copasDePatio } from '../../src/graficos/torre-ambiente.js'

const traza = {
  poligono: [[0, 0], [20, 0], [20, 20], [0, 20]],
  reservas: [{ vida: [5, 6], poligono: [[3, 3], [7, 3], [7, 7], [3, 7]] }],
}
function plantacion(nace, muere, silvestre = false) {
  const cerca = new InstancedMesh(undefined, undefined, 4)
  // Patio, reserva del hotel, calle y copa que rebasa la manzana.
  const lugares = [[12, 15], [5, 5], [21, 6], [1.4, 9]]
  lugares.forEach(([x, z], i) => {
    cerca.setMatrixAt(i, new Matrix4().makeScale(2, 2, 2).setPosition(x, 0, z))
  })
  return { nace, muere, silvestre, cerca, lejos: cerca }
}

it('usa cada instancia de patio una sola vez en su época y respeta reservas y calles', () => {
  const grupos = [plantacion(1, 2), plantacion(5, 6), plantacion(0, 0, true)]
  const arboles = { userData: { grupos } }
  expect(arbolesDePatio(null, traza, 5)).toEqual([])
  expect(arbolesDePatio(arboles, traza, 3)).toEqual([])
  expect(arbolesDePatio(arboles, traza, 1)).toHaveLength(2)
  expect(arbolesDePatio(arboles, traza, 5)).toEqual([{ x: 12, z: 15, radio: 2 }])
})

it('conserva el ancla y radio del árbol, sin otro tronco ni ramas al ras', () => {
  const patios = [{ x: 11, z: -5, radio: 2 }]
  const datos = copasDePatio(patios, 5, false)
  expect(datos.indices.length).toBeGreaterThan(copasDePatio(patios, 5, true).indices.length)
  expect(datos.indices.length).toBeGreaterThan(0)
  expect(datos.posiciones).toEqual(copasDePatio(patios, 5, false).posiciones)
  let radio = 0, minimo = Infinity
  for (let i = 0; i < datos.posiciones.length; i += 3) {
    const [x, y, z] = datos.posiciones.subarray(i, i + 3)
    radio = Math.max(radio, Math.hypot(x - 11, z + 5))
    minimo = Math.min(minimo, y)
  }
  expect(radio).toBeLessThanOrEqual(2.001)
  expect(minimo).toBeGreaterThan(0.9)
  expect([...datos.anclas.slice(0, 4)]).toEqual([11, -5, 11, -5])
  expect([...datos.vidas.slice(0, 2)]).toEqual([5, 6])
})
