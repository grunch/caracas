import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/san-martin-alcabala-275.md: tres perfiles nuevos del plano DCN de 1936 entre x 5300 y x 5500.
const tramo = () => salidas.find(([id]) => id === 'san-martin')

test('la San Martín llega a la esquina de Alcabala, donde empieza su rótulo en 1936', () => {
  const [, nombre, año, ancho, eje] = tramo()
  expect([nombre, año, ancho]).toEqual(['Avenida San Martín', 1936, 16])
  expect(eje.slice(0, 3)).toEqual([
    [5500, 8991],
    [5400, 9027],
    [5300, 9062],
  ])
})

test('conserva los vértices medidos antes y no pasa de la calle transversal de Alcabala', () => {
  const eje = tramo()[4]
  expect(eje.slice(-3)).toEqual([
    [5200, 9090],
    [5000, 9182],
    [4790, 9288],
  ])
  // Al este de x 5500 están la calle de Alcabala y las casas de la esquina: la franja no entra ahí.
  expect(Math.max(...eje.map(([x]) => x))).toBeLessThanOrEqual(5500)
  // Al suroeste termina en la plazoleta de x 4790: la calle angosta sigue con su propia franja
  // (docs/san-martin-suroeste-275.md).
  expect(Math.min(...eje.map(([x]) => x))).toBe(4790)
})

test('la franja sale en 1936, sigue en 1946 y se puede recorrer a pie', async () => {
  const hito = HITOS.find((h) => h.id === 'salida-san-martin')
  expect([hito.nace, hito.muere, hito.transitable]).toEqual([5, 0, true])
  const { tramos } = await registroDelProyecto()
  const registro = tramos.find((t) => t.id === 'salida:san-martin')
  expect(registro.etapas.map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 16],
    [1946, 16],
  ])
})
