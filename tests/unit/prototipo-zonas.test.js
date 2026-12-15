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
