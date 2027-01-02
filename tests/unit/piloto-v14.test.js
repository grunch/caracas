import {test,expect} from 'vitest'
import {ruta,sonda,escenas} from '../../tools/piloto-v14.mjs'
import {reflejo} from '../../src/graficos/reflejo.js'

test('la visita sale al sol, hace una pausa y vuelve al encuadre del mercado',()=>{
  expect(ruta(0)).toEqual(escenas.mercado.vista)
  expect(ruta(20)).toEqual(ruta(0))
  expect(ruta(7)).toEqual(ruta(9))
  expect(ruta(7)).not.toEqual(ruta(0))
  for(let i=1;i<=600;i++){
    const a=ruta((i-1)/30), b=ruta(i/30)
    expect(Math.hypot(a.x-b.x,a.z-b.z)).toBeLessThan(.07)
  }
})
test('solo se instrumentan las superficies físicas del visor de prueba',()=>{
  expect(sonda('void main() {}')).toBe('void main() {}')
  const fuente=sonda(reflejo)
  expect(fuente).toContain('uniform int uVistaPiloto')
  expect(fuente).toContain('return difusa + brillos*uReflejos')
  expect(sonda(fuente)).toEqual(fuente)
})
