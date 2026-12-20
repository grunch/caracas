import { test, expect } from 'vitest'
import { usoEnMB, sumar, picos, resumirCorridas } from '../../tools/rendimiento/memoria-lib.mjs'

test('usoEnMB pasa Runtime.getHeapUsage a MB con un decimal, heap y ArrayBuffer por separado', () => {
  expect(usoEnMB({ usedSize: 10 * 1048576, totalSize: 99, embedderHeapUsedSize: 5, backingStorageSize: 3.3 * 1048576 }))
    .toEqual({ heapMB: 10, buffersMB: 3.3, totalMB: 13.3 })
  expect(usoEnMB({ usedSize: 1048576 })).toEqual({ heapMB: 1, buffersMB: 0, totalMB: 1 })
  expect(usoEnMB()).toEqual({ heapMB: 0, buffersMB: 0, totalMB: 0 })
})

test('sumar junta mediciones campo a campo sin errores de coma flotante a la vista', () => {
  expect(sumar([{ heapMB: 0.1, totalMB: 1 }, { heapMB: 0.2, totalMB: 2 }])).toEqual({ heapMB: 0.3, totalMB: 3 })
  expect(sumar([])).toEqual({})
})

test('picos da el máximo de cada tipo en la ventana y el máximo del total, que no es la suma de los máximos', () => {
  const muestras = [
    { renderer: 100, navegador: 300, total: 400 },
    { renderer: 180, navegador: 250, total: 430 },
    { renderer: 120, navegador: 320, red: 10, total: 450 },
  ]
  expect(picos(muestras)).toEqual({ renderer: 180, navegador: 320, red: 10, total: 450 })
  expect(picos([])).toEqual({})
})

test('resumirCorridas da mediana, mínimo y máximo de cada campo, con el número de corridas', () => {
  const r = resumirCorridas([{ total: 10, renderer: 4 }, { total: 30, renderer: 2 }, { total: 20 }])
  expect(r.total).toEqual({ n: 3, mediana: 20, min: 10, max: 30 })
  expect(r.renderer).toEqual({ n: 2, mediana: 3, min: 2, max: 4 })
})
