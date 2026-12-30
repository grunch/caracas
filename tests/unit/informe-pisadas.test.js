import { expect, test } from 'vitest'
import { medirPasos } from '../../tools/rendimiento/pisadas.mjs'
import { caminar } from '../../src/graficos/habitantes.js'

test('los seis cortes identifican el peor pie de cada recorrido en ambos sentidos',()=>{
  const filas=medirPasos(caminar)
  expect(new Set(filas.map(f=>f.epoca))).toEqual(new Set([1,2,3,4,5,6]))
  for(const f of filas) {
    expect(['izquierdo','derecho']).toContain(f.pie)
    expect(f.error).toBeLessThan(.02)
    expect(f.t).toBeGreaterThanOrEqual(0)
  }
  expect(filas).toEqual(medirPasos(caminar))
})
test('el informe detecta una zancada que desaparece al detenerse',()=>{
  const filas=medirPasos((a,t)=>{
    const p=caminar(a,t)
    if(p.paso!==0) p.paso=Math.sign(p.paso)*.9
    return p
  })
  expect(filas.some(f=>f.error>.2)).toBe(true)
})
