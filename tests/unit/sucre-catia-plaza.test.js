import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/sucre-catia-plaza-275.md: doce perfiles del plano DCN de 1936 entre x 2275 y x 2575.
const tramo = () => salidas.find(([id]) => id === 'sucre')

test('la Sucre de 1936 arranca junto a la Plaza La Libertad, en el primer perfil con los dos bordes', () => {
  const [, nombre, año, ancho, eje] = tramo()
  expect([nombre, año, ancho]).toEqual(['Avenida Sucre', 1936, 9.5])
  expect(eje.slice(0, 2)).toEqual([
    [2275, 4411],
    [2400, 4438],
  ])
  // Sin vértice en x 2500: el eje medido allí (4459) acerca el borde norte a una casa del paquete; la recta hasta el
  // vértice de x 2600 pasa unos 1,1 m más al sur y no la toca (docs/sucre-catia-plaza-275.md § Lo decidido).
  // Al oeste de x 2275 hay una calle transversal y la plaza: la franja no entra ahí.
  expect(Math.min(...eje.map(([x]) => x))).toBe(2275)
})

test('centra x 2600 entre los dos bordes sin acercar la calle a las casas en x 2500', () => {
  const eje = tramo()[4]
  expect(eje.slice(2)).toEqual([
    [2500, 4461],
    [2600, 4480],
    [2800, 4522],
    [3200, 4602],
    [3470, 4664],
    [3600, 4720],
    [3820, 4820],
    [4000, 4862],
    [4200, 4913],
  ])
})

test('la franja sale en 1936, sigue en 1946 y se puede recorrer a pie', async () => {
  const hito = HITOS.find((h) => h.id === 'salida-sucre')
  expect([hito.nace, hito.muere, hito.transitable]).toEqual([5, 0, true])
  const { tramos } = await registroDelProyecto()
  const registro = tramos.find((t) => t.id === 'salida:sucre')
  expect(registro.etapas.map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 9.5],
    [1946, 9.5],
  ])
  expect(registro.etapas[0].puntos[0]).toEqual([2275, 4411])
})
