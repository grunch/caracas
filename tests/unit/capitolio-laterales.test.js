import { describe, it, expect } from 'vitest'
import { Box3, Raycaster, Vector3 } from 'three'
import { crearCapitolio } from '../../src/hitos/capitolio-modelo.js'

describe('portadas laterales del Congreso Nacional', () => {
  for (const anio of [1889, 1911, 1936]) {
    it(`${anio}: ambos frontones corresponden y el paso occidental está abierto`, () => {
      const { edificio } = crearCapitolio({ anio, nivelDetalle: 'ciudad' })
      try {
        edificio.updateMatrixWorld(true)
        const este = edificio.getObjectByName('Arco Ceremonial Oriental')
        const oeste = edificio.getObjectByName('Arco Ceremonial Occidental')
        expect(oeste, 'el ala oeste necesita su arco, no un muro continuo').toBeTruthy()
        const a = new Box3().setFromObject(este), b = new Box3().setFromObject(oeste)
        for (const eje of ['y', 'z']) {
          expect(a.min[eje]).toBeCloseTo(b.min[eje], 5)
          expect(a.max[eje]).toBeCloseTo(b.max[eje], 5)
        }
        for (const lado of [-1, 1]) {
          for (const z of [-2.5, -0.25, 2]) {
            const rayo = new Raycaster(new Vector3(lado * 48, 3, z), new Vector3(-lado, 0, 0), 0, 25)
            expect(rayo.intersectObject(edificio, true), `paso ${lado}, z=${z}`).toHaveLength(0)
          }
        }
      } finally {
        const geometria = new Set(), materiales = new Set()
        edificio.traverse(o => { if (o.isMesh) { geometria.add(o.geometry); materiales.add(o.material) } })
        geometria.forEach(g => g.dispose()); materiales.forEach(m => m.dispose())
      }
    })
  }
})
