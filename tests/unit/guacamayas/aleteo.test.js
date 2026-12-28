// El aleteo (src/guacamayas/aleteo.js): qué hace cada articulación a lo largo del ciclo.
import { describe, test, expect } from 'vitest'
import { poseDeVuelo, gestoPosada, FRECUENCIA_HZ } from '../../../src/guacamayas/aleteo.js'

const ciclo = Array.from({ length: 48 }, (_, k) => k / 48)

describe('el ciclo del ala', () => {
  test('es periódico: la fase 1 es la fase 0', () => {
    const [a, b] = [poseDeVuelo(0), poseDeVuelo(1)]
    for (const k of Object.keys(a)) expect(b[k]).toBeCloseTo(a[k], 9)
  })

  test('sube y baja: el hombro va de más de 25° arriba a más de 15° abajo', () => {
    const h = ciclo.map((f) => poseDeVuelo(f).hombro * 180 / Math.PI)
    expect(Math.max(...h)).toBeGreaterThan(25)
    expect(Math.min(...h)).toBeLessThan(-15)
  })

  test('baja abierta y cargada; sube recogida y sin carga', () => {
    const bajando = poseDeVuelo(0.25), subiendo = poseDeVuelo(0.75)
    expect(bajando.carga).toBeGreaterThan(0.05)
    expect(subiendo.carga).toBeLessThan(0.01)
    expect(subiendo.plegado).toBeGreaterThan(bajando.plegado + 0.2)
  })

  test('al planear no aletea: la pose no depende de la fase', () => {
    const [a, b] = [poseDeVuelo(0.1, { planeo: 1 }), poseDeVuelo(0.6, { planeo: 1 })]
    expect(a.hombro).toBeCloseTo(b.hombro, 9)
    expect(a.plegado).toBeCloseTo(b.plegado, 9)
  })

  test('para frenar abre la cola, baja las patas y bate más hondo', () => {
    const crucero = poseDeVuelo(0, {}), freno = poseDeVuelo(0, { freno: 1 })
    expect(freno.abanico).toBeGreaterThan(crucero.abanico + 0.5)
    expect(freno.patas).toBeGreaterThan(crucero.patas + 0.5)
    expect(freno.hombro).toBeGreaterThan(crucero.hombro)
  })

  test('plegada del todo, el ala no aletea', () => {
    expect(poseDeVuelo(0.3, { plegado: 1 }).plegado).toBe(1)
    expect(poseDeVuelo(0.3, { plegado: 1 }).hombro).toBeCloseTo(poseDeVuelo(0.8, { plegado: 1 }).hombro, 9)
  })

  test('la frecuencia de una guacamaya grande: entre 3 y 6 aletazos por segundo', () => {
    expect(FRECUENCIA_HZ).toBeGreaterThan(3)
    expect(FRECUENCIA_HZ).toBeLessThan(6)
  })
})

describe('posada', () => {
  test('mira de un lado a otro a golpes: quieta casi todo el tiempo', () => {
    const giros = Array.from({ length: 600 }, (_, k) => gestoPosada(k / 30, 7).giro)
    const cambios = giros.slice(1).filter((g, k) => Math.abs(g - giros[k]) > 1e-4).length
    expect(cambios).toBeGreaterThan(5)
    expect(cambios).toBeLessThan(260)
    expect(Math.max(...giros) - Math.min(...giros)).toBeGreaterThan(0.4)
  })

  test('nunca gira la cabeza más de lo que puede y es la misma para la misma semilla y el mismo instante', () => {
    for (let k = 0; k < 400; k++) {
      const g = gestoPosada(k * 0.37, k)
      expect(Math.abs(g.giro)).toBeLessThan(1.5)
      expect(Math.abs(g.picado)).toBeLessThan(1.1)
      expect(gestoPosada(k * 0.37, k)).toEqual(g)
    }
  })

  test('dos guacamayas no se mueven al compás', () => {
    const a = Array.from({ length: 60 }, (_, k) => gestoPosada(k / 4, 1).giro), b = a.map((_, k) => gestoPosada(k / 4, 2).giro)
    expect(a).not.toEqual(b)
  })
})
