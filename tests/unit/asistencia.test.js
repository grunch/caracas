import { describe, expect, test } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos } from '../../src/hitos.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import {
  casaBeneficencia, asiloHuerfanos, asiloMendigosCotiza, hospitalPsiquiatrico,
  PIEZAS_COTIZA_PX, PIEZAS_PSIQUIATRICO_PX, ALTO_COTIZA_M,
} from '../../src/hitos/datos/asistencia.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { vivaEn } from '../../src/marcas.js'

const plano = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(plano)
const M2_POR_PX = 0.25

const area = (p) => Math.abs(p.reduce((s, [x, y], i) => {
  const [x1, y1] = p[(i + 1) % p.length]
  return s + x * y1 - x1 * y
}, 0) / 2)
const enAlguno = (punto, poligonos) => poligonos.some((p) => puntoEnPoligono(punto, p))
/** Distancia (px) del punto a la recta que pasa por a y b. */
const aLaRecta = ([x, y], [ax, ay], [bx, by]) => Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / Math.hypot(bx - ax, by - ay)

/** Distancia (px) del punto al borde del polígono. */
const alBorde = ([x, y], p) => Math.min(...p.map(([ax, ay], i) => {
  const [bx, by] = p[(i + 1) % p.length]
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}))
/** ¿Cae el punto dentro de alguno de los polígonos, o a menos de `tol` px de su borde? */
const cubre = (punto, poligonos, tol = 1) => poligonos.some((p) => puntoEnPoligono(punto, p) || alBorde(punto, p) <= tol)

/** Los vértices de lo que el hito dibuja, en px del mosaico, con la vida de cada uno. */
function verticesDe(hito) {
  const datos = construirHitos([hito], coords)
  const rango = datos.rangos.find((r) => r.id === hito.id)
  const salida = []
  for (let i = rango.desde; i < rango.hasta; i++) {
    const { px, py } = coords.aPixel(datos.posiciones[3 * i], datos.posiciones[3 * i + 2])
    salida.push({ px, py, nace: datos.vidas[2 * i], muere: datos.vidas[2 * i + 1] })
  }
  return salida
}

describe('las casas de asistencia: un hito cada una, con su vida (#348, #349, #353, #355)', () => {
  test('están una vez en HITOS y pasan la validación', () => {
    for (const id of ['casa-beneficencia', 'asilo-huerfanos', 'asilo-mendigos-cotiza', 'hospital-psiquiatrico']) {
      expect(HITOS.filter((h) => h.id === id)).toHaveLength(1)
    }
    expect(validarHitos([casaBeneficencia, asiloHuerfanos, asiloMendigosCotiza, hospitalPsiquiatrico], plano)).toEqual([])
  })

  test('Beneficencia de 1889 a 1936; Huérfanos desde 1911; Cotiza y el Psiquiátrico solo en 1946', () => {
    expect([casaBeneficencia.nace, casaBeneficencia.muere]).toEqual([3, 6])
    expect([asiloHuerfanos.nace, asiloHuerfanos.muere]).toEqual([4, 0])
    expect([asiloMendigosCotiza.nace, asiloMendigosCotiza.muere]).toEqual([6, 0])
    expect([hospitalPsiquiatrico.nace, hospitalPsiquiatrico.muere]).toEqual([6, 0])
  })
})

