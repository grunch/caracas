import { expect, test } from 'vitest'
import { radiosDeFachada } from '../../src/graficos/detalle-medio.js'

test('la focal cambia la lectura de los huecos sin habilitar rejas finas a distancia', () => {
  const normal = radiosDeFachada({fov:35},900,false)
  const plaza = radiosDeFachada({fov:24},900,false)
  expect(plaza.medio).toBeGreaterThan(310)
  expect(normal.medio).toBeLessThan(plaza.medio)
  expect(plaza.fino).toBe(40)
  expect(radiosDeFachada({fov:12},4000,true)).toEqual({medio:180, fino:0})
  expect(radiosDeFachada({},0,true).medio).toBe(64)
})
