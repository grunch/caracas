import { test, expect } from 'vitest'
import { Mesh, PlaneGeometry, OrthographicCamera, DataUtils } from 'three'
import { uniformsRelieve, TALUD_M } from '../../src/relieve.js'
import { instalarRecorteSuelo, limitesVerticales } from '../../src/graficos/recorte-suelo.js'

function plano() {
  const m = new Mesh(new PlaneGeometry(180, 500, 18, 50).rotateX(-Math.PI / 2))
  const U = uniformsRelieve({ x0: -90, z0: -250, ancho: 180, alto: 500 })
  const camera = new OrthographicCamera(-30, 30, 30, -30, 1, 500)
  camera.position.y = 100
  camera.rotation.x = -Math.PI / 2
  camera.updateMatrixWorld()
  return { m, U, camera }
}

function triangulos(indices) {
  const resultado = []
  for (let k = 0; k < indices.length; k += 3) resultado.push(indices.slice(k, k + 3).join(','))
  return resultado.sort()
}

test('las franjas conservan los triángulos y su orientación, incluidos los bloques incompletos', () => {
  const { m, U } = plano()
  const antes = triangulos(m.geometry.index.array)
  instalarRecorteSuelo(m, U)
  expect(triangulos(m.geometry.index.array)).toEqual(antes)
})

test('acota el dibujo por cámara incluso después de soltar los arreglos, y lo restaura al alejarse', () => {
  const { m, U, camera } = plano()
  const g = m.geometry
  instalarRecorteSuelo(m, U)
  const indices = g.index.array, posiciones = g.attributes.position.array
  g.index.array = g.attributes.position.array = null
  expect(g.boundingSphere).not.toBeNull() // Three ordena la malla después de la subida
  const dibujar = () => m.onBeforeRender(null, null, camera)
  for (const z of [0, 190, -195]) {
    camera.position.z = z
    camera.updateMatrixWorld()
    dibujar()
    const { start, count } = g.drawRange
    expect(count).toBeLessThan(g.index.count / 2)
    const zs = Array.from(indices.subarray(start, start + count), k => posiciones[3*k + 2])
    expect(Math.min(...zs)).toBeLessThanOrEqual(z - 30)
    expect(Math.max(...zs)).toBeGreaterThanOrEqual(z + 30)
  }
  camera.position.z = 0
  camera.updateMatrixWorld()
  camera.zoom = .1
  camera.updateProjectionMatrix()
  dibujar()
  expect(g.drawRange).toEqual({ start: 0, count: g.index.count })
})

test('las cotas incluyen la hoja acostada, el relieve, las terrazas, el talud y la exageración negativa', () => {
  const { U } = plano()
  U.tRelieve.value.image.data = new Uint16Array([-12, 3, 18].map(DataUtils.toHalfFloat))
  U.uExageracion.value = -2
  U.uTerrazaMedida.value[0].set(10, 5, 80, 1)
  U.uTerrazaPendiente.value[0].set(-2, 1)
  const [min, max] = limitesVerticales(U)
  expect(min).toBeLessThanOrEqual(-2 * (80 + 25 + 3 * TALUD_M))
  expect(max).toBeGreaterThanOrEqual(24)
  U.tRelieve.value.image.data = new Uint16Array([DataUtils.toHalfFloat(50)])
  expect(limitesVerticales(U)[1]).toBeGreaterThanOrEqual(0)
})
