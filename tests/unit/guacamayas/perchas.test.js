// Las perchas (src/guacamayas/perchas.js): qué cumbreras, qué frentes y qué copas tienen guacamayas, cuántas y dónde se para cada una.
import { describe, test, expect } from 'vitest'
import { perchaDeCasa, perchasDeArboles, crearPerchero, posadasEn, puntoDePosada, rumboDePosada, viveEn } from '../../../src/guacamayas/perchas.js'
import { empacarHistoria } from '../../../src/historia-casa.js'

/** La época `e` de un lugar; con decimales, a mitad de la ola que va a la siguiente. */
const en = (e) => ({ de: Math.floor(e), a: Math.ceil(e), frente: e - Math.floor(e) })

const cumbrera = (extra = {}) => ({
  a: [0, 6, 0], b: [10, 6, 0], ancla: [5, 4], nace: 1, muere: 0, semilla: 321, pisos: 1, historia: [...empacarHistoria(Array(6).fill(16)), 0], frente: null, ...extra,
})

describe('una percha en una cumbrera', () => {
  test('mira de través: el cuerpo cruza la cumbrera y la cola cae por el otro faldón', () => {
    const p = perchaDeCasa(cumbrera())
    expect(Math.abs(Math.sin(p.rumbo))).toBeLessThan(0.35) // la cumbrera corre por x; miran a ±z
    expect(p.inclina).toBeGreaterThan(0.3) // tendida, para que la cola no entre en el tejado
  })

  test('las aves se paran sobre la cumbrera, una al lado de la otra, sin pisarse', () => {
    for (let semilla = 1; semilla < 60; semilla++) {
      const p = perchaDeCasa(cumbrera({ semilla }))
      const aves = posadasEn(p)
      expect(aves.length).toBeGreaterThanOrEqual(1)
      const xs = aves.map((a) => puntoDePosada(p, a, { epoca: en(1), suelo: () => 0 })).map(([x, y, z]) => {
        expect(y).toBeCloseTo(6, 1); expect(z).toBeCloseTo(0, 6)
        expect(x).toBeGreaterThan(0.3); expect(x).toBeLessThan(9.7)
        return x
      }).sort((a, b) => a - b)
      for (let k = 1; k < xs.length; k++) expect(xs[k] - xs[k - 1]).toBeGreaterThan(0.16)
    }
  })

  test('la altura es la que dibuja el shader: la base de la casa en la cuesta y los pisos de la época', () => {
    const suelo = (x) => (x > 7 ? 4 : 1) // un extremo de la cumbrera, sobre terreno 3 m más alto que el ancla
    const p = perchaDeCasa(cumbrera({ historia: [...empacarHistoria([16, 16, 32, 32, 32, 32]), 0] }))
    const ave = { ...posadasEn(p)[0], t: 0.5 }
    // de un extremo, la base es la del ancla (1); del otro, el terreno menos lo que la casa puede quedar enterrada (4 − 1,3)
    expect(puntoDePosada(p, ave, { epoca: en(1), suelo })[1]).toBeCloseTo((1 + 2.7) / 2 + 6, 5)
    expect(puntoDePosada(p, ave, { epoca: en(2), suelo })[1]).toBeCloseTo((1 + 2.7) / 2 + 12, 5)
  })

  test('mientras pasa la ola sube con el tejado: de los pisos de una época a los de la otra, sin tocar los de en medio', () => {
    const p = perchaDeCasa(cumbrera({ historia: [...empacarHistoria([16, 16, 48, 48, 32, 32]), 0] })) // 1, 1, 3, 3, 2 y 2 pisos
    const alto = (epoca) => puntoDePosada(p, { t: 0.5 }, { epoca, suelo: () => 0 })[1]
    expect([0, 0.25, 0.5, 1].map((frente) => alto({ de: 1, a: 4, frente }))).toEqual([6, 7.5, 9, 12].map((v) => expect.closeTo(v, 5)))
    expect(alto({ de: 4, a: 1, frente: 0.25 })).toBeCloseTo(10.5, 5)
  })

  test('siempre las mismas aves en la misma percha; casi todas, azul y amarillo', () => {
    const p = perchaDeCasa(cumbrera())
    expect(posadasEn(p)).toEqual(posadasEn(p))
    const todas = Array.from({ length: 900 }, (_, semilla) => posadasEn(perchaDeCasa(cumbrera({ semilla })))).flat()
    const azules = todas.filter((a) => a.especie === 0).length / todas.length
    expect(azules).toBeGreaterThan(0.68); expect(azules).toBeLessThan(0.9)
    expect(new Set(todas.map((a) => a.especie)).size).toBe(4)
  })
})