describe('Casa Nacional de Beneficencia (#348)', () => {
  const [recinto] = casaBeneficencia.suprime

  test('es el cuadro n.º 19 de Mestre: 53 × 52 m en la esquina noreste de Salas', () => {
    expect(area(recinto) * M2_POR_PX).toBeCloseTo(53 * 52, 0)
    // las cuatro esquinas leídas del cuadro de Mestre caen a menos de 3 m de las del recinto
    const mestre = [[8821.4, 5765.7], [8927.1, 5785.1], [8910.9, 5886.3], [8807.1, 5871.4]]
    for (const esquina of mestre) {
      const cerca = Math.min(...recinto.map(([x, y]) => Math.hypot(x - esquina[0], y - esquina[1])))
      expect(cerca * plano.metro).toBeLessThan(3)
    }
    // la g «Beneficencia» de Razetti (px 8863, 5846) queda adentro
    expect(puntoEnPoligono([8863, 5846], recinto)).toBe(true)
  })

  test('el frente va sobre el borde norte de la calle Oeste 5 del plano de 1936, sin pisar la calle Salas', () => {
    // el borde norte de la calle, leído en el plano de 1936: de (8790, 5866) a (8980, 5901)
    const sur = [...recinto].sort((p, q) => q[1] - p[1]).slice(0, 2)
    for (const v of sur) expect(aLaRecta(v, [8790, 5866], [8980, 5901]) * plano.metro).toBeLessThan(1.5)
    // el borde este de la calle Salas pasa por x 8803 a la altura y 5800: todo el recinto queda al este
    const oeste = [...recinto].sort((p, q) => p[0] - q[0]).slice(0, 2)
    for (const [x, y] of oeste) expect(x).toBeGreaterThan(8803 - (y - 5800) * 0.157)
  })

  test('las crujías miden lo que el modo a pie hace chocar alrededor del patio (CRUJIA_HITO_M de src/a-pie.js, 8 m)', () => {
    // a pie, un hito con `patio` choca en una franja de 8 m junto a cada lado: crujías más anchas dejarían entrar al
    // caminante en el macizo desde el patio (revisión de Codex en #509)
    expect(casaBeneficencia.patio).toBe(true)
    for (const ala of casaBeneficencia.partes) expect(ala.ancho).toBe(8)
  })

  test('cuatro crujías alrededor de un patio, con cada vértice dentro del recinto', () => {
    expect(casaBeneficencia.partes).toHaveLength(4)
    // el alero de los tejados sale hasta 1 m del muro
    const fuera = verticesDe(casaBeneficencia).filter(({ px, py }) => !cubre([px, py], [recinto], 2))
    expect(fuera).toEqual([])
  })
})

describe('Asilo de Huérfanos (#349)', () => {
  const [recinto] = asiloHuerfanos.suprime

  test('es el núcleo de 28 × 28 m entre Portillo y Dos Pilitas, sobre la mancha m de Razetti', () => {
    expect(area(recinto) * M2_POR_PX).toBeCloseTo(28 * 28, 0)
    // las esquinas Portillo (8173) y Dos Pilitas (8664) del diccionario de 1936 lo encierran
    for (const [x] of recinto) expect(x > 8173 && x < 8664).toBe(true)
    // el medio de la mancha roja de Razetti (x 8430–8492, y 4590–4677) queda adentro
    expect(puntoEnPoligono([8461, 4633], recinto)).toBe(true)
  })

  test('el frente va sobre el borde norte de la calle del plano de 1936 (de 8360 · 4666 a 8580 · 4702)', () => {
    const sur = [...recinto].sort((p, q) => q[1] - p[1]).slice(0, 2)
    for (const v of sur) expect(aLaRecta(v, [8360, 4666], [8580, 4702]) * plano.metro).toBeLessThan(1)
  })

  test('a pie choca entera: su patio de 7 m de fondo es menor que el mínimo que el modo a pie deja caminar', () => {
    // con `patio`, src/a-pie.js abriría un patio de 12 × 12 m (8 m de crujía por lado), más grande que el modelado
    expect(asiloHuerfanos.patio).toBeFalsy()
  })

  test('el patio de 11 × 7 m queda abierto entre las cuatro crujías', () => {
    const [frente, fondo, lado] = asiloHuerfanos.partes
    expect(frente.largo - 2 * lado.ancho).toBeCloseTo(11, 6)
    expect(lado.largo).toBeCloseTo(7, 6)
    expect(frente.ancho + fondo.ancho + lado.largo).toBeCloseTo(28, 6)
  })

  test('en 1889 hay solo la marca del n.º 22 bis de Mestre, fuera del recinto de 1911', () => {
    const marca = MARCAS.find((m) => m.id === 'asilo-huerfanos-1889')
    expect([marca.nace, marca.muere, marca.hito]).toEqual([3, 4, undefined])
    expect(puntoEnPoligono([marca.x, marca.y], recinto)).toBe(false)
  })
})

