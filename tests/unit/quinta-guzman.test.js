import { describe, test, expect } from 'vitest'
import { quintaGuzman, MARCO_QUINTA, MEDIDAS_QUINTA } from '../../src/hitos/datos/quinta-guzman.js'
import { MARCAS_QUINTA_GUZMAN } from '../../src/quinta-guzman-datos.js'
import { FICHAS_QUINTA_GUZMAN } from '../../src/quinta-guzman-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/quinta-guzman-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2
const distM = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) * PLANO.metro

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

describe('la Quinta Guzmán del plano de 1889 (#603)', () => {
  test('está en HITOS una vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'quinta-guzman')).toEqual([quintaGuzman])
    expect(validarHitos([quintaGuzman], PLANO)).toEqual([])
  })

  test('vive solo en 1889: no se proyecta a 1843, 1911, 1936 ni 1946 por el nombre', () => {
    expect(EPOCAS.filter((e) => vivo(quintaGuzman, e))).toEqual([3])
  })

  test('construye geometría', () => {
    expect(construirHitos([quintaGuzman], crearCoords(PLANO)).indices.length).toBeGreaterThan(0)
  })

  test('el marco es el centro y el eje de la planta leída; las medidas, las del dossier', () => {
    const P = GEO.planta1889
    expect([MARCO_QUINTA.x, MARCO_QUINTA.y]).toEqual(P.centroPx)
    expect([...MARCO_QUINTA.eje]).toEqual(P.eje)
    expect(Math.hypot(...MARCO_QUINTA.eje)).toBeCloseTo(1, 3)
    const es = Object.values(P.esquinasPx)
    expect(es.reduce((s, p) => s + p[0], 0) / 4).toBeCloseTo(P.centroPx[0], 2)
    expect(es.reduce((s, p) => s + p[1], 0) / 4).toBeCloseTo(P.centroPx[1], 2)
    expect(Math.abs(areaM2(es) - P.areaM2)).toBeLessThan(1)
    expect([MEDIDAS_QUINTA.ancho, MEDIDAS_QUINTA.fondo]).toEqual([P.anchoM, P.fondoM])
    // ancho y fondo: los promedios de los lados opuestos medidos sobre el eje y su normal
    const { oeste: o, norte: n, este: e, sur: s } = P.enElMarco
    expect(Math.abs((n[0] - o[0] + e[0] - s[0]) / 2 - P.anchoM)).toBeLessThan(0.5)
    expect(Math.abs((s[1] - o[1] + e[1] - n[1]) / 2 - P.fondoM)).toBeLessThan(0.5)
    // la planta levantada se aparta del área leída menos de un 2 %
    expect(Math.abs(areaM2(quintaGuzman.planta[0]) - P.areaM2) / P.areaM2).toBeLessThan(0.02)
  })

  test('la planta cubre lo leído: cada esquina del plano a menos de 3 m del rectángulo', () => {
    const [rect] = quintaGuzman.planta
    for (const p of Object.values(GEO.planta1889.esquinasPx)) {
      const cercana = Math.min(...rect.map((q) => distM(p, q)))
      expect(puntoEnPoligono(p, rect) || cercana < 3, JSON.stringify(p)).toBe(true)
    }
  })

  test('no pisa el Cuartel San Carlos ni otro hito en pie en 1889', () => {
    const otros = hitosConPlanta().filter((h) => h.id !== 'quinta-guzman' && vivo(h, 3))
    const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])]
      .some((pol) => [...quintaGuzman.planta, ...quintaGuzman.suprime].some((q) => secruzan(pol, q))))
    expect(pisados.map((o) => o.id)).toEqual([])
  })

  test('el rótulo de 1936 queda a unos 140 m: no es la misma posición', () => {
    expect(distM(GEO.planta1889.centroPx, GEO.rotulo1936.posicionPx)).toBeCloseTo(GEO.rotulo1936.distanciaM, -1)
    expect(puntoEnPoligono(GEO.rotulo1936.posicionPx, quintaGuzman.sinArboles[0])).toBe(false)
  })

  test('el buscador la encuentra en 1889', () => {
    const [lugar] = lugaresDe(HITOS).filter((l) => l.id === 'quinta-guzman')
    expect(lugar.nombre).toBe('Quinta Guzmán')
    expect([lugar.nace, lugar.muere]).toEqual([3, 4])
  })
})

describe('marca y ficha de la Quinta Guzmán', () => {
  test('una sola marca, solo en 1889 y sobre el hito: ninguna en 1936', () => {
    expect(MARCAS_QUINTA_GUZMAN.map((m) => m.id)).toEqual(['quinta-guzman'])
    const m = marcas.find((x) => x.id === 'quinta-guzman')
    expect(m.hito).toBe('quinta-guzman')
    expect(EPOCAS.filter((e) => vivaEn(m, e))).toEqual([3])
    expect(nombreEn(m, 3).nombre).toBe('Quinta Guzmán')
    expect(marcas.filter((x) => /quinta guzm/i.test(nombreEn(x, 5)?.nombre ?? '') && vivaEn(x, 5))).toEqual([])
    expect(FICHAS['quinta-guzman']).toBe(FICHAS_QUINTA_GUZMAN['quinta-guzman'])
  })

  test('la ficha cita a Lovera De Sola y dice lo estimado y el rótulo de 1936', () => {
    const ficha = FICHAS_QUINTA_GUZMAN['quinta-guzman']
    expect(ficha.textos.map(([e]) => e)).toEqual([3])
    expect(ficha.textos[0][1]).toMatch('situada en los alrededores del Cuartel San Carlos')
    expect(ficha.dudas).toMatch(`${MEDIDAS_QUINTA.alto} metros`)
    expect(ficha.dudas).toMatch('140 metros')
    expect(quintaGuzman.fuente).toMatch('biblat.unam.mx')
  })
})
