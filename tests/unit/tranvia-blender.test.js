import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { decodificarPak } from '../../src/pak.js'
import { MALLAS, PASO_POS, TIPOS, geometriaDe } from '../../src/tranvias-mov/modelo/malla.js'
import { ALERO_M, ASIENTO_M, LARGO_M, MEDIA_BATALLA_M, NUMEROS, PUESTOS } from '../../src/tranvias-mov/modelo/datos.js'
import { RADIOS, nivelPara } from '../../src/tranvias-mov/detalle.js'

const leer = (nivel) => {
  const b = gunzipSync(readFileSync(fileURLToPath(new URL(`../../src/tranvias-mov/modelo/${nivel}.pak`, import.meta.url))))
  return decodificarPak(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), TIPOS, (m) => { throw new Error(m) })
}
const puntos = (partes, malla) => {
  const a = partes[`${malla}Pos`]
  return Array.from({ length: a.length / 4 }, (_, k) => [0, 1, 2].map((c) => a[4 * k + c] * PASO_POS))
}
const caja = (ps) => [0, 1, 2].map((c) => ps.reduce(([a, b], p) => [Math.min(a, p[c]), Math.max(b, p[c])], [Infinity, -Infinity]))

describe('el modelo de Blender del tranvía de 1911', () => {
  const cerca = leer('cerca')
  const media = leer('media')

  test('trae el coche, lo que se invierte y un número por coche, con índices en regla', () => {
    for (const m of [...MALLAS, ...NUMEROS.map((n) => `N${n}`)]) {
      const g = geometriaDe(cerca, m)
      const n = g.attributes.aPos.count
      expect(g.index.count, m).toBeGreaterThan(300)
      expect(g.index.array.reduce((a, b) => Math.max(a, b), 0), m).toBe(n - 1)
      expect(g.attributes.aNor.count).toBe(n)
      expect(g.attributes.aCol.count).toBe(n)
    }
  })

  test('de cerca es detallado y a media distancia pesa al menos cuatro veces menos', () => {
    const tris = (p) => MALLAS.reduce((s, m) => s + p[`${m}Ind`].length / 3, 0)
    expect(tris(cerca)).toBeGreaterThan(60000)
    expect(tris(cerca)).toBeLessThan(140000)
    expect(tris(media)).toBeLessThan(tris(cerca) / 4)
  })

  test('mide lo que dicen sus medidas, pisa el riel y cabe en la calle', () => {
    for (const p of [cerca, media]) {
      const [x, y, z] = caja(puntos(p, 'Coche'))
      expect(x[1] - x[0]).toBeGreaterThan(LARGO_M - 0.1)
      expect(x[1] - x[0]).toBeLessThan(LARGO_M + 0.6)
      expect(Math.abs(y[0])).toBeLessThan(0.06)
      expect(z[1] - z[0]).toBeLessThan(2.7)
    }
  })

  test('el coche es igual por los dos extremos: con media vuelta ocupa el mismo lugar', () => {
    const [x, , z] = caja(puntos(cerca, 'Coche'))
    expect(x[0]).toBeCloseTo(-x[1], 1)
    expect(z[0]).toBeCloseTo(-z[1], 1)
  })

  test('las ruedas giran sobre sus ejes: cada vértice marcado está cerca del suyo', () => {
    const a = cerca.CochePos
    let marcados = 0
    for (let k = 0; k < a.length; k += 4) {
      const eje = (a[k + 3] & 0xffff) >> 8
      if (!eje) continue
      marcados++
      expect(Math.abs(a[k] * PASO_POS - (eje === 1 ? 1 : -1) * MEDIA_BATALLA_M)).toBeLessThan(0.45)
    }
    expect(marcados).toBeGreaterThan(500)
  })

  test('los puestos que se ofrecen están vacíos, vaya el coche hacia donde vaya', () => {
    const gente = puntos(cerca, 'Frente').filter(([, y]) => y > ASIENTO_M + 0.45 && y < ALERO_M)
    for (const { x, z } of PUESTOS) {
      for (const k of [1, -1]) {
        expect(gente.filter((p) => Math.hypot(p[0] * k - x, p[2] * k - z) < 0.13).length, `${x}, ${z}`).toBe(0)
      }
    }
    expect(gente.length).toBeGreaterThan(2000)
  })

  test('cuál se dibuja según la distancia, sin titilar en el borde', () => {
    const { cerca: c, media: m } = RADIOS.completo
    expect(nivelPara(c - 1, null, false)).toBe('cerca')
    expect(nivelPara(c + 1, null, false)).toBe('media')
    expect(nivelPara(c + 1, 'cerca', false)).toBe('cerca')
    expect(nivelPara(m * 2, 'media', false)).toBe(null)
    expect(nivelPara(c - 1, null, true)).toBe('media')
  })
})
