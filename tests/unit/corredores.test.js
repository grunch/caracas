import { test, expect } from 'vitest'
import { registroDelProyecto } from '../../tools/red-vial.mjs'
import { galpones } from '../../src/hitos/datos/corredores.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'

test('El registro no adelanta los ensanches ni prolonga el servicio del Paraíso', async () => {
  const { tramos } = await registroDelProyecto()
  const etapas = (id) => tramos.find((t) => t.id === id).etapas
  expect(etapas('salida:sucre').map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 9.5],
    [1946, 9.5],
  ])
  expect(etapas('electrico:paraiso').map((e) => e.anio)).toEqual([1936])
  expect(etapas('electrico:vargas')[1].certeza).toBe('inferida')
})

test('Los edificios dejan paso al tren en ambos patios (2,5 m al eje incluyendo aleros)', () => {
  for (const g of galpones) {
    const vias = VIAS['palo-grande'][g.nace === 4 ? 1911 : 1936]
    const [u, v] = g.eje
    const { largo, ancho } = g.partes[0]
    let margen = Infinity
    for (const via of vias)
      for (let i = 1; i < via.length; i++) {
        const [a, b] = via[i - 1],
          [c, d] = via[i]
        const pasos = Math.ceil(Math.hypot(a - c, b - d))
        for (let j = 0; j <= pasos; j++) {
          const x = a - g.x + ((c - a) * j) / pasos,
            y = b - g.y + ((d - b) * j) / pasos
          margen = Math.min(margen, Math.max(Math.abs(x * u + y * v) - largo, Math.abs(y * u - x * v) - ancho) / 2)
        }
      }
    expect(margen, g.id).toBeGreaterThan(2.75)
  }
})

import { corredores } from '../../src/hitos/datos/corredores.js'
import { construirHitos } from '../../src/hitos.js'
import { crearCoords } from '../../src/coords.js'
test('presupuesto del transporte', () => {
  const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
  expect(construirHitos(corredores, coords).indices.length / 3).toBeLessThanOrEqual(1732)
})

import { radioLocal } from '../../tools/red-vial-corredores.mjs'
test('el radio está en metros y no inventa curvas en una recta', () => {
  expect(radioLocal([100, 0], [0, 100], [-100, 0])).toBe(50)
  expect(radioLocal([100, 0], [0, 0], [-100, 0])).toBeNull()
})
