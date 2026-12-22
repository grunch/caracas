import { expect, test } from 'vitest'
import { cajasDeZonas } from '../../tools/rendimiento/medir-zonas.mjs'

test('los núcleos cubren cada píxel una sola vez y sus márgenes respetan el plano', () => {
  const zonas = cajasDeZonas({ ancho: 16, alto: 12, metro: 1, plaza: [5, 7] }, 4, 1)
  expect(zonas.find(z => z.id === '0,0').nucleo).toEqual([3, 5, 7, 9])
  for (let x = 0; x < 16; x++) for (let y = 0; y < 12; y++) {
    const contiene = ([a,b,c,d]) => a <= x && x < c && b <= y && y < d
    expect(zonas.filter(z => contiene(z.nucleo))).toHaveLength(1)
  }
  for (const { nucleo: [a,b,c,d], conMargen } of zonas)
    expect(conMargen).toEqual([Math.max(0,a-1), Math.max(0,b-1), Math.min(16,c+1), Math.min(12,d+1)])
})

import { baldosasDeZona, ordenarZonas, compararPaquetes } from '../../tools/rendimiento/zonas-navegador.mjs'
import { BALDOSAS_DEL_CENTRO } from '../../src/ciudad-centro.js'

test('al pasar de zona solo se entregan las baldosas propias de cada recorte', () => {
  expect(baldosasDeZona('0,0')).toEqual(BALDOSAS_DEL_CENTRO)
  const zonas = ['2,1', '1,0', '0,0', '-1,0'].map(id => ({ id }))
  const orden = ordenarZonas(zonas)
  expect(orden.map(z => z.id)).toEqual(['0,0', '1,0', '-1,0', '2,1'])
  expect(new Set(orden.flatMap(z => baldosasDeZona(z.id))).size).toBe(16)
  expect(zonas[0].id).toBe('2,1')
})

test('el ensayo falla si pierde una baldosa, la duplica o cambia una malla', () => {
  const malla = ['1,0|0', 'abc']
  expect(() => compararPaquetes([malla], [malla])).not.toThrow()
  for (const candidato of [[], [malla, malla], [['1,0|0', 'xyz']], [malla, ['1,0|1', 'def']]])
    expect(() => compararPaquetes([malla], candidato)).toThrow()
})
