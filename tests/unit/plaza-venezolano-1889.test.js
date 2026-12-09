// #639, 1889: la cuadra de San Jacinto como la parte el plano de Mestre. La plaza «B» en el ángulo noroeste, el solar
// del mercado «23» al este y, entre los dos, el pasaje en blanco que también corre al sur de la plaza y al norte del
// solar; al sur, la cuadra de casas. Medidas como fracciones de la cuadra de Mestre, llevadas a la manzana del mapa.
// La pila «la India», entre la baranda oriental de la plaza y el pasaje (Landaeta Rosales).
import { describe, test, expect } from 'vitest'
import { plazaVenezolano, PLAZA_1889_PX, PASAJE_1889_PX, PILA_INDIA_1889 } from '../../src/hitos/datos/plaza-venezolano.js'
import { solarDelMercado, SOLAR_1889_PX, enSolar } from '../../src/hitos/datos/san-jacinto.js'
import { hitosConPlanta, plantasParaCaminar } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { areaConSigno, recortarConvexo } from '../../src/poligono.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { plazasDeReferencia } from '../../tools/plazas-manzanas.mjs'
import REFERENCIA from '../../tools/geo/referencias/1889-plazas.json' with { type: 'json' }

const METRO = 0.5
const area = (p) => Math.abs(areaConSigno(p)) * METRO ** 2
const comun = (p, q) => area(recortarConvexo(p, q))
// la manzana del mapa en 1889 (V1772-37528-0-0, la heredada de 1772), redondeada
const MANZANA = [[9322, 7057], [9532, 7104], [9485, 7317], [9274, 7271]]
const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)
const partes = (tipo) => plazaVenezolano.partes.filter((p) => p.tipo === tipo)
const vivas = (p, e) => (p.nace ?? 0) <= e && (!p.muere || p.muere > e)

