import { expect, it } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { frentesTorre, trazarTorre } from '../../src/graficos/torre-trazado.js'
import { RETIRO_CALLE_1772_M } from '../../tools/manzanas-1772-lib.mjs'

const traza = trazarTorre(crearCoords({ ancho: 18600, alto: 14800, metro: .5, plaza: [8968.2, 6839] }))

it('delimita La Torre en metros y apunta de cada frente a su calle', () => {
  expect(traza.id).toBe('U1772-0095')
  expect(traza.lados.map(l => l.nombre)).toEqual(['oeste', 'norte', 'este', 'sur'])
  for (const [i, { a, b, eje, normal, largo }] of traza.lados.entries()) {
    const p = traza.poligono[i]
    expect(Math.hypot(p[0] - traza.centro[0], p[1] - traza.centro[1])).toBeLessThanOrEqual(traza.radio)
    expect(Math.hypot(...normal)).toBeCloseTo(1)
    expect((p[0] - a[0]) * normal[0] + (p[1] - a[1]) * normal[1]).toBeCloseTo(RETIRO_CALLE_1772_M)
    expect(a[0] + largo * eje[0]).toBeCloseTo(b[0])
    expect(a[1] + largo * eje[1]).toBeCloseTo(b[1])
  }
  expect(traza.reservas.map(r => [r.id, r.vida])).toEqual([['casa-escofet', [4, 5]], ['hotel-madrid', [5, 0]]])
})

function muro(inicio, vida, retiro = 0) {
  const { a, eje, normal } = traza.lados[0]
  const punto = x => [0, 1].map(i => a[i] + eje[i] * x - normal[i] * retiro)
  const [x, z] = punto(inicio), [u, v] = punto(inicio + 6)
  const repetir = v => [...v, ...v, ...v]
  return {
    indices: new Uint16Array([0, 1, 2]),
    atributos: {
      position: [x, 0, z, u, 0, v, u, 4, v],
      aAncla: repetir(normal.map(n => Math.round(-150 * n))),
      normal: repetir([normal[0], 0, normal[1]]),
      aVida: repetir(vida), aPared: [0, 6, 4, 6, 6, 4, 6, 6, 4],
      aInfo: repetir([10, 123, 256, 1]), aTecho: new Uint8Array(12),
    },
  }
}

it('separa épocas, respeta el solar del hotel y omite muros interiores', () => {
  expect(frentesTorre(muro(30, [1, 0]), traza).map(f => [f.lado, f.vida]))
    .toEqual([['oeste', [1, 2]], ['oeste', [5, 6]]])
  expect(frentesTorre(muro(4, [1, 0]), traza).map(f => f.vida)).toEqual([[1, 2]])
  expect(frentesTorre(muro(30, [2, 5]), traza)).toEqual([])
  expect(frentesTorre(muro(30, [1, 0], 8), traza)).toEqual([])
})

it('distingue las etapas sin patio y proyecta el patio con sus dos ejes', async () => {
  const { patios } = await import('../../tools/torre-trazado-lib.mjs')
  const marco = {
    origen: [5, 20], eu: [0, 1], ev: [-1, 0],
    alas: [{ tipo: 1 }, { tipo: 0, u0: 1, u1: 7, v0: 2, v1: 10 }],
  }
  const casa = { marco, semilla: 56322, etapas: [{ nace: 1, estilo: 0 }, { nace: 5, estilo: 99 }] }
  const en = e => etapa => etapa.nace === e
  expect(patios({ ...casa, marco: null }, en(1))).toEqual([])
  expect(patios(casa, en(3))).toEqual([])
  expect(patios(casa, en(5))).toEqual([])
  expect(patios(casa, en(1))).toEqual([{ semilla: 56322, centro: [-1, 24], radio: 3 }])
})
