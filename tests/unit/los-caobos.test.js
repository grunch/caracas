import { describe, test, expect } from 'vitest'
import { losCaobos, plazasIndia, parquesTrazados } from '../../src/hitos/datos/parques.js'
import { TRAZADOS } from '../../src/hitos/datos/parques-trazado.js'
import { aMetrosDelMarco, triangularEnMarco, LADO_MAXIMO_M } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, validarMarcas } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/parques-georreferencia.json'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && !(h.muere && h.muere <= e)
const largo = ([a0, b0], [a1, b1]) => Math.hypot(a1 - a0, b1 - b0)
const areaTri = ([[a0, b0], [a1, b1], [a2, b2]]) => Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2
const pares = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]])
const areaAnillo = (r) => Math.abs(pares(r).reduce((s, [x, y], i, p) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2
const areaPx = (capa) => capa.reduce((s, [c, ...h]) => s + areaAnillo(c) - h.reduce((t, r) => t + areaAnillo(r), 0), 0)

describe('el suelo por trazado: de píxeles del mosaico a metros del marco del hito', () => {
  test('a va a lo largo del eje y b a su derecha (hacia el sur con el eje al este)', () => {
    const marco = { x: 1000, y: 2000, eje: [0, 1] } // eje hacia el sur: la derecha es el oeste
    expect(aMetrosDelMarco(marco)([1000, 2020])).toEqual([10, 0])
    expect(aMetrosDelMarco(marco)([980, 2000])).toEqual([0, 10])
    expect(aMetrosDelMarco({ x: 0, y: 0, eje: [1, 0] })([20, 40])).toEqual([10, 20])
  })

  test('los triángulos cubren el polígono, con huecos, y ningún lado pasa del máximo', () => {
    const marco = { x: 0, y: 0, eje: [1, 0] }
    const cuadro = [[0, 0, 200, 0, 200, 200, 0, 200], [50, 50, 150, 50, 150, 150, 50, 150]] // 100 × 100 m menos 50 × 50
    const tris = triangularEnMarco(marco, cuadro)
    expect(tris.reduce((s, t) => s + areaTri(t), 0)).toBeCloseTo(100 * 100 - 50 * 50, 6)
    for (const t of tris) for (let i = 0; i < 3; i++) expect(largo(t[i], t[(i + 1) % 3])).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
  })
})

describe('Los Caobos en 1936 y 1946: solo los caminos que dibuja el plano (#265)', () => {
  test('está en HITOS una vez, detrás de los que ya estaban, y pasa la validación', () => {
    expect(parquesTrazados).toEqual([losCaobos, plazasIndia])
    expect(HITOS.filter((h) => h.id === 'los-caobos')).toEqual([losCaobos])
    expect(HITOS.indexOf(losCaobos)).toBeGreaterThan(HITOS.findIndex((h) => h.id === 'plaza-venezolano'))
    expect(validarHitos([losCaobos], PLANO)).toEqual([])
  })

  test('vive en 1936 y 1946: el parque es de 1925 y los planos de 1889 y 1911 dibujan ahí la hacienda', () => {
    expect(EPOCAS.filter((e) => vivo(losCaobos, e))).toEqual([5, 6])
  })

  test('es suelo de tierra a ras, que se camina y no retira manzanas ni árboles', () => {
    expect(losCaobos.planta).toEqual([])
    expect(losCaobos.transitable).toBe(true)
    expect(losCaobos.suprime).toBeUndefined()
    expect(losCaobos.sinArboles).toBeUndefined()
    expect(losCaobos.partes).toHaveLength(1)
    expect(losCaobos.partes[0]).toMatchObject({ tipo: 'suelo', alto: 0.15 })
  })

  test('los caminos son los del trazado generado, con el área que dice el dossier', () => {
    const m2 = areaPx(TRAZADOS.CAOBOS_1936.caminos) * PLANO.metro ** 2
    expect(Math.abs(m2 - GEO.generado.caobos_1936.areasM2.caminos)).toBeLessThan(1)
    const tris = losCaobos.partes[0].triangulos
    expect(tris.reduce((s, t) => s + areaTri(t), 0)).toBeCloseTo(m2, 0)
  })

  test('la marca de Los Caobos apunta a su hito y sigue viva en las mismas épocas', () => {
    const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) }).find((m) => m.id === 'los-caobos')
    expect(marca.hito).toBe('los-caobos')
    expect([marca.px, marca.py, marca.nace, marca.muere ?? 0]).toEqual([13400, 8450, 5, 0])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
  })
})
