import { expect, test } from 'vitest'
import { medirApoyos } from '../../../tools/rendimiento/apoyos.mjs'

test('ambas tallas conservan la pisada en marcha, frenada y giro a 24, 30 y 60 Hz',()=>{
  const filas=medirApoyos()
  expect(filas).toHaveLength(6)
  for(const fila of filas){
    expect(fila.muestras).toBeGreaterThan(100)
    expect(fila.antes).toBeGreaterThan(.01)
    expect(fila.despues).toBeLessThan(.005)
    expect(fila.peor.t).toBeGreaterThanOrEqual(0)
    expect(['talón','punta']).toContain(fila.peor.extremo)
  }
})
