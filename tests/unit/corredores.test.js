import { test, expect } from 'vitest'
import { registroDelProyecto } from '../../tools/red-vial.mjs'
import { galpones } from '../../src/hitos/datos/corredores.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'

test('El registro no adelanta los ensanches ni prolonga el servicio del Paraíso', async () => {
  const { tramos } = await registroDelProyecto()
  const etapas = (id) => tramos.find((t) => t.id === id).etapas
  expect(etapas('salida:sucre-plaza-la-libertad').map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 9.5],
    [1946, 9.5],
  ])
  expect(etapas('electrico:paraiso').map((e) => e.anio)).toEqual([1936])
  expect(etapas('electrico:vargas')[1].certeza).toBe('inferida')
  expect(etapas('linea:gran-ferrocarril:1889:0')[0].estado).toBe('obra')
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
  // El presupuesto anterior se mantiene para los demás corredores.
  const curva = ['salida-sucre-curva', 'salida-sucre-agua-salud']
  // Las calles de 1936 que el plano deja medir y que antes tapaba una manzana, o que no tenían perfiles (#275)
  const abiertas = ['salida-vega', 'salida-sucre-diego-de-losada']
  expect(construirHitos(corredores.filter(h => abiertas.includes(h.id)), coords).indices.length / 3).toBeLessThanOrEqual(484)
  const anteriores = corredores.filter(h => !curva.includes(h.id) && !abiertas.includes(h.id))
  const nuevos = corredores.filter(h => curva.includes(h.id))
  expect(nuevos).toHaveLength(2)
  expect(construirHitos(nuevos, coords).indices.length / 3).toBeLessThanOrEqual(34 + 82)
  expect(construirHitos(anteriores, coords).indices.length / 3).toBeLessThanOrEqual(1732 + 76 + 28 + 132 + 72 + 128 + 46 + 70 + 107 + 12) // Dos cuadras de la avenida España, 76 triángulos; Las Tinajitas, 28; la San Martín hasta Alcabala, 132; la Sucre desde la Plaza La Libertad, 72; la Sucre hacia Agua Salud, 128; la Sucre al oeste de Las Tinajitas, 46; la San Martín al suroeste de la plazoleta, 136, menos 66 de recortar la de 16 m en x 4790; la franja de 12 m frente al Instituto Luis Razetti y la plazoleta, menos el tramo de 16 m de x 5200 a x 4790, 107; unir la Sucre en x 4200 y llevar la San Martín al cruce de x 4333, 12.
})

import { radioLocal } from '../../tools/red-vial-corredores.mjs'
test('el radio está en metros y no inventa curvas en una recta', () => {
  expect(radioLocal([100, 0], [0, 100], [-100, 0])).toBe(50)
  expect(radioLocal([100, 0], [0, 0], [-100, 0])).toBeNull()
})

import { MARCAS_ALCABALAS, MARCAS_AVENIDAS } from '../../src/caminos-datos.js'
import { FICHAS_TRANSPORTE } from '../../src/transporte-fichas.js'
test('vida de puestos, nombres y estructuras en los seis cortes', () => {
  const cuenta = (items) =>
    [1, 2, 3, 4, 5, 6].map((e) => items.filter((h) => h.nace <= e && (!h.muere || h.muere > e)).length)
  expect(cuenta(galpones)).toEqual([0, 0, 0, 3, 3, 3])
  expect(cuenta(corredores.filter((h) => h.id.startsWith('hilo-')))).toEqual([0, 0, 0, 1, 1, 1])
  expect(cuenta(MARCAS_ALCABALAS)).toEqual([0, 1, 2, 3, 3, 3])
  expect(cuenta(MARCAS_AVENIDAS)).toEqual([0,0,0,0,3,3])
  expect(FICHAS_TRANSPORTE['viaducto-union'].textos[0][0]).toBe(3)
})
