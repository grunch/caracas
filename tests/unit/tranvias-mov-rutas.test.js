import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { RUTAS, RUTAS_FUERA, TOLERANCIA_EMPALME_M, LARGO_MINIMO } from '../../src/tranvias-mov/rutas.js'
import { calcularRutas, textoDeRutas, TOLERANCIA_EMPALME_M as TOL } from '../../tools/tranvias-mov-rutas.mjs'
import { EJES_1889 } from '../../src/hitos/datos/tranvias-vias-1889.js'
import { EJES } from '../../src/hitos/datos/tranvias-vias.js'
import { METRO } from '../../src/hitos/datos/marco.js'
import { distanciaAPolilinea } from '../../tools/trenes-rutas-lib.mjs'

const SALIDA = fileURLToPath(new URL('../../src/tranvias-mov/rutas.js', import.meta.url))

describe('rutas de tranvías (#735)', () => {
  test('el archivo es el que escribe tools/tranvias-mov-rutas.mjs', () => {
    expect(readFileSync(SALIDA, 'utf8')).toBe(textoDeRutas())
  })

  test('solo hay rutas en 1889 y 1911', () => {
    expect([...new Set(RUTAS.map((r) => r.epoca))].sort()).toEqual([3, 4])
    expect(RUTAS.filter((r) => r.año === 1889).length).toBeGreaterThanOrEqual(5)
    expect(RUTAS.filter((r) => r.año === 1911).length).toBeGreaterThanOrEqual(5)
  })

  test('cada ruta alcanza el largo mínimo de su época', () => {
    for (const r of RUTAS) expect(r.largoM, r.id).toBeGreaterThanOrEqual(LARGO_MINIMO[r.epoca])
  })

  test('1936 y 1946 quedan fuera, con motivo', () => {
    expect(RUTAS_FUERA.map((f) => f.epoca).sort()).toEqual([5, 6])
    for (const f of RUTAS_FUERA) expect(f.motivo.length).toBeGreaterThan(40)
  })

  test('cada punto de la ruta está sobre algún eje de su plano (sin inventar tramos)', () => {
    const ejesDe = { 3: EJES_1889['1889'], 4: EJES['1911'] }
    const margen = TOLERANCIA_EMPALME_M / METRO + 1e-3
    for (const r of RUTAS) {
      const ejes = ejesDe[r.epoca]
      for (const p of r.puntos) {
        const d = Math.min(...ejes.map((e) => distanciaAPolilinea(p, e)))
        expect(d, `${r.id} ${p}`).toBeLessThanOrEqual(margen)
      }
    }
  })

  test('cada empalme apunta a su hueco (o al punto compartido) en la ruta', () => {
    for (const r of RUTAS) {
      for (const { indice, separacionM } of r.empalmes) {
        if (separacionM === 0) continue
        const [a, b] = [r.puntos[indice], r.puntos[indice + 1]]
        expect(Math.hypot(a[0] - b[0], a[1] - b[1]) * METRO, `${r.id} ${indice}`).toBeCloseTo(separacionM, 1)
      }
    }
  })

  test('calcularRutas cuadra con RUTAS y la tolerancia es 12 m', () => {
    expect(TOL).toBe(12)
    expect(TOLERANCIA_EMPALME_M).toBe(12)
    expect(calcularRutas().map((r) => r.id)).toEqual(RUTAS.map((r) => r.id))
  })
})
