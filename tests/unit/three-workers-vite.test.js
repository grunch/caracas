// three.js en los workers (#422): `import … from 'three'` da build/three.module.js, que arrastra entero
// build/three.core.js (animación, texturas, cámaras…) aunque el worker de las casas solo use ShapeUtils y
// Vector2. En los workers se resuelve a three/src/Three.js, cuyos módulos sí se pueden podar uno a uno.
import { describe, expect, test } from 'vitest'
import { threeEnWorkersVite } from '../../tools/rendimiento/three-workers-vite.mjs'

/** El plugin con un `resolve` de Vite de mentira, que contesta la ruta que le piden. */
const resolverCon = (plugin) => (id, importer) =>
  plugin.resolveId.call({ resolve: async (pedido) => ({ id: `/node_modules/${pedido}` }) }, id, importer, {})

describe('threeEnWorkersVite', () => {
  test("lleva 'three' a los módulos fuente de three.js", async () => {
    // Arrange
    const resolver = resolverCon(threeEnWorkersVite())

    // Act
    const resuelto = await resolver('three', '/repo/src/alzado.js')

    // Assert
    expect(resuelto).toEqual({ id: '/node_modules/three/src/Three.js' })
  })

  test('también desde los addons de three, que importan three por su nombre', async () => {
    // Arrange
    const resolver = resolverCon(threeEnWorkersVite())

    // Act
    const resuelto = await resolver('three', '/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js')

    // Assert
    expect(resuelto).toEqual({ id: '/node_modules/three/src/Three.js' })
  })

  test('deja que Vite resuelva los demás imports, los addons incluidos', async () => {
    // Arrange
    const resolver = resolverCon(threeEnWorkersVite())

    // Act
    const resueltos = await Promise.all(['three/addons/utils/BufferGeometryUtils.js', './three.js', 'threes']
      .map((id) => resolver(id, '/repo/src/x.js')))

    // Assert
    expect(resueltos).toEqual([null, null, null])
  })

  test('se resuelve antes que los plugins de Vite', () => {
    expect(threeEnWorkersVite().enforce).toBe('pre')
  })
})