describe('la cuadra de San Jacinto en 1889 sigue al plano de Mestre (#639)', () => {
  test('la plaza B mide unos 36 × 45 m en el ángulo noroeste de la manzana, y el solar 23 unos 51 × 54 m al este', () => {
    expect(area(PLAZA_1889_PX)).toBeGreaterThan(1500)
    expect(area(PLAZA_1889_PX)).toBeLessThan(1800)
    expect(area(SOLAR_1889_PX)).toBeGreaterThan(2600)
    expect(area(SOLAR_1889_PX)).toBeLessThan(2900)
    expect(puntoEnPoligono([9330, 7072], PLAZA_1889_PX)).toBe(true) // junto a la esquina noroeste
    expect(puntoEnPoligono([9515, 7125], SOLAR_1889_PX)).toBe(true) // junto a la esquina noreste
    expect(comun(PLAZA_1889_PX, SOLAR_1889_PX)).toBe(0)
  })

  test('el pasaje separa la plaza del solar (unos 20 m) y no pisa ninguno de los dos', () => {
    const franja = PASAJE_1889_PX[1]
    for (const p of PASAJE_1889_PX) {
      expect(comun(p, PLAZA_1889_PX)).toBeLessThan(0.5)
      expect(comun(p, SOLAR_1889_PX)).toBeLessThan(0.5)
    }
    expect(area(franja)).toBeGreaterThan(1000)
    const centroDe = (ps) => [0, 1].map((k) => ps.reduce((s, q) => s + q[k], 0) / ps.length)
    expect(puntoEnPoligono(centroDe(franja), MANZANA)).toBe(true)
  })

  test('la referencia de 1889 abre la manzana con la plaza y el pasaje: las mismas figuras que el hito, aprobadas', () => {
    const unidades = plazasDeReferencia(REFERENCIA)
    expect(unidades.map((u) => u.id)).toEqual(['plaza-b', 'pasaje-norte', 'pasaje-franja', 'pasaje-sur'])
    const esperadas = [PLAZA_1889_PX, ...PASAJE_1889_PX]
    unidades.forEach((u, i) => u.poligono.forEach(([x, y], k) => {
      expect(x).toBeCloseTo(esperadas[i][k][0], 1)
      expect(y).toBeCloseTo(esperadas[i][k][1], 1)
    }))
    expect(REFERENCIA.evidencia).toMatch(/Mestre/)
  })

  test('R13: abiertas la plaza y el pasaje, el solar ocupa menos de la mitad de lo que queda de la manzana', () => {
    const abierto = [PLAZA_1889_PX, ...PASAJE_1889_PX].reduce((s, p) => s + comun(MANZANA, p), 0)
    const queda = area(MANZANA) - abierto
    expect(comun(MANZANA, SOLAR_1889_PX) / queda).toBeLessThan(0.45)
    // la mitad sur queda de casas, como la dibuja Mestre
    expect(puntoEnPoligono([9380, 7280], MANZANA)).toBe(true)
    for (const p of [PLAZA_1889_PX, SOLAR_1889_PX, ...PASAJE_1889_PX]) expect(puntoEnPoligono([9380, 7280], p)).toBe(false)
  })

  test('en 1889 la plaza no tiene planta (la abre la referencia); el solar es el 23, no el contorno de 1897', () => {
    expect(hitosConPlanta().filter((h) => h.id === 'plaza-venezolano' && enPie(h, 3))).toEqual([])
    expect(solarDelMercado.planta).toEqual([SOLAR_1889_PX])
    expect([solarDelMercado.nace, solarDelMercado.muere]).toEqual([3, 4])
    expect(solarDelMercado.verificar.join(' ')).toMatch(/«23»/)
  })

  test('en 1889: el suelo de la plaza y el pasaje, la baranda, la huella del pedestal en el centro de la plaza, la pila y el reloj de sol', () => {
    const de1889 = plazaVenezolano.partes.filter((p) => vivas(p, 3))
    expect(de1889.map((p) => p.tipo).sort()).toEqual(['baranda', 'huella', 'pilaIndia', 'relojDeSol', 'suelo', 'suelo'])
    expect(plazaVenezolano.partes.filter((p) => vivas(p, 2)).map((p) => p.tipo).sort()).toEqual(['relojDeSol', 'terraza'])
    for (const p of de1889) expect([p.nace, p.muere]).toEqual([3, 4])
    const [huella] = partes('huella')
    const [baranda] = partes('baranda')
    expect(huella.a).toBeCloseTo(baranda.a, 5)
    expect(huella.b).toBeCloseTo(baranda.b, 5)
  })

  test('la pila va entre la baranda oriental y el pasaje, a la altura del centro de la plaza', () => {
    const [pila] = partes('pilaIndia')
    const [baranda] = partes('baranda')
    expect(pila.a).toBeCloseTo(PILA_INDIA_1889.a, 5)
    const bordeEste = baranda.b - baranda.fondo / 2
    expect(pila.b).toBeLessThan(bordeEste)
    expect(bordeEste - pila.b).toBeLessThan(3)
    expect(Math.abs(pila.a - baranda.a)).toBeLessThan(1)
    const enPx = PILA_INDIA_1889.px
    expect(puntoEnPoligono(enPx, PASAJE_1889_PX[1])).toBe(true)
  })

  test('las fichas de 1889 cuentan la plaza B, el pasaje, la pila y el solar 23', () => {
    const plaza = new Map(FICHAS['plaza-venezolano'].textos).get(3)
    expect(plaza).toMatch(/«B»/)
    expect(plaza).toMatch(/pasaje/)
    expect(plaza).toMatch(/la India/)
    const mercado = new Map(FICHAS['san-jacinto'].textos).get(3)
    expect(mercado).toMatch(/«23»/)
  })

  test('el marco del solar: enSolar lleva a la esquina noreste de la manzana', () => {
    const [x, y] = enSolar(0, 0)
    expect(Math.hypot(x - 9533, y - 7103)).toBeLessThan(0.01)
  })
})

describe('a pie, en 1889 chocan la baranda y la pila; las entradas y la plaza se caminan (#639, revisión de Codex)', () => {
  const piezas = (e) => plantasParaCaminar().filter((h) => h.id === 'plaza-venezolano' && enPie(h, e) && !h.transitable).flatMap((h) => h.planta)
  const chocaEn = (e, p) => piezas(e).some((q) => puntoEnPoligono(p, q))
  const entre = ([x0, y0], [x1, y1], t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]
  const lados = PLAZA_1889_PX.map((p, i) => [p, PLAZA_1889_PX[(i + 1) % 4]])

  test('la reja choca a lo largo de cada lado y deja libre la entrada del medio', () => {
    for (const [p, q] of lados) {
      expect(chocaEn(3, entre(p, q, 0.25)), `reja ${p}`).toBe(true)
      expect(chocaEn(3, entre(p, q, 0.75)), `reja ${q}`).toBe(true)
      expect(chocaEn(3, entre(p, q, 0.5)), `entrada ${p}`).toBe(false)
    }
  })

  test('la pila choca; el medio de la plaza se camina; nada de esto choca en 1843 ni en 1911', () => {
    expect(chocaEn(3, PILA_INDIA_1889.px)).toBe(true)
    const centro = [0, 1].map((k) => PLAZA_1889_PX.reduce((s, p) => s + p[k], 0) / 4)
    expect(chocaEn(3, centro)).toBe(false)
    expect(chocaEn(2, PILA_INDIA_1889.px)).toBe(false)
    expect(chocaEn(4, PILA_INDIA_1889.px)).toBe(false)
    expect(chocaEn(4, entre(...lados[0], 0.25))).toBe(false)
  })
})
