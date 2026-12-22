// Los frentes de 1772 leídos del plano de 1936 (#962, #963, #964): donde un edificio que sigue en pie fija la línea de
// la manzana, la cuadra de 1772 y el eje de su calle la siguen, y la fachada del hito queda en ella (R3 de specs/13).
import { describe, expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { seleccionarManzanas1772 } from '../../tools/manzanas-1772-lib.mjs'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { METRO } from '../../src/hitos/datos/marco.js'
import { conFrentes, RETIRO_POSTERIOR_M } from '../../tools/frentes-1772-lib.mjs'

const leer = (n) => JSON.parse(readFileSync(new URL(`../../tools/geo/referencias/${n}.json`, import.meta.url), 'utf8'))
const [red, { unidades }, { frentes }, { tramos }] = ['1772-red', '1772-unidades', '1772-frentes-1936', '1772-calles-1936'].map(leer)
const TOLERANCIA_M = 0.5 // la de R3
const MEDIA_CALZADA_M = 2

/** Metros del punto p a la recta por a y b, con signo. */
const aRecta = (p, [a, b]) => {
  const d = [b[0] - a[0], b[1] - a[1]]
  return ((d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) / Math.hypot(...d)) * METRO
}
const plantaDe = (id) => hitosConPlanta().filter((h) => h.id === id && (h.nace ?? 0) <= 1 && (!h.muere || h.muere > 1)).flatMap((h) => h.planta).flat()
const manzanas = seleccionarManzanas1772({ red, unidades, frentes, plaza: [8968.2, 6839], metro: METRO, hitos: hitosConPlanta(), todas: true }).manzanas

describe('conFrentes', () => {
  const cuadra = [[0, 0], [200, 0], [200, 200], [0, 200]] // px, en el sentido que deja retraerCuadra

  test('corre solo el lado que mira al frente, un retiro más afuera, y no muta la cuadra', () => {
    // Arrange
    const copia = structuredClone(cuadra)
    // Act: la fachada de 1936 va 5 m (10 px) más al este que el lado
    const p = conFrentes(cuadra, [{ linea: [[210, 20], [210, 180]] }], { metro: 0.5 })
    // Assert
    const este = 210 + RETIRO_POSTERIOR_M / 0.5
    expect(p.map((v) => v.map((x) => Math.round(x * 100) / 100))).toEqual([[0, 0], [este, 0], [este, 200], [0, 200]])
    expect(cuadra).toEqual(copia)
  })

  test('sin frentes deja la cuadra igual', () => {
    expect(conFrentes(cuadra, [], { metro: 0.5 })).toEqual(cuadra)
  })

  test('un frente que no corre junto a ningún lado es un error de la referencia', () => {
    expect(() => conFrentes(cuadra, [{ linea: [[300, 20], [300, 180]] }], { metro: 0.5 })).toThrow(/frente/)
  })
})

describe('los frentes de la referencia', () => {
  test.each(frentes.map((f) => [f.hitos.join(' y ') || f.unidad, f.tramo, f]))('%s: la fachada, la manzana y la calle de %s van juntas', (_, tramo, frente) => {
    const manzana = manzanas.find((m) => m.id === frente.unidad)
    // la manzana: algún lado, con el retiro de 1 m que le quita después retiro-1772, es la línea del plano
    const lados = manzana.poligono.map((p, i) => [p, manzana.poligono[(i + 1) % 4]])
    const medio = [0, 1].map((k) => (frente.linea[0][k] + frente.linea[1][k]) / 2)
    const cerca = Math.min(...lados.map((l) => Math.abs(Math.abs(aRecta(medio, l)) - RETIRO_POSTERIOR_M)))
    expect(cerca, 'la manzana').toBeLessThan(0.05)
    // cada hito: lo más saliente de su planta toca la línea
    const eje = tramos.find((t) => t.tramo === tramo).puntos
    const haciaLaCalle = Math.sign(aRecta([0, 1].map((k) => (eje[0][k] + eje.at(-1)[k]) / 2), frente.linea))
    for (const id of frente.hitos) {
      const sale = Math.max(...plantaDe(id).map((p) => aRecta(p, frente.linea) * haciaLaCalle))
      expect(Math.abs(sale), `${id}: ${sale.toFixed(2)} m`).toBeLessThanOrEqual(TOLERANCIA_M)
    }
    // la calle: su núcleo pasa entero por delante de la línea
    const quiebres = eje.slice(1, -1)
    expect(quiebres).toEqual(frente.eje)
    for (const p of quiebres) expect(aRecta(p, frente.linea) * haciaLaCalle).toBeGreaterThan(MEDIA_CALZADA_M)
  })

  test('cada frente dice de dónde sale', () => {
    for (const f of frentes) expect(f.fuente).toMatch(/1936/)
  })
})
