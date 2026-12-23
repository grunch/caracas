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

import { salidas } from '../../src/corredores.js'
import { MARCO_TRANVIAS, franjaDeEje } from '../../src/hitos/datos/tranvias.js'
import { aMetrosDelMarco } from '../../src/hitos/datos/trazado-suelo.js'
import { METRO } from '../../src/hitos/datos/marco.js'

/** Los pares de franjas que siguen una a otra: donde acaba el eje de la primera empieza el de la segunda. */
const juntasDeSalidas = salidas.flatMap((a) => salidas
  .filter((b) => b !== a && String(a[4].at(-1)) === String(b[4][0])).map((b) => [a, b]))
const normal = ([x0, y0], [x1, y1]) => { const n = Math.hypot(x1 - x0, y1 - y0); return [(y0 - y1) / n, (x1 - x0) / n] }
const HOLGURA = 1e-6
const dentroDe = ([px, py], tri) => {
  const lados = tri.map(([x0, y0], i) => { const [x1, y1] = tri[(i + 1) % 3]; return (x1 - x0) * (py - y0) - (y1 - y0) * (px - x0) })
  return lados.every((l) => l >= -HOLGURA) || lados.every((l) => l <= HOLGURA)
}

test('dos franjas seguidas no dejan una cuña de suelo sin calle en la junta', () => {
  const aMetros = aMetrosDelMarco(MARCO_TRANVIAS)
  const triangulos = ([id]) => corredores.find((h) => h.id === 'salida-' + id).partes[0].triangulos
  expect(juntasDeSalidas.length).toBeGreaterThanOrEqual(6)
  const sinCubrir = []
  for (const [a, b] of juntasDeSalidas) {
    const [na, nb] = [normal(...a[4].slice(-2)), normal(...b[4].slice(0, 2))]
    const [x, y] = b[4][0]
    const medio = (Math.min(a[3], b[3]) / 2 / METRO) * 0.98
    const suelo = [...triangulos(a), ...triangulos(b)]
    for (const lado of [-1, 1]) for (const t of [0.25, 0.5, 0.75]) {
      const n = [na[0] * (1 - t) + nb[0] * t, na[1] * (1 - t) + nb[1] * t]
      const p = aMetros([x + n[0] * medio * lado, y + n[1] * medio * lado])
      if (!suelo.some((tri) => dentroDe(p, tri))) sinCubrir.push(`${a[0]} → ${b[0]}, lado ${lado}`)
    }
  }
  expect([...new Set(sinCubrir)]).toEqual([])
})

test('sin vecinos, los extremos de la franja siguen perpendiculares a su eje', () => {
  const eje = [[2838, 4530.5], [3215, 4602], [3402, 4646.5]]
  expect(franjaDeEje(MARCO_TRANVIAS, eje, 11, 18, {})).toEqual(franjaDeEje(MARCO_TRANVIAS, eje, 11, 18))
})
