import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, test } from 'vitest'
import { decodificarPak } from '../../src/pak.js'
import { geometriaDe, PASO_POS, PIEZAS, TIPOS } from '../../src/estatua/malla.js'
import { INDICES, POSICIONES } from '../../src/hitos/estatua-bolivar-malla.js'

const leer = (nivel) => {
  const crudo = gunzipSync(readFileSync(new URL(`../../src/estatua/${nivel}.pak`, import.meta.url)))
  return decodificarPak(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength), TIPOS)
}
const triangulos = (partes) => PIEZAS.reduce((s, p) => s + partes[`${p}Ind`].length / 3, 0)
const caja = (pos, paso, ancho) => {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < pos.length; i += ancho) for (let e = 0; e < 3; e++) {
    min[e] = Math.min(min[e], pos[i + e] * paso)
    max[e] = Math.max(max[e], pos[i + e] * paso)
  }
  return { min, max }
}

describe('las mallas del monumento a Bolívar', () => {
  test('cada nivel cabe en su tope de triángulos', () => {
    expect(triangulos(leer('cerca'))).toBeLessThan(90000)
    expect(triangulos(leer('media'))).toBeLessThan(16000)
    expect(INDICES.length / 3).toBeLessThan(1500)
  })

  test.each(['cerca', 'media'])('la estatua de %s mide unos cuatro metros sobre un pedestal de unos cuatro', (nivel) => {
    const estatua = caja(leer(nivel).EstatuaPos, PASO_POS, 4)
    expect(estatua.min[1]).toBeGreaterThan(3.85)
    expect(estatua.min[1]).toBeLessThan(4)
    expect(estatua.max[1] - estatua.min[1]).toBeGreaterThan(3.8)
    expect(estatua.max[1] - estatua.min[1]).toBeLessThan(4.1)
  })

  test('las tres versiones de la estatua ocupan el mismo lugar: al cambiar de una a otra no salta', () => {
    const cerca = caja(leer('cerca').EstatuaPos, PASO_POS, 4)
    // la silueta pierde alguna punta fina: donde se cambia por la media (340 m), 25 cm son un píxel
    for (const [otra, tolera] of [[caja(leer('media').EstatuaPos, PASO_POS, 4), 0.12], [caja(POSICIONES, 0.01, 3), 0.25]]) {
      for (const lado of ['min', 'max']) for (let e = 0; e < 3; e++) expect(Math.abs(otra[lado][e] - cerca[lado][e])).toBeLessThan(tolera)
    }
  })

  test('el caballo mira al sur: las manos quedan más al sur que la cola', () => {
    const { EstatuaPos: p } = leer('media')
    let abajo = 0, cuantos = 0
    for (let i = 0; i < p.length; i += 4) if (p[i + 1] * PASO_POS < 4.6) { abajo += p[i + 2] * PASO_POS; cuantos++ }
    expect(abajo / cuantos).toBeLessThan(0) // las patas de atrás y la cola, al norte
    expect(caja(p, PASO_POS, 4).max[2]).toBeGreaterThan(1.2) // las manos, al sur
  })

  test('los índices apuntan a vértices que existen', () => {
    for (const nivel of ['cerca', 'media']) {
      const partes = leer(nivel)
      for (const pieza of PIEZAS) expect(partes[`${pieza}Ind`].reduce((m, i) => Math.max(m, i), 0)).toBeLessThan(partes[`${pieza}Pos`].length / 4)
    }
    expect(INDICES.reduce((m, i) => Math.max(m, i), 0)).toBeLessThan(POSICIONES.length / 3)
  })

  test('geometriaDe arma los atributos, con textura solo donde la hay', () => {
    const cerca = leer('cerca')
    const estatua = geometriaDe(cerca, 'Estatua'), pedestal = geometriaDe(cerca, 'Pedestal')
    expect(estatua.getAttribute('aUv').normalized).toBe(true)
    expect(pedestal.getAttribute('aUv')).toBeUndefined()
    expect(estatua.index.count).toBe(cerca.EstatuaInd.length)
    expect(estatua.boundingSphere.radius).toBeGreaterThan(2)
  })
})
