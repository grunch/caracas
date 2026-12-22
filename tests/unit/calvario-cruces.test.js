import { test, expect } from 'vitest'
import { lineasFerrocarril, MARCO_LINEAS, crucesCalvario1911 } from '../../src/hitos/datos/ferrocarriles-lineas.js'
import { lechoDeVia } from '../../src/hitos/datos/ferrocarriles.js'
import { VIAS_1889 } from '../../src/hitos/datos/ferrocarriles-vias-1889.js'
import { VIAS_1911 } from '../../src/hitos/datos/ferrocarriles-vias-1911.js'
import GEO from '../../docs/ferrocarriles-georreferencia.json'

const lecho = vias => vias['gran-ferrocarril'].flatMap(v => lechoDeVia(MARCO_LINEAS, v))
test('los signos transversales de Razetti pertenecen a la vía de 1911 y no a la de Mestre', () => {
  const [, gran] = lineasFerrocarril.partes.filter(p => p.nace === 4)
  expect(gran.muere).toBe(5)
  expect(gran.triangulos.flat(2).every(Number.isFinite)).toBe(true)
  expect(gran.triangulos.length).toBeGreaterThan(lecho(VIAS_1911).length)
  expect(lineasFerrocarril.partes.filter(p => p.nace === 3)[1].triangulos).toEqual(lecho(VIAS_1889))
  expect(crucesCalvario1911.map(c => c.cruce)).toEqual([[6360,8170],[5682,8559]])
  expect(GEO.crucesCalvario[1911].map(c => c.centro)).toEqual(crucesCalvario1911.map(c => c.cruce))
  for (const c of crucesCalvario1911) {
    expect(c.trazos).toHaveLength(4)
    for (const t of c.trazos) {
      expect(t.length).toBeGreaterThanOrEqual(2)
      for (let i=1;i<t.length;i++) expect(t[i]).not.toEqual(t[i-1])
      for (const [x,y] of t) expect(Math.hypot(x-c.cruce[0],y-c.cruce[1])).toBeLessThan(24)
    }
  }
})
