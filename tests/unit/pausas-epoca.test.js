import { describe, expect, it } from 'vitest'
import { resumirCambio } from '../../tools/rendimiento/pausas-epoca.mjs'

describe('tiempo de cambio de época', () => {
  const marcas = { inicio: 100, elegido: 400, finOla: 1200, camara: 1300, fin: 1870 }
  it('conserva los intervalos que cruzan una marca y separa el ajuste de cámara', () => {
    const r = resumirCambio([100, 110, 360, 655, 920, 1240, 1290, 1610, 1870], marcas)
    expect(r.pausas.map(p => [p.ms, p.tramo])).toEqual([
      [295, 'preparación'], [265, 'ola'], [320, 'ola'], [320, 'estabilización'], [260, 'cámara'],
    ])
    expect(r.hastaOlaMs).toBe(300)
    expect(r.hastaFinOlaMs).toBe(1100)
    expect(r.maximoMs).toBe(320)
  })
  it('usa el comienzo del intervalo y excluye el umbral exacto', () => {
    const r = resumirCambio([100, 350, 600, 750, 1000, 1250, 1500, 1750, 1870], { ...marcas, camara: null })
    expect(r.pausas).toEqual([])
    expect(r.maximoMs).toBe(250)
  })
  it('rechaza medidas incompletas o desordenadas', () => {
    for (const muestras of [[], [5, 100], [100, 800, 600, 1870], [100, NaN, 1870]]) {
      expect(() => resumirCambio(muestras, marcas)).toThrow()
    }
    expect(() => resumirCambio([100, 1870], { ...marcas, elegido: 1500 })).toThrow()
  })
})