describe('Asilo de Mendigos de Cotiza, en 1946 Escuela Nacional de Enfermeras (#355)', () => {
  test('la envolvente del contorno de 1946: piezas convexas, unos 4.700 m², a 9 m', () => {
    const total = PIEZAS_COTIZA_PX.reduce((s, p) => s + area(p), 0) * M2_POR_PX
    expect(total).toBeGreaterThan(4500)
    expect(total).toBeLessThan(4900)
    expect(ALTO_COTIZA_M).toBe(9)
    expect(enAlguno([asiloMendigosCotiza.x, asiloMendigosCotiza.y], PIEZAS_COTIZA_PX)).toBe(true)
    // el «ASILO DE MENDIGOS» rayado del plano de 1936 (px 10480–10600, 3830–3920) cae sobre la envolvente
    expect(enAlguno([10500, 3890], PIEZAS_COTIZA_PX)).toBe(true)
    // y no el «VIEJO ASILO DE MENDIGOS» del mismo plano (px 10830, 4640)
    expect(enAlguno([10830, 4640], PIEZAS_COTIZA_PX)).toBe(false)
  })

  test('sus prismas se arman sin error y todos sus vértices caen en el recinto', () => {
    const fuera = verticesDe(asiloMendigosCotiza).filter(({ px, py }) => !cubre([px, py], PIEZAS_COTIZA_PX))
    expect(fuera).toEqual([])
  })
})

describe('Manicomio de Catia, en 1946 Hospital Psiquiátrico (#353)', () => {
  test('la envolvente de los dos contornos de 1946, con la marca sobre ella', () => {
    const total = PIEZAS_PSIQUIATRICO_PX.reduce((s, p) => s + area(p), 0) * M2_POR_PX
    expect(total).toBeGreaterThan(16000)
    expect(total).toBeLessThan(18000)
    const marca = MARCAS.find((m) => m.id === 'hospital-psiquiatrico')
    expect(enAlguno([marca.x, marca.y], PIEZAS_PSIQUIATRICO_PX)).toBe(true)
  })
})

describe('marcas y fichas', () => {
  const nombreEn = (id, epoca) => {
    const m = MARCAS.find((f) => f.id === id)
    if (!vivaEn({ ...m, muere: m.muere ?? 0 }, epoca)) return null
    const lista = m.nombres ?? [[m.nace, m.nombre]]
    return lista.filter(([desde]) => desde <= epoca).at(-1)[1]
  }

  test('cada marca, con su nombre en cada época y nada fuera de su vida', () => {
    expect([1, 2, 3, 4, 5, 6].map((e) => nombreEn('casa-beneficencia', e)))
      .toEqual([null, null, 'Casa Nacional de Beneficencia', 'Casa Nacional de Beneficencia', 'Casa Nacional de Beneficencia', null])
    expect([2, 3, 4, 6].map((e) => nombreEn('asilo-huerfanos-1889', e))).toEqual([null, 'Asilo de Huérfanos', null, null])
    expect([3, 4, 5, 6].map((e) => nombreEn('asilo-huerfanos', e))).toEqual([null, 'Asilo de Huérfanos', 'Asilo de Huérfanos', 'Asilo de Huérfanos'])
    expect([4, 5, 6].map((e) => nombreEn('asilo-mendigos-cotiza', e))).toEqual([null, 'Asilo de Mendigos', 'Escuela Nacional de Enfermeras'])
    expect([3, 4, 5, 6].map((e) => nombreEn('hospital-psiquiatrico', e))).toEqual([null, 'Manicomio', 'Manicomio', 'Hospital Psiquiátrico'])
  })

  test('cada marca tiene su ficha, con un texto por época', () => {
    expect(FICHAS['casa-beneficencia'].textos.map(([d]) => d)).toEqual([3, 4, 5])
    expect(FICHAS['asilo-huerfanos-1889'].textos.map(([d]) => d)).toEqual([3])
    expect(FICHAS['asilo-huerfanos'].textos.map(([d]) => d)).toEqual([4, 5])
    expect(FICHAS['asilo-mendigos-cotiza'].textos.map(([d]) => d)).toEqual([5, 6])
    expect(FICHAS['hospital-psiquiatrico'].textos.map(([d]) => d)).toEqual([4, 5, 6])
  })
})
