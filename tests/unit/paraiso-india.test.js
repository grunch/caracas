import { describe, test, expect } from 'vitest'
import { plazasIndia, MARCO_INDIA, parquesTrazados } from '../../src/hitos/datos/parques.js'
import { TRAZADOS } from '../../src/hitos/datos/parques-trazado.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_PARAISO } from '../../src/paraiso-monumentos-datos.js'
import { FICHAS_PARAISO } from '../../src/paraiso-fichas.js'
import { normalizarMarcas, validarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => (h.nace ?? 0) <= e && !(h.muere && h.muere <= e)
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
// lecturas propias de los planos (docs/paraiso-georreferencia.json)
const CIRCULO_ROJO_1911_PX = [5456.0, 10531.1] // la redoma del Monumento Carabobo en el calce de 1911
const ROJOS_PLAZAS_1911_PX = { F: [5383.6, 10460.8], E: [5521.2, 10592.3] } // los recuadros rojos de las plazas F y E
const INSTITUTO_PEDAGOGICO_PX = [5560, 10400] // el rótulo, al este de la redoma: no es plaza
const PISTA_1936_PX = [5534, 9985] // el centro de la pista del hipódromo
// las esquinas de las dos plazas de 1936 (norte, este, sur, oeste), las mismas de tools/geo/parques_trazado.py
const PETION_PX = [[5299.1, 10376.4], [5427.7, 10514.0], [5325.5, 10618.6], [5193.6, 10480.0]]
const CAMILO_TORRES_PX = [[5442.7, 10536.8], [5579.1, 10666.4], [5474.5, 10768.6], [5347.3, 10626.4]]
const medio = (esquinas) => [esquinas.reduce((s, [x]) => s + x, 0) / 4, esquinas.reduce((s, [, y]) => s + y, 0) / 4]
const centro = (anillo) => {
  const p = Array.from({ length: anillo.length / 2 }, (_, i) => [anillo[2 * i], anillo[2 * i + 1]])
  return [p.reduce((s, [x]) => s + x, 0) / p.length, p.reduce((s, [, y]) => s + y, 0) / p.length]
}

describe('el Monumento a Carabobo (La India) y las plazas Petión y Camilo Torres (#266)', () => {
  test('está en HITOS una vez, al final, y pasa la validación', () => {
    expect(parquesTrazados.at(-1)).toBe(plazasIndia)
    expect(HITOS.filter((h) => h.id === 'plazas-india')).toEqual([plazasIndia])
    const fin = HITOS.findIndex((h) => h.id === 'tranvia-la-pastora') + 1 // hasta el tranvía de La Pastora (#274): detrás van los que entraron después (#270)
    expect(HITOS.at(fin - 7)).toBe(plazasIndia) // detrás, los patios ferroviarios (#273) y los tranvías de 1911, 1889 y La Pastora (#274)
    expect(validarHitos([plazasIndia], PLANO)).toEqual([])
  })

  test('el pedestal desde 1911; las plazas ajardinadas desde 1936; nada antes', () => {
    expect(EPOCAS.filter((e) => vivo(plazasIndia, e))).toEqual([4, 5, 6])
    const [pedestal, tierra, jardines] = plazasIndia.partes
    expect(EPOCAS.filter((e) => vivo({ ...plazasIndia, ...pedestal }, e))).toEqual([4, 5, 6])
    for (const p of [tierra, jardines]) expect(EPOCAS.filter((e) => vivo({ ...plazasIndia, ...p }, e))).toEqual([5, 6])
    expect(plazasIndia.partes.map((p) => p.tipo)).toEqual(['suelo', 'suelo', 'suelo'])
    // a ras: ni pedestal ni estatua se levantan; la plaza de tierra hace de caminos y los jardines van 15 cm encima
    expect(plazasIndia.partes.map((p) => p.alto)).toEqual([0.15, 0.15, 0.3])
  })

  test('el pedestal es el cuadrado girado de 1936, de 8,8 m de punta a punta, centrado en el marco', () => {
    const [anillo] = TRAZADOS.INDIA_1936.pedestal[0]
    expect(metros(centro(anillo), [MARCO_INDIA.x, MARCO_INDIA.y])).toBeLessThan(0.2)
    expect(metros([anillo[0], anillo[1]], [anillo[4], anillo[5]])).toBeCloseTo(8.8, 0)
  })

  test('el círculo rojo de 1911 y las plazas F y E salen corridos lo mismo en su calce: unos 40 m al noreste', () => {
    const corrimiento = ([x, y], [x0, y0]) => [(x - x0) * PLANO.metro, (y - y0) * PLANO.metro]
    const [dx, dy] = corrimiento(CIRCULO_ROJO_1911_PX, [MARCO_INDIA.x, MARCO_INDIA.y])
    expect(Math.hypot(dx, dy)).toBeCloseTo(40.9, 0)
    for (const [rojo, plaza] of [[ROJOS_PLAZAS_1911_PX.F, medio(PETION_PX)], [ROJOS_PLAZAS_1911_PX.E, medio(CAMILO_TORRES_PX)]]) {
      const [ex, ey] = corrimiento(rojo, plaza)
      expect(Math.hypot(ex - dx, ey - dy)).toBeLessThan(15) // el mismo corrimiento, dentro del error del calce
    }
  })

  test('reserva el pedestal desde 1911 y las dos plazas desde 1936, sin tocar el Pedagógico ni la pista', () => {
    const reservado = (punto, e) => zonasDeSupresion([plazasIndia]).some((z) => z.desde <= e && (!z.hasta || z.hasta > e) && puntoEnPoligono(punto, z.poligono))
    expect(reservado([MARCO_INDIA.x, MARCO_INDIA.y], 3)).toBe(false)
    expect(reservado([MARCO_INDIA.x, MARCO_INDIA.y], 4)).toBe(true)
    const petion = medio(PETION_PX)
    expect(reservado(petion, 4)).toBe(false)
    expect(reservado(petion, 5)).toBe(true)
    for (const e of [5, 6]) {
      expect(reservado(INSTITUTO_PEDAGOGICO_PX, e)).toBe(false)
      expect(reservado(PISTA_1936_PX, e)).toBe(false)
    }
    // se camina: en el modo a pie no choca
    expect(hitosConPlanta().filter((h) => h.id === 'plazas-india').every((h) => h.transitable)).toBe(true)
  })
})

describe('la marca y la ficha de La India', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
  const india = marcas.find((m) => m.id === 'la-india')

  test('la marca sale del hito, en el pedestal, desde 1911, y entra en MARCAS', () => {
    expect(MARCAS.filter((m) => m.id === 'la-india')).toEqual([...MARCAS_PARAISO])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect([india.px, india.py]).toEqual([MARCO_INDIA.x, MARCO_INDIA.y])
    expect([vivaEn(india, 3), vivaEn(india, 4), vivaEn(india, 6)]).toEqual([false, true, true])
    expect(nombreEn(india, 4).nombre).toBe('Monumento Carabobo')
    expect(india.fuente).toMatch(/maps\.princeton\.edu/)
    expect(india.fuente).toMatch(/umedia\.lib\.umn\.edu/)
    expect(india.dudas).toMatch(/no se reconcilia/)
  })

  test('el punto de la marca cae en el recinto del hito en las tres épocas (R9)', () => {
    for (const e of [4, 5, 6]) {
      const recintos = hitosConPlanta().filter((h) => h.id === 'plazas-india' && h.nace <= e && !(h.muere && h.muere <= e))
      expect(recintos.some((h) => h.planta.some((pol) => puntoEnPoligono([india.px, india.py], pol))), `${e}`).toBe(true)
    }
  })

  test('la ficha cuenta lo que dibuja cada plano y la discrepancia con FAC', () => {
    const f = FICHAS_PARAISO['la-india']
    expect(f.textos.map(([e]) => e)).toEqual([4, 5, 6])
    expect(f.textos[0][1]).toMatch(/21 de agosto de 1911/)
    expect(f.textos[0][1]).toMatch(/Petión \(F\)/)
    expect(f.textos[1][1]).toMatch(/1919/)
    expect(f.dudas).toMatch(/La Vaquera/)
    expect(f.dudas).toMatch(/Washington/)
  })
})
