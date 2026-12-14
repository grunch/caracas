import { describe, test, expect } from 'vitest'
import { tranviaTocado, RADIO_TOQUE_PX } from '../../src/tranvias-mov/tocar.js'

describe('tocar tranvía', () => {
  test('devuelve el coche bajo el punto', () => {
    const proyectar = (x, y, z) => ({ x: x + 100, y: 50 - z, delante: true })
    const tranvias = [{
      ruta: 'caballos-este', linea: 'caballos-este', enVista: true,
      vehiculos: [{ x: 0, y: 0, z: 0, rumbo: 0, largoM: 7, dibujado: true }],
    }]
    const t = tranviaTocado(tranvias, { x: 100, y: 50 }, proyectar)
    expect(t).toEqual(expect.objectContaining({ ruta: 'caballos-este', vehiculo: 0 }))
    expect(RADIO_TOQUE_PX).toBeGreaterThan(5)
  })

  test('null si está lejos o no dibujado', () => {
    const proyectar = (x) => ({ x: x + 100, y: 50, delante: true })
    const tranvias = [{
      ruta: 'a', linea: 'a', enVista: true,
      vehiculos: [{ x: 0, y: 0, z: 0, rumbo: 0, largoM: 7, dibujado: false }],
    }]
    expect(tranviaTocado(tranvias, { x: 100, y: 50 }, proyectar)).toBeNull()
  })
})
