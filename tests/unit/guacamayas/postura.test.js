// El esqueleto (src/guacamayas/postura.js): de una pose a la matriz de cada hueso en el mundo.
import { describe, test, expect } from 'vitest'
import { HUESOS, PIVOTES, PADRES, RUMBOS } from '../../../src/guacamayas/esqueleto-datos.js'
import { escribirVuelo, escribirPosada, marcoDe, FLOTANTES_POR_FILA } from '../../../src/guacamayas/postura.js'
import { poseDeVuelo } from '../../../src/guacamayas/aleteo.js'

const H = Object.fromEntries(HUESOS.map((n, i) => [n, i]))
const QUIETA = { hombro: 0, torsion: 0, muneca: 0, torsionMano: 0, plegado: 0, carga: 0, abanico: 0, cola: 0, patas: 0, cabeza: 0, giro: 0 }
const enOrigen = marcoDe({ p: [0, 0, 0] })

/** Las matrices de una fila: { hueso → (punto del ave) → punto del mundo }. */
function huesos(pose, marco = enOrigen, escribir = escribirVuelo) {
  const f = new Float32Array(FLOTANTES_POR_FILA)
  escribir(f, 0, marco, pose)
  return (nombre, [x, y, z]) => [0, 1, 2].map((e) => {
    const k = H[nombre] * 12 + e * 4
    return f[k] * x + f[k + 1] * y + f[k + 2] * z + f[k + 3]
  })
}
const punta = (en) => en('p8_i', [0.52, 0.014, -0.03])

describe('el esqueleto', () => {
  test('cada hueso cuelga de uno anterior y tiene su pivote', () => {
    expect(PADRES).toHaveLength(HUESOS.length)
    expect(PIVOTES).toHaveLength(HUESOS.length)
    PADRES.forEach((p, i) => expect(p).toBeLessThan(i))
  })

  test('en reposo no mueve nada: cada punto queda donde está', () => {
    const en = huesos(QUIETA)
    for (const n of HUESOS) {
      const p = en(n, [0.1, 0.02, -0.3])
      expect(p[0]).toBeCloseTo(0.1, 6); expect(p[1]).toBeCloseTo(0.02, 6); expect(p[2]).toBeCloseTo(-0.3, 6)
    }
  })

  test('las dos alas son una el espejo de la otra', () => {
    const en = huesos(poseDeVuelo(0.37))
    for (const n of ['humero', 'antebrazo', 'mano', 'p1', 'p9', 's4', 't2']) {
      const [i, d] = [en(`${n}_i`, [0.2, 0.01, -0.05]), en(`${n}_d`, [-0.2, 0.01, -0.05])]
      expect(d[0]).toBeCloseTo(-i[0], 6); expect(d[1]).toBeCloseTo(i[1], 6); expect(d[2]).toBeCloseTo(i[2], 6)
    }
  })

  test('levantar el hombro sube la punta del ala; plegarla la acerca al cuerpo', () => {
    const abierta = punta(huesos(QUIETA))
    expect(punta(huesos({ ...QUIETA, hombro: 0.6 }))[1]).toBeGreaterThan(abierta[1] + 0.2)
    const plegada = punta(huesos({ ...QUIETA, plegado: 1 }))
    expect(plegada[0]).toBeLessThan(0.2)
    expect(plegada[2]).toBeLessThan(-0.2)
  })

  test('el ala no se despega del hombro: el pivote del húmero queda en su sitio con cualquier pose', () => {
    for (const f of [0, 0.2, 0.5, 0.8]) {
      const p = huesos(poseDeVuelo(f))('humero_i', PIVOTES[H.humero_i])
      PIVOTES[H.humero_i].forEach((v, e) => expect(p[e]).toBeCloseTo(v, 6))
    }
  })

  test('el borde del ala no tiene escalón en la muñeca: la primera primaria sigue a la secundaria de al lado', () => {
    const haciaDonde = (en, n) => {
      const g = (RUMBOS[H[n]] * Math.PI) / 180, [x, y, z] = PIVOTES[H[n]], raiz = en(n, [x, y, z])
      return en(n, [x + Math.cos(g), y, z - Math.sin(g)]).map((v, e) => v - raiz[e])
    }
    for (let k = 0; k < 16; k++) {
      const en = huesos(poseDeVuelo(k / 16)), s1 = haciaDonde(en, 's1_i'), p1 = haciaDonde(en, 'p1_i')
      const grados = (Math.acos(s1.reduce((s, v, e) => s + v * p1[e], 0)) * 180) / Math.PI
      expect(grados, `fase ${k / 16}`).toBeLessThan(7) // con la torsión entera en la muñeca eran 14
    }
  })

  test('ningún hueso se estira: las matrices son giros por la escala', () => {
    const f = new Float32Array(FLOTANTES_POR_FILA)
    escribirVuelo(f, 0, marcoDe({ p: [3, 4, 5], rumbo: 1, cabeceo: 0.3, alabeo: 0.4, escala: 1.5 }), poseDeVuelo(0.6, { freno: 0.7 }))
    HUESOS.forEach((_, b) => {
      for (let e = 0; e < 3; e++) expect(Math.hypot(...f.slice(b * 12 + e * 4, b * 12 + e * 4 + 3))).toBeCloseTo(1.5, 4)
    })
  })

  test('abrir la cola separa las timoneras de afuera, a los dos lados', () => {
    const lejos = [0.03, 0, -0.4]
    const [cerrada, abierta] = [huesos(QUIETA), huesos({ ...QUIETA, abanico: 1 })]
    expect(abierta('timonera_i6', lejos)[0]).toBeGreaterThan(cerrada('timonera_i6', lejos)[0] + 0.08)
    expect(abierta('timonera_d6', [-0.03, 0, -0.4])[0]).toBeLessThan(-0.11)
  })
})

describe('el marco del ave en el mundo', () => {
  const lleva = (marco, [x, y, z]) => [0, 1, 2].map((e) => marco[e * 4] * x + marco[e * 4 + 1] * y + marco[e * 4 + 2] * z + marco[e * 4 + 3])

  test('el pico mira al rumbo y la izquierda queda a la izquierda', () => {
    const m = marcoDe({ p: [10, 20, 30], rumbo: Math.PI / 2 })
    const pico = lleva(m, [0, 0, 1]), izquierda = lleva(m, [1, 0, 0])
    expect(pico[0]).toBeCloseTo(11, 9); expect(pico[1]).toBeCloseTo(20, 9); expect(pico[2]).toBeCloseTo(30, 9)
    expect(izquierda[2]).toBeCloseTo(29, 9) // mirando a +x con y arriba, la izquierda es −z
  })

  test('cabecear levanta el pico; alabear levanta el ala izquierda', () => {
    expect(lleva(marcoDe({ p: [0, 0, 0], cabeceo: 0.5 }), [0, 0, 1])[1]).toBeGreaterThan(0.4)
    expect(lleva(marcoDe({ p: [0, 0, 0], alabeo: 0.5 }), [1, 0, 0])[1]).toBeGreaterThan(0.4)
  })
})

describe('posada', () => {
  test('las patas no se mueven aunque el cuerpo se incline', () => {
    const en = huesos({ inclina: 0.45, picado: 0.2, giro: 0.8, ladeo: 0, cola: 0 }, enOrigen, escribirPosada)
    expect(en('pata_i', [0.023, 0, 0])).toEqual([expect.closeTo(0.023, 6), 0, 0])
    // inclinada hacia adelante, la punta de la cola sube
    expect(en('cola', [0, -0.4, -0.45])[1]).toBeGreaterThan(-0.3)
  })
})
