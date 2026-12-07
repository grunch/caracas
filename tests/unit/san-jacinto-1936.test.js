// #639: en 1936 la plaza, el mercado y la cuadra van donde los dibuja el plano DCN de 1936, no en la manzana heredada
// de 1772 (16 m más angosta y 11 a 14 m más al sur). Las lecturas del plano están en docs/san-jacinto-georreferencia.json.
import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { recortarConvexo, areaConSigno } from '../../src/poligono.js'
import REFERENCIA from '../../tools/geo/referencias/1936-cuadras.json' with { type: 'json' }

const METRO = 0.5
const OESTE = [-0.976, -0.2177] // la calle del norte, de este a oeste (el marco de los hitos de San Jacinto)
const SUR = [OESTE[1], -OESTE[0]]
const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)
const plantasDe = (id, e) => hitosConPlanta().filter((h) => h.id === id && enPie(h, e)).flatMap((h) => h.planta)
const proyeccion = (poligonos, [ux, uy]) => {
  const vs = poligonos.flat().map(([x, y]) => (x * ux + y * uy) * METRO)
  return Math.max(...vs) - Math.min(...vs)
}
const area = (p) => Math.abs(areaConSigno(p)) * METRO ** 2
const comun = (p, q) => (p.length && q.length ? area(recortarConvexo(p, q)) : 0)
// lecturas del plano de 1936 (píxeles del mosaico)
const PEDESTAL_PX = [9340.5, 7077.5] // el cuadrado de unos 3 m en el centro de la plaza
const ESQUINA_MERCADO_PX = [9385, 7049] // la esquina noroeste del frente del «Mercado Principal»

describe('la cuadra de San Jacinto en 1936 sigue al plano de 1936 (#639)', () => {
  for (const e of [5, 6]) {
    test(`en ${e === 5 ? 1936 : 1946}, la plaza mide unos 30 m o más de este a oeste y unos 45 m de norte a sur`, () => {
      const plaza = plantasDe('plaza-venezolano', e)
      expect(plaza.length).toBeGreaterThan(0)
      expect(proyeccion(plaza, OESTE)).toBeGreaterThan(30)
      expect(proyeccion(plaza, SUR)).toBeGreaterThan(45)
    })

    test(`en ${e === 5 ? 1936 : 1946}, el mercado empieza en la esquina del plano y llega al cuerpo sur`, () => {
      const mercado = plantasDe('mercado-san-jacinto', e)
      const distancia = Math.min(...mercado.flat().map(([x, y]) => Math.hypot(x - ESQUINA_MERCADO_PX[0], y - ESQUINA_MERCADO_PX[1]))) * METRO
      expect(distancia).toBeLessThan(1)
      expect(proyeccion(mercado, SUR)).toBeGreaterThan(80) // la L sigue al sur hasta unos 86 m de la calle
    })

    test(`en ${e === 5 ? 1936 : 1946}, la plaza y el mercado no se pisan`, () => {
      for (const p of plantasDe('plaza-venezolano', e)) for (const q of plantasDe('mercado-san-jacinto', e)) expect(comun(p, q)).toBe(0)
    })
  }

  test('en 1936 el pedestal va en el cuadrado del plano, el ancla de la plaza', () => {
    // Arrange
    const { partes, x, y, eje } = HITOS.find((h) => h.id === 'plaza-venezolano')
    // la losa de piedra de 1936 (un suelo, como el de la plaza, para que vaya sobre el suelo dibujado)
    const pedestal = partes.find((p) => p.tipo === 'suelo' && p.muere === 6)

    // Act: su centro, de metros del marco (a sobre el eje, b a su derecha) a píxeles del plano
    const vertices = pedestal.triangulos.flat()
    const [a, b] = [0, 1].map((k) => (Math.min(...vertices.map((v) => v[k])) + Math.max(...vertices.map((v) => v[k]))) / 2)
    const px = [x + (a * eje[0] - b * eje[1]) / METRO, y + (a * eje[1] + b * eje[0]) / METRO]

    // Assert
    expect(Math.hypot(px[0] - PEDESTAL_PX[0], px[1] - PEDESTAL_PX[1]) * METRO).toBeLessThan(1)
    expect(plantasDe('plaza-venezolano', 5).some((p) => puntoEnPoligono(PEDESTAL_PX, p))).toBe(true)
  })

  test('la referencia parte la cuadra en sus unidades de casas, que no pisan la plaza ni el mercado de 1936', () => {
    const cuadra = REFERENCIA.cuadras.find((c) => c.id === 'san-jacinto')
    expect(cuadra.epoca).toBe(5)
    expect(cuadra.unidades.map((u) => u.id)).toEqual(['san-jacinto-oeste', 'san-jacinto-sur'])
    const hitos = [...plantasDe('plaza-venezolano', 5), ...plantasDe('mercado-san-jacinto', 5)]
    for (const u of cuadra.unidades) for (const h of hitos) expect(comun(u.poligono, h), u.id).toBeLessThan(1)
    // y la zona cubre la plaza y el mercado: lo que queda fuera de las unidades es de ellos o del pasaje
    for (const h of hitos) expect(comun(h, cuadra.zona)).toBeCloseTo(area(h), 0)
  })
})
