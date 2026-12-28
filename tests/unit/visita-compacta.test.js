import { test, expect } from 'vitest'
import { cabeCartel } from '../../src/visita-compacta.js'

test('el cartel entero queda dentro del mapa, libre de los paneles y del borde', () => {
  const vista = { ancho:390, alto:844 }
  const caja = { x0:8, y0:160, x1:132, y1:197 }
  const ocupada = { left:125, top:80, right:300, bottom:170 }
  expect(cabeCartel(caja, vista, [])).toBe(true)
  expect(cabeCartel(caja, vista, [ocupada])).toBe(false)
  for(const extremo of [{x0:0},{x1:391},{y0:-1},{y1:840}])
    expect(cabeCartel({...caja,...extremo}, vista, [])).toBe(false)
})
