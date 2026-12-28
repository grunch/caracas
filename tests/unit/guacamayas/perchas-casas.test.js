// Dónde puede posarse una guacamaya en las casas (src/guacamayas/perchas-casas.js): corre en el worker que las levanta.
import { describe, test, expect } from 'vitest'
import { perchasDeCasas } from '../../../src/guacamayas/perchas-casas.js'
import { leerPerchas, CAMPOS_PERCHA } from '../../../src/guacamayas/perchas.js'
import { extruirCasas, prepararCasas, paqueteDeGeometria, empacarTecho } from '../../../src/ciudad.js'
import { CUBIERTA } from '../../../src/techos.js'
import { empacarVida } from '../../../src/vida.js'
import { posicionDeVertice } from '../../../src/posicion-compacta.js'

const coords = { aMundo: (x, y) => ({ x, z: y }), metro: 1 }

/** `n` casas en fila, de 12 × 9 m, con teja; cada una nace en `nace` y muere en `muere`. */
function paqueteDe(n, { nace = 1, muere = 0, estilo = 0, historia = null, semilla = (i) => (i * 7919 + 13) % 65536 } = {}) {
  const vertices = [], techos = [], vida = [], historias = []
  for (let i = 0; i < n; i++) {
    const x = i * 20
    techos.push(vertices.length / 2, 4, empacarTecho({ pisos: 1, estilo }), semilla(i))
    vertices.push(x, 0, x + 12, 0, x + 12, 9, x, 9)
    vida.push(empacarVida({ nace, muere }))
    if (historia) historias.push(...historia)
  }
  const datos = { vertices: Float32Array.from(vertices), techos: Uint32Array.from(techos), vida: Uint32Array.from(vida), ...(historia && { historia: Uint8Array.from(historias) }) }
  return paqueteDeGeometria(extruirCasas(prepararCasas(datos, coords)))
}
const cumbreras = (paquete, una = 1) => leerPerchas(perchasDeCasas(paquete, { cumbreras: una, frentes: 0 }))
const frentes = (paquete, una = 1) => leerPerchas(perchasDeCasas(paquete, { cumbreras: 0, frentes: una }))

/** Lo más alto de la casa que tiene su ancla en `x` (están cada 20 m). */
const alturaMaxima = (paquete, x) => {
  let y = 0
  for (let k = 0; k < paquete.atributos.position.length / 3; k++) {
    const p = posicionDeVertice(paquete, k)
    if (Math.abs(p[0] - x) < 9) y = Math.max(y, p[1])
  }
  return y
}

describe('las cumbreras de una baldosa', () => {
  test('una por casa de teja, en lo más alto de su tejado', () => {
    const paquete = paqueteDe(6)
    const c = cumbreras(paquete)
    expect(c).toHaveLength(6)
    for (const { a, b, ancla } of c) {
      expect(a[1]).toBeCloseTo(b[1], 1)
      expect(a[1]).toBeCloseTo(alturaMaxima(paquete, ancla[0]), 1)
      expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeGreaterThan(2)
    }
  })

  test('dos casas con la misma semilla (es un número de 16 bits) tienen cada una la suya', () => {
    const paquete = paqueteDe(5, { semilla: () => 4321 })
    for (const lista of [cumbreras(paquete), frentes(paquete)]) {
      expect(lista.map(({ ancla }) => Math.round(ancla[0])).sort((a, b) => a - b)).toEqual([6, 26, 46, 66, 86])
    }
  })

  test('solo una parte de las casas tiene percha, y siempre las mismas', () => {
    const paquete = paqueteDe(200)
    const pocas = perchasDeCasas(paquete, { cumbreras: 0.1, frentes: 0.1 }), cuantas = pocas.length / CAMPOS_PERCHA
    expect(cuantas).toBeGreaterThan(10); expect(cuantas).toBeLessThan(90)
    expect(perchasDeCasas(paquete, { cumbreras: 0.1, frentes: 0.1 })).toEqual(pocas)
  })

  test('lleva la vida y el ancla de su casa, y los pisos con que se levantó', () => {
    const [c] = cumbreras(paqueteDe(1, { nace: 2, muere: 5 }))
    expect(c).toMatchObject({ nace: 2, muere: 5, pisos: 1, frente: null })
    expect(c.ancla[0]).toBeCloseTo(6, 0)
    expect(c.ancla[1]).toBeCloseTo(4.5, 0)
  })

  test('sin techos de teja no hay cumbreras', () => {
    const paquete = paqueteDe(3)
    const { aInfo } = paquete.atributos
    for (let k = 2; k < aInfo.length; k += 4) aInfo[k] = (aInfo[k] & ~0xf0) | (CUBIERTA.AZOTEA << 4)
    expect(cumbreras(paquete)).toHaveLength(0)
  })
})

describe('los frentes', () => {
  test('uno por casa, en lo alto de la pared que da a la calle, con su alero', () => {
    const f = frentes(paqueteDe(4))
    expect(f).toHaveLength(4)
    for (const { a, b, ancla, frente } of f) {
      expect(a[1]).toBeCloseTo(b[1], 1)
      expect(a[1]).toBeGreaterThan(3); expect(a[1]).toBeLessThan(6)
      expect(Math.hypot(...frente.n)).toBeCloseTo(1, 3)
      const medio = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2]
      expect((medio[0] - ancla[0]) * frente.n[0] + (medio[1] - ancla[1]) * frente.n[1]).toBeGreaterThan(1) // mira hacia afuera de la casa
      expect(frente.vuelo).toBeGreaterThan(0.3); expect(frente.vuelo).toBeLessThan(0.9)
      expect(frente.caida).toBeCloseTo(frente.vuelo * Math.tan((27.5 * Math.PI) / 180), 1)
      expect(frente.pretil).toBe(0)
    }
  })

  test('la que pasa de colonial a republicana trae el pretil que sube en su época', () => {
    const [f] = frentes(paqueteDe(1, { estilo: 1, historia: [16, 16, 16, 17, 17, 17] }))
    expect(f.frente.pretil).toBeCloseTo(0.75, 2)
  })
})
