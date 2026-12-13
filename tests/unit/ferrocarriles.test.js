import { describe, test, expect } from 'vitest'
import { ferrocarriles, patioLaGuaira, patioCentral, patioPaloGrande, lechoDeVia, ANCHO_LECHO_M } from '../../src/hitos/datos/ferrocarriles.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'
import { LADO_MAXIMO_M, ALTO_SUELO_M } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import RIELES from '../../docs/evidencias/rieles.json'
import GEO from '../../docs/ferrocarriles-georreferencia.json'

const EPOCAS = [1, 2, 3, 4, 5, 6]
const vive = (p, e) => (p.nace ?? 0) <= e && !(p.muere && p.muere <= e)
const largo = ([a0, b0], [a1, b1]) => Math.hypot(a1 - a0, b1 - b0)
const areaTri = ([[a0, b0], [a1, b1], [a2, b2]]) => Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2
const clave = ([a, b]) => `${a},${b}`
/** El largo de las aristas que no comparte ningún otro triángulo: el borde de la losa, donde la parte suelo levanta pared. */
const largoDeBorde = (tris) => {
  const cuenta = new Map()
  for (const t of tris) for (let i = 0; i < 3; i++) {
    const [p, q] = [t[i], t[(i + 1) % 3]]
    const k = [clave(p), clave(q)].sort().join('|')
    const previo = cuenta.get(k)
    cuenta.set(k, { n: (previo?.n ?? 0) + 1, largo: largo(p, q) })
  }
  return [...cuenta.values()].filter((a) => a.n === 1).reduce((s, a) => s + a.largo, 0)
}

describe('el lecho de una vía: una tira de ancho fijo a lo largo de la polilínea leída', () => {
  const marco = { x: 0, y: 0, eje: [1, 0] }

  test('un tramo recto de 100 m da una tira de 100 m por el ancho del lecho, sin lados de más de 16 m', () => {
    const tris = lechoDeVia(marco, [[0, 0], [200, 0]])
    expect(tris.length).toBeLessThanOrEqual(16) // ocho paños como máximo, sin subdividir la diagonal recursivamente
    expect(tris.reduce((s, t) => s + areaTri(t), 0)).toBeCloseTo(100 * ANCHO_LECHO_M, 6)
    for (const t of tris) for (let i = 0; i < 3; i++) expect(largo(t[i], t[(i + 1) % 3])).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
  })

  test('en un quiebre las dos mitades comparten la junta (inglete): sin hueco ni pared por dentro', () => {
    // 50 m al este y 50 m al sur: el área es la de la línea media (100 m) por el ancho, y el borde, el contorno
    // (los dos lados, 2 × 100 m, más las dos puntas): una pared en la junta sumaría su largo
    const tris = lechoDeVia(marco, [[0, 0], [100, 0], [100, 100]])
    expect(tris.reduce((s, t) => s + areaTri(t), 0)).toBeCloseTo(100 * ANCHO_LECHO_M, 6)
    expect(largoDeBorde(tris)).toBeCloseTo(200 + 2 * ANCHO_LECHO_M, 6)
    expect(largoDeBorde(lechoDeVia(marco, [[0, 0], [200, 0]]))).toBeCloseTo(200 + 2 * ANCHO_LECHO_M, 6)
  })

  test('rechaza una polilínea de menos de dos puntos', () => {
    expect(() => lechoDeVia(marco, [[0, 0]])).toThrow(/dos puntos/)
  })
})

describe('las lecturas de las vías, por plano (#273)', () => {
  test('cada patio trae solo los planos que lo dibujan: el de 1911 no dibuja la vía del Central, el de 1889 no llega a Palo Grande', () => {
    // los tres patios y, fuera de ellos, las líneas de 1936 (tests/unit/ferrocarriles-lineas.test.js)
    expect(Object.keys(VIAS).sort()).toEqual(['bella-vista', 'calvario', 'catia', 'central', 'la-guaira', 'palo-grande', 'sabana-grande'])
    expect(Object.keys(VIAS['la-guaira'])).toEqual(['1889', '1911', '1936'])
    expect(Object.keys(VIAS.central)).toEqual(['1889', '1936'])
    expect(Object.keys(VIAS['palo-grande'])).toEqual(['1911', '1936'])
  })

  test('las lecturas de 1889 caen dentro del recorte del plano de Mestre calzado; ninguna fuera del mosaico', () => {
    const recorte1889 = GEO.planos['1889'].recorte
    for (const patio of Object.values(VIAS)) {
      for (const [anio, vias] of Object.entries(patio)) {
        for (const via of vias) {
          expect(via.length).toBeGreaterThanOrEqual(2)
          for (const [x, y] of via) {
            expect(x).toBeGreaterThan(0)
            expect(y).toBeGreaterThan(0)
            expect(x).toBeLessThan(18600)
            expect(y).toBeLessThan(14800)
            if (anio === '1889') {
              expect(x).toBeGreaterThanOrEqual(recorte1889[0])
              expect(x).toBeLessThanOrEqual(recorte1889[2])
            }
          }
        }
      }
    }
  })

  test('el dossier mide cada etapa que se dibuja: largo de vía y lo que pisa de las manzanas de esa época', () => {
    for (const [patio, planos] of Object.entries(VIAS)) {
      for (const anio of Object.keys(planos)) {
        const m = GEO.medicion[`${patio}-${anio}`]
        expect(m, `${patio}-${anio}`).toBeTruthy()
        expect(m.largoM).toBeGreaterThan(50)
      }
    }
  })
})

