import { expect, test } from 'vitest'
import { Box3, Vector3, Raycaster } from 'three'
import { crearCapitolio } from '../../src/hitos/capitolio-modelo.js'
import { capitolio } from '../../src/hitos/capitolio.js'

for (const anio of [1889, 1911, 1936]) test(`planta aérea del Congreso ${anio}: retiros, ala sur y patio alineado`, () => {
  const { edificio } = crearCapitolio({ anio })
  try {
    const oeste = edificio.getObjectByName('Ala Oeste · Bloque Norte')
    const este = edificio.getObjectByName('Ala Este · Bloque Norte')
    expect(oeste, 'ambos costados tienen bloques retirados').toBeTruthy()
    const a = new Box3().setFromObject(oeste), b = new Box3().setFromObject(este)
    expect(a.min.x).toBeCloseTo(-b.max.x, 4)
    expect(a.min.x).toBeGreaterThan(-39)
    const sur = edificio.getObjectByName('Ala Sur · Palacio Legislativo')
    expect(sur.children[0].scale.z).toBe(9.6)
    edificio.updateMatrixWorld(true)
    for (const lado of [-1, 1]) for (const z of [2.75, 5, 7.25]) {
      const rayo = new Raycaster(new Vector3(lado * 48, 3, z), new Vector3(-lado, 0, 0), 0, 25)
      expect(rayo.intersectObject(edificio, true), 'pasos laterales libres').toHaveLength(0)
    }
    const patio = edificio.getObjectByName('Patio Central')
    expect(patio.position.toArray()).toEqual([0, 0, 5])
    expect(edificio.getObjectByName('Chaguaramos del patio').children).toHaveLength(12)
  } finally {
    const geos=new Set(), mats=new Set()
    edificio.traverse(o=>{if(o.isMesh){geos.add(o.geometry);mats.add(o.material)}})
    geos.forEach(g=>g.dispose()); mats.forEach(m=>m.dispose())
  }
})

test('el adaptador conserva la posición del patio al extraer las palmeras por época', () => {
  const { edificio } = crearCapitolio({ anio: 1936 })
  edificio.updateMatrixWorld(true)
  const esperado = new Box3().setFromObject(edificio.getObjectByName('Chaguaramos del patio'))
  const real = new Box3()
  capitolio({geo(g){g.computeBoundingBox();real.union(g.boundingBox);g.dispose()}}, {anio:1936,componente:'palmas'})
  expect(real.min.distanceTo(esperado.min)).toBeLessThan(.0001)
  expect(real.max.distanceTo(esperado.max)).toBeLessThan(.0001)
  expect(real.getCenter(new Vector3()).z).toBeCloseTo(5, 0)
  const geos=new Set(), mats=new Set()
  edificio.traverse(o=>{if(o.isMesh){geos.add(o.geometry);mats.add(o.material)}})
  geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose())
})
