import { expect, test } from 'vitest'
import { resumirMovimiento } from '../../tools/rendimiento/movimiento-lib.mjs'

const cuadro = { instante: 2, antes: 2, dibujar: 5, subir: 1, llamadas: 230, triangulos: 125, escala: 1 }
const secuencia = [2, 12, 32, 62].map(instante => ({ ...cuadro, instante }))

test('el primer dibujo no se compara con el reposo previo y las subidas son parte del dibujo', () => {
  const resumen = resumirMovimiento(secuencia, [57, 111])
  expect(resumen.intervalo).toEqual([20, 30])
  expect(resumen.fps).toBe(50)
  expect(resumen.antes).toEqual([2, 2])
  expect(resumen.dibujar).toEqual([5, 5])
  expect(resumen.subir).toEqual([1, 1])
  expect(resumen.tareasLargas).toEqual({ cantidad: 2, maxMs: 111 })
})

test('no cuenta cuadros perdidos como dibujos ni confunde fps con promedio de inversos', () => {
  expect(resumirMovimiento([secuencia[0], secuencia.at(-1)], []).fps).toBe(16.7)
  expect(resumirMovimiento(secuencia, []).tareasLargas).toEqual({ cantidad: 0, maxMs: 0 })
})

test('rechaza lecturas incompletas o relojes que retroceden', () => {
  for (const muestra of [[], [cuadro], [cuadro, cuadro], secuencia.toReversed(),
    [cuadro, { ...cuadro, instante: 50, antes: NaN }]]) {
    expect(() => resumirMovimiento(muestra, [])).toThrow()
  }
})

test('informa los percentiles sobre 100 intervalos entre 101 dibujos reales', () => {
  const muestra = Array.from({length:101}, (_, i) => ({...cuadro, instante:i*(i+1)/2}))
  expect(resumirMovimiento(muestra, []).intervalosMs).toEqual({ n:100, p50:50, p90:90, p99:99 })
})