describe('los patios ferroviarios como hitos de suelo (#273)', () => {
  test('están en HITOS una vez cada uno, al final, y pasan la validación', () => {
    expect(ferrocarriles).toEqual([patioLaGuaira, patioCentral, patioPaloGrande])
    const fin = HITOS.findIndex((h) => h.id === 'tranvias-1889') + 1 // hasta los tranvías de 1889 (#274): detrás van los que entraron después (#567)
    expect(HITOS.slice(fin - 5, fin - 2)).toEqual(ferrocarriles) // detrás, los tranvías de 1911 y de 1889 (#274)
    expect(validarHitos(ferrocarriles, { ancho: 18600, alto: 14800 })).toEqual([])
  })

  test('no reservan ni retiran nada: planta vacía, se caminan', () => {
    for (const h of ferrocarriles) {
      expect(h.planta).toEqual([])
      expect(h.transitable).toBe(true)
      expect(h.suprime).toBeUndefined()
    }
  })

  test('solo partes de suelo: losas de piedra de 15 cm', () => {
    for (const h of ferrocarriles) {
      expect(h.partes.length).toBeGreaterThan(0)
      for (const p of h.partes) {
        expect(p.tipo).toBe('suelo')
        expect(p.alto).toBe(ALTO_SUELO_M)
        expect(p.triangulos.length).toBeGreaterThan(0)
      }
    }
  })

  // la vida de cada etapa: lo que dibuja cada plano, en su época; el de 1936 sigue en 1946
  const ETAPAS = {
    'patio-la-guaira': [[3, 4], [4, 5], [5, 0]],
    'patio-central': [[3, 4], [5, 0]],
    'patio-palo-grande': [[4, 5], [5, 0]],
  }

  test('cada etapa vive en la época de su plano, y la de 1936 sigue en 1946', () => {
    for (const h of ferrocarriles) {
      expect(h.partes.map((p) => [p.nace, p.muere])).toEqual(ETAPAS[h.id])
    }
  })

  test('nada antes de que exista: La Guaira (1883) y el Central (1886) desde 1889, el Gran Ferrocarril (1890) desde 1911', () => {
    const apertura = Object.fromEntries(RIELES.tramos.map((t) => [t.id.replace('riel:', ''), t.desde]))
    const AÑO = { 1: 1772, 2: 1843, 3: 1889, 4: 1911, 5: 1936, 6: 1946 }
    const linea = { 'patio-la-guaira': 'fc-la-guaira', 'patio-central': 'fc-central', 'patio-palo-grande': 'gran-ferrocarril' }
    for (const h of ferrocarriles) {
      for (const e of EPOCAS) {
        const dibuja = h.partes.some((p) => vive(p, e))
        if (AÑO[e] < apertura[linea[h.id]]) expect(dibuja, `${h.id} en ${AÑO[e]}`).toBe(false)
      }
      expect(AÑO[h.nace]).toBeGreaterThanOrEqual(apertura[linea[h.id]])
    }
    // en una época dibuja a lo sumo una etapa
    for (const h of ferrocarriles) for (const e of EPOCAS) expect(h.partes.filter((p) => vive(p, e)).length).toBeLessThanOrEqual(1)
  })

  test('el marco de cada patio queda a menos de 200 m de la marca de su estación', () => {
    const marca = { 'patio-la-guaira': 'cano-amarillo', 'patio-central': 'fc-central', 'patio-palo-grande': 'palo-grande' }
    for (const h of ferrocarriles) {
      const m = MARCAS.find((x) => x.id === marca[h.id])
      expect(Math.hypot(m.x - h.x, m.y - h.y) * 0.5, h.id).toBeLessThan(200)
    }
  })

  test('cada patio cita sus planos con enlace y dice lo que no se modela', () => {
    for (const h of ferrocarriles) {
      expect(h.fuente).toMatch(/https:\/\//)
      expect(h.verificar.join(' ')).toMatch(/ancho del lecho/)
      expect(h.verificar.join(' ')).toMatch(/estaci[oó]n/)
    }
  })
})