describe('una percha en el frente de una casa', () => {
  // la pared corre por x; la calle queda hacia −z
  const frente = (extra = {}) => perchaDeCasa(cumbrera({ a: [0, 4.6, 0], b: [10, 4.6, 0], frente: { n: [0, -1], vuelo: 0.6, caida: 0.3, pretil: 0.75 }, ...extra }))
  const DE_ALERO = 16, DE_PRETIL = 17 // un piso, colonial y republicana
  const historia = [...empacarHistoria([DE_ALERO, DE_ALERO, DE_ALERO, DE_PRETIL, DE_PRETIL, DE_PRETIL]), 0]

  test('con alero, en su borde, de espaldas a la calle: la cola cuelga por fuera', () => {
    const p = frente({ historia })
    for (const ave of posadasEn(p)) {
      const [x, y, z] = puntoDePosada(p, ave, { epoca: en(1), suelo: () => 0 })
      expect(x).toBeGreaterThan(0.3); expect(x).toBeLessThan(9.7)
      expect(z).toBeLessThan(-0.45); expect(z).toBeGreaterThan(-0.6)
      expect(y).toBeGreaterThan(4.3); expect(y).toBeLessThan(4.4)
      expect(Math.cos(rumboDePosada(p, ave, en(1)))).toBeGreaterThan(0.9) // hacia la casa, +z
    }
  })

  test('cuando la fachada lleva pretil, encima de él, y algunas miran a la calle', () => {
    const mira = { calle: 0, casa: 0 }
    for (let semilla = 0; semilla < 80; semilla++) {
      const p = frente({ historia, semilla })
      for (const ave of posadasEn(p)) {
        const [, y, z] = puntoDePosada(p, ave, { epoca: en(4), suelo: () => 0 })
        expect(z).toBeCloseTo(0, 5); expect(y).toBeCloseTo(5.35, 5)
        mira[Math.cos(rumboDePosada(p, ave, en(4))) < 0 ? 'calle' : 'casa']++
      }
    }
    expect(mira.calle).toBeGreaterThan(20); expect(mira.casa).toBeGreaterThan(20)
  })

  test('cuando el pretil sube con la ola, pasan del filo del alero a lo alto del pretil sin saltar', () => {
    const p = frente({ historia }), donde = (f) => puntoDePosada(p, { t: 0.5 }, { epoca: { de: 1, a: 4, frente: f }, suelo: () => 0 })
    const [, alero, filo] = donde(0), [, encima, muro] = donde(1)
    expect(encima - alero).toBeGreaterThan(0.9)
    expect(donde(0.5)).toEqual([5, (alero + encima) / 2, (filo + muro) / 2].map((v) => expect.closeTo(v, 5)))
  })

  test('sin alero ni pretil, en lo alto de la pared', () => {
    const p = frente({ frente: { n: [0, -1], vuelo: 0, caida: 0, pretil: 0 } })
    expect(puntoDePosada(p, { t: 0.5 }, { epoca: en(1), suelo: () => 0 })).toEqual([5, 4.6, 0].map((v) => expect.closeTo(v, 5)))
  })
})

test('viveEn: la casa tiene que estar entera en pie en esa época', () => {
  const p = { nace: 2, muere: 5 }
  expect([1, 1.7, 2, 3, 4.4, 4.8, 5].map((e) => viveEn(p, en(e)))).toEqual([false, false, true, true, true, false, false])
  expect(viveEn({ nace: 1, muere: 0 }, en(6))).toBe(true)
})

test('viveEn: la casa que solo existió en épocas de en medio no recibe a nadie mientras la ola salta sobre ellas', () => {
  const deEnMedio = { nace: 2, muere: 4 }, queSigue = { nace: 1, muere: 0 }
  for (const frente of [0, 0.2, 0.3, 0.4, 0.5, 0.8, 1]) { // de 1772 a 1946: en 0,3 rige la 2,5
    expect(viveEn(deEnMedio, { de: 1, a: 6, frente })).toBe(false)
    expect(viveEn(queSigue, { de: 1, a: 6, frente })).toBe(true)
  }
})

describe('las perchas en los árboles', () => {
  const grupo = (n, extra = {}) => {
    const matriz = new Float32Array(n * 16), vida = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) { matriz[i * 16] = 1.2 + (i % 5) * 0.6; matriz[i * 16 + 12] = i * 9; matriz[i * 16 + 14] = 5; vida.set([1, 0, i * 97, 0], i * 4) }
    return { silvestre: false, cerca: { count: n, instanceMatrix: { array: matriz }, geometry: { attributes: { aArbol: { array: vida } } } }, ...extra }
  }

  test('algunas copas, y solo de árboles con porte', () => {
    const perchas = perchasDeArboles([grupo(1000)], { una: 0.05 })
    expect(perchas.length).toBeGreaterThan(10); expect(perchas.length).toBeLessThan(80)
    for (const p of perchas) expect(p.radio).toBeGreaterThanOrEqual(2)
  })

  test('arriba de la copa: lo seguro lo pone la página y lo que sortea el árbol, el shader', () => {
    const [p] = perchasDeArboles([grupo(1000)], { una: 0.05 })
    const [, y] = puntoDePosada(p, { t: 0.5 }, { epoca: en(1), suelo: () => 100 })
    expect(y - 100).toBeGreaterThan(p.radio * 2); expect(y - 100).toBeLessThan(p.radio * 2.7)
    expect(p.altoCopa).toBeGreaterThan(p.radio * 0.5); expect(p.altoCopa).toBeLessThan(p.radio * 0.75)
  })

  test('el monte de antes de la ciudad no cuenta: solo se ve en color', () => {
    expect(perchasDeArboles([grupo(500, { silvestre: true })], { una: 0.5 })).toHaveLength(0)
  })
})

test('el perchero encuentra las cercanas sin recorrerlas todas', () => {
  const perchero = crearPerchero()
  perchero.agregar(Array.from({ length: 2000 }, (_, k) => ({ id: `p${k}`, x: (k % 50) * 40, z: Math.floor(k / 50) * 40 })))
  const cerca = perchero.cerca(400, 400, 100)
  expect(cerca.length).toBeGreaterThan(10)
  for (const p of cerca) expect(Math.hypot(p.x - 400, p.z - 400)).toBeLessThanOrEqual(100)
  expect(cerca).toHaveLength(Array.from({ length: 2000 }, (_, k) => Math.hypot((k % 50) * 40 - 400, Math.floor(k / 50) * 40 - 400)).filter((d) => d <= 100).length)
})
