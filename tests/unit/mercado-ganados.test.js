import { describe, test, expect } from 'vitest'
import { mercadoGanados, RECINTO_MERCADO_PX, PIEZAS_MERCADO_PX } from '../../src/hitos/datos/mercado-ganados.js'
import { mataderoSanMartin } from '../../src/hitos/datos/industria.js'
import { MARCAS_MERCADO_GANADOS } from '../../src/mercado-ganados-datos.js'
import { FICHAS_MERCADO_GANADOS } from '../../src/mercado-ganados-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/mercado-ganados-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2

/** ¿Se cruzan dos polígonos convexos? Separación por ejes. */
function secruzan(p, q) {
  for (const pol of [p, q]) {
    for (let i = 0; i < pol.length; i++) {
      const [a, b] = [pol[i], pol[(i + 1) % pol.length]]
      const n = [b[1] - a[1], a[0] - b[0]]
      const proy = (ps) => ps.map(([x, y]) => x * n[0] + y * n[1])
      const [pp, qq] = [proy(p), proy(q)]
      if (Math.max(...pp) <= Math.min(...qq) || Math.max(...qq) <= Math.min(...pp)) return false
    }
  }
  return true
}

/** La menor distancia (m) entre los vértices de un polígono y los lados de otro. */
function separacionM(p, q) {
  let d = Infinity
  for (const [ps, qs] of [[p, q], [q, p]]) {
    for (const v of ps) {
      for (let i = 0; i < qs.length; i++) {
        const [a, b] = [qs[i], qs[(i + 1) % qs.length]]
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
        const t = Math.max(0, Math.min(1, ((v[0] - a[0]) * dx + (v[1] - a[1]) * dy) / (dx * dx + dy * dy)))
        d = Math.min(d, Math.hypot(v[0] - a[0] - t * dx, v[1] - a[1] - t * dy))
      }
    }
  }
  return d * PLANO.metro
}

describe('el Mercado de Ganados de San Martín (#598)', () => {
  test('está en HITOS una vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'mercado-ganados')).toEqual([mercadoGanados])
    expect(validarHitos([mercadoGanados], PLANO)).toEqual([])
  })

  test('vive solo en 1889: no se prolonga a 1911 ni se traslada a la plaza de 1936', () => {
    expect(EPOCAS.filter((e) => vivo(mercadoGanados, e))).toEqual([3])
  })

  test('construye geometría', () => {
    expect(construirHitos([mercadoGanados], crearCoords(PLANO)).indices.length).toBeGreaterThan(0)
  })

  test('el recinto es el del dossier, con sus lados y su área', () => {
    expect(RECINTO_MERCADO_PX.map((p) => [...p])).toEqual(GEO.recinto1889.verticesPx)
    expect(Math.abs(areaM2(RECINTO_MERCADO_PX) - GEO.recinto1889.areaM2)).toBeLessThan(1)
    RECINTO_MERCADO_PX.forEach((p, i) => {
      const q = RECINTO_MERCADO_PX[(i + 1) % RECINTO_MERCADO_PX.length]
      expect(Math.hypot(q[0] - p[0], q[1] - p[1]) * PLANO.metro).toBeCloseTo(GEO.recinto1889.ladosM[i], 1)
    })
  })

  test('es suelo, no edificio: dos piezas convexas que cubren el recinto, transitables', () => {
    expect(PIEZAS_MERCADO_PX).toHaveLength(2)
    // convexas, y sin solaparse: sus áreas suman la del recinto
    for (const pieza of PIEZAS_MERCADO_PX) {
      const giros = pieza.map((a, i) => {
        const [b, c] = [pieza[(i + 1) % pieza.length], pieza[(i + 2) % pieza.length]]
        return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]))
      })
      expect(new Set(giros.filter(Boolean)).size).toBe(1)
    }
    const suma = PIEZAS_MERCADO_PX.reduce((s, p) => s + areaM2(p), 0)
    expect(Math.abs(suma - areaM2(RECINTO_MERCADO_PX))).toBeLessThan(1)
    expect(PIEZAS_MERCADO_PX.flat()).toContainEqual(GEO.piezasPx.corte)
    expect(mercadoGanados.transitable).toBe(true)
    // sin planta: no retira la manzana de 1889 que pisa, que en 1911 volvería sin casas (ver el dossier, § R13)
    expect(mercadoGanados.planta).toEqual([])
    expect(mercadoGanados.partes.map((p) => p.tipo)).toEqual(['suelo'])
    expect(mercadoGanados.suprime).toEqual(PIEZAS_MERCADO_PX)
    expect(mercadoGanados.sinArboles).toEqual(PIEZAS_MERCADO_PX)
    // la marca va sobre el recinto
    expect(puntoEnPoligono([mercadoGanados.x, mercadoGanados.y], RECINTO_MERCADO_PX)).toBe(true)
  })

  test('no se cruza con la Escuela de Artes y Oficios ni con el matadero, y deja libre la calle del sur', () => {
    const otros = hitosConPlanta().filter((h) => h.id !== 'mercado-ganados' && vivo(h, 3))
    const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])]
      .some((pol) => PIEZAS_MERCADO_PX.some((q) => secruzan(pol, q))))
    expect(pisados.map((o) => o.id)).toEqual([])
    // la calle que separa el 33 del 34: entre el recinto del matadero y el mercado quedan más de 10 m
    const [recintoMatadero] = mataderoSanMartin.suprime
    expect(separacionM(RECINTO_MERCADO_PX, recintoMatadero)).toBeGreaterThan(10)
  })

  test('el buscador lo encuentra en 1889', () => {
    const [lugar] = lugaresDe(HITOS).filter((l) => l.id === 'mercado-ganados')
    expect(lugar.nombre).toBe('Mercado de Ganados')
    expect([lugar.nace, lugar.muere]).toEqual([3, 4])
  })
})

describe('marca y ficha del Mercado de Ganados', () => {
  test('la marca es un espacio, vive solo en 1889 sobre el recinto y abre su ficha; la del matadero sigue aparte', () => {
    expect(MARCAS_MERCADO_GANADOS.map((m) => m.id)).toEqual(['mercado-ganados'])
    const m = marcas.find((x) => x.id === 'mercado-ganados')
    expect(m.hito).toBe('mercado-ganados')
    expect(MARCAS_MERCADO_GANADOS[0].clase).toBe('espacio')
    expect(EPOCAS.filter((e) => vivaEn(m, e))).toEqual([3])
    expect(nombreEn(m, 3).nombre).toBe('Mercado de Ganados')
    expect(FICHAS['mercado-ganados']).toBe(FICHAS_MERCADO_GANADOS['mercado-ganados'])
    expect(marcas.find((x) => x.id === 'matadero-san-martin').hito).toBe('matadero-san-martin')
  })

  test('la ficha dice el área del recinto y lo que no está comprobado', () => {
    const ficha = FICHAS_MERCADO_GANADOS['mercado-ganados']
    expect(ficha.textos.map(([e]) => e)).toEqual([3])
    const ha = (GEO.recinto1889.areaM2 / 10000).toFixed(2).replace('.', ',')
    expect(ficha.textos[0][1]).toMatch(`${ha} hectáreas`)
    expect(ficha.dudas).toMatch('corrales')
    expect(ficha.dudas).toMatch('1911')
    expect(mercadoGanados.fuente).toMatch('33 «Mercado de ganados»')
  })
})
