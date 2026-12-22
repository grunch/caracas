import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { compartenArea, puntoEnPoligono, zonasDeSupresion } from '../../src/hitos/suprimir.js'
import { frentesDeHito } from '../../tools/alineacion-hitos-lib.mjs'
import { tramosDibujables } from '../../tools/calles-epoca-lib.mjs'
import CALLES_1772 from '../../tools/geo/referencias/1772-calles-1936.json' with { type: 'json' }

// #968: en 1772 la fachada estaba 8 m detrás de la línea de la calle del oeste y la casa 512 (102 m² de techo, datos-
// 2026-12-21-c00660c) ocupaba la franja entre la iglesia y la tapia de las Carmelitas.
const CALLE_OESTE = 'L1772-0011:X1772-0045-X1772-0046'
const LINEA_M = 12 - 8 // las casas del mismo frente, a 4 m del eje (tools/alineacion-hitos.mjs)
const TOLERANCIA_M = 0.5
const METRO = 0.5
const CASA_512 = [[8787.2, 6266.3], [8718.8, 6253.2], [8721.5, 6238.8], [8740, 6242.2], [8790, 6251.8]]
const EPOCAS = [1, 2, 3, 4, 5, 6]
const altagracia = HITOS.find((h) => h.id === 'altagracia')
const enPie = (v, e) => (v.nace ?? 1) <= e && (!v.muere || e < v.muere)
const planta = (e) => hitosConPlanta().filter((h) => h.id === 'altagracia' && enPie(h, e)).flatMap((h) => h.planta)
const reserva = (e) => zonasDeSupresion([altagracia]).filter((z) => z.desde <= e && (!z.hasta || e < z.hasta)).map((z) => z.poligono)
const centro = (p) => [0, 1].map((i) => p.reduce((s, q) => s + q[i], 0) / p.length)

describe('Altagracia en 1772 (#968)', () => {
  test('la fachada da a la calle, en la línea de sus vecinas', () => {
    const frentes = frentesDeHito({ poligonos: planta(1), triangulos: [], ejes: tramosDibujables(CALLES_1772), metro: METRO })
    expect(Math.abs(frentes.find((f) => f.tramo === CALLE_OESTE)?.hitoM - LINEA_M)).toBeLessThanOrEqual(TOLERANCIA_M)
  })

  test('lo que se dibuja va donde está la planta, en cada época', () => {
    const [ex, ey] = altagracia.eje
    for (const e of EPOCAS) {
      const [parte, ...resto] = altagracia.partes.filter((p) => enPie(p, e))
      expect(resto, `${e}`).toEqual([])
      const medio = (parte.a ?? 0) + parte.largo / 2
      const [x, y] = centro(planta(e)[0])
      expect((x - altagracia.x) * METRO).toBeCloseTo(medio * ex, 1)
      expect((y - altagracia.y) * METRO).toBeCloseTo(medio * ey, 1)
    }
  })

  test('la reserva cubre la iglesia en las seis épocas y, solo en 1772, se lleva la casa de la franja del sur', () => {
    for (const e of EPOCAS) {
      const [iglesia] = planta(e)
      const [cx, cy] = centro(iglesia)
      const esquinas = iglesia.map(([x, y]) => [x + (cx - x) * 0.01, y + (cy - y) * 0.01]) // apenas adentro: las dos pueden coincidir
      for (const p of esquinas) expect(reserva(e).some((z) => puntoEnPoligono(p, z)), `${p} en ${e}`).toBe(true)
      expect(reserva(e).some((z) => puntoEnPoligono(centro(CASA_512), z)), `${e}`).toBe(e === 1)
    }
  })

  test('la reserva no pisa la de ningún otro hito en pie', () => {
    const otros = HITOS.filter((h) => h.id !== 'altagracia' && Math.hypot(h.x - altagracia.x, h.y - altagracia.y) < 800)
    for (const e of EPOCAS) {
      for (const h of otros) {
        const suyas = zonasDeSupresion([h]).filter((z) => z.desde <= e && (!z.hasta || e < z.hasta))
        for (const z of suyas) for (const r of reserva(e)) expect(compartenArea(z.poligono, r), `${h.id} en ${e}`).toBe(false)
      }
    }
  })
})
