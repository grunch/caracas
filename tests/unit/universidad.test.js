import { describe, test, expect } from 'vitest'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { universidad, RECINTO, PATIO_NOROESTE, PATIO_SUROESTE } from '../../src/hitos/datos/universidad.js'
import { conventoSanFrancisco, COLUMNA, PATIOS } from '../../src/hitos/datos/convento-san-francisco.js'
import { EJE_DAMERO, METRO } from '../../src/hitos/datos/marco.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { normalizarMarcas, nombreEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const [UX, UY] = EJE_DAMERO

/** Un punto del marco de la Universidad (a metros al este, b metros al sur del medio de su frente), en píxeles. */
const px = (a, b) => [universidad.x + (a * UX - b * UY) / METRO, universidad.y + (a * UY + b * UX) / METRO]
/** Un píxel del plano, en metros del marco de la Universidad. */
const enMarco = ([x, y]) => {
  const [dx, dy] = [x - universidad.x, y - universidad.y]
  return [(dx * UX + dy * UY) * METRO, (-dx * UY + dy * UX) * METRO]
}
/** El área con signo de un polígono (fórmula del agrimensor); en sentido antihorario sale positiva. */
const areaDe = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1] } return s / 2 }
const antihorario = (p) => (areaDe(p) < 0 ? [...p].reverse() : p)
/**
 * El área (m²) del solape de dos polígonos convexos, recortando uno contra el otro (Sutherland–Hodgman).
 * Dos rectángulos pueden solaparse sin que un vértice de uno caiga dentro del otro (una cruz), así que
 * comprobar vértices no alcanza: hay que medir el área.
 */
const solape = (sujeto, recorteCrudo) => {
  const recorte = antihorario(recorteCrudo)
  let salida = antihorario(sujeto)
  for (let i = 0; i < recorte.length && salida.length; i++) {
    const [a, b] = [recorte[i], recorte[(i + 1) % recorte.length]]
    const lado = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    const corte = (p, q) => { const t = lado(p) / (lado(p) - lado(q)); return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])] }
    const entrada = salida
    salida = []
    for (let j = 0; j < entrada.length; j++) {
      const [p, q] = [entrada[j], entrada[(j + 1) % entrada.length]]
      if (lado(q) >= 0) { if (lado(p) < 0) salida.push(corte(p, q)); salida.push(q) } else if (lado(p) >= 0) salida.push(corte(p, q))
    }
  }
  return salida.length < 3 ? 0 : Math.abs(areaDe(salida))
}
/** La distancia de un punto a un segmento, para medir la holgura entre dos plantas que no se tocan. */
const aSegmento = (p, a, b) => {
  const [vx, vy] = [b[0] - a[0], b[1] - a[1]]
  const l2 = vx * vx + vy * vy
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2)) : 0
  return Math.hypot(p[0] - (a[0] + t * vx), p[1] - (a[1] + t * vy))
}
const holgura = (p, q) => {
  let d = Infinity
  for (const [A, B] of [[p, q], [q, p]]) for (const v of A) for (let i = 0; i < B.length; i++) d = Math.min(d, aSegmento(v, B[i], B[(i + 1) % B.length]))
  return d
}
const cajaDe = (poligonos) => {
  const puntos = poligonos.flat().map(enMarco)
  const [as, bs] = [puntos.map(([a]) => a), puntos.map(([, b]) => b)]
  return { a0: Math.min(...as), a1: Math.max(...as), b0: Math.min(...bs), b1: Math.max(...bs) }
}

/** Los vértices de un hito que están en pie en `epoca`, en metros del marco, con su altura. */
function verticesEn(datos, id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const origen = coords.aMundo(universidad.x, universidad.y)
  const vertices = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace > epoca || (muere && muere <= epoca)) continue
    const [dx, dz] = [datos.posiciones[i * 3] - origen.x, datos.posiciones[i * 3 + 2] - origen.z]
    vertices.push({ a: dx * UX + dz * UY, b: -dx * UY + dz * UX, y: datos.posiciones[i * 3 + 1] })
  }
  return vertices
}
const cima = (vertices) => Math.max(...vertices.map((v) => v.y))

describe('la Universidad desde 1889, con su fondo completo y sus patios (#254)', () => {
  const datos = construirHitos(HITOS, coords)
  const h = HITOS.find((x) => x.id === 'universidad')
  const iglesia = HITOS.find((x) => x.id === 'san-francisco')
  const plantasEn = (epoca) => hitosConPlanta()
    .filter((p) => p.id === 'universidad' && p.nace <= epoca && (!p.muere || p.muere > epoca))
    .flatMap((p) => p.planta)
  /** Si el punto (a, b) choca contra alguna planta del hito en la época. */
  const choca = (epoca, a, b) => plantasEn(epoca).some((poligono) => puntoEnPoligono(px(a, b), poligono))
  /** Si un patio se camina en la época: ni el centro ni las esquinas (un metro adentro) chocan, y nada pasa de un metro sobre su interior. */
  const abierto = (epoca, patio) => {
    const puntos = [[(patio.a0 + patio.a1) / 2, (patio.b0 + patio.b1) / 2],
      [patio.a0 + 1, patio.b0 + 1], [patio.a1 - 1, patio.b0 + 1], [patio.a1 - 1, patio.b1 - 1], [patio.a0 + 1, patio.b1 - 1]]
    if (puntos.some(([a, b]) => choca(epoca, a, b))) return false
    const vertices = verticesEn(datos, h.id, epoca)
    return !vertices.some((v) => v.a > patio.a0 + 1.5 && v.a < patio.a1 - 1.5 && v.b > patio.b0 + 1.5 && v.b < patio.b1 - 1.5 && v.y > 1)
  }

  test('sigue en su lugar de la lista, con el mismo marco (la marca no se mueve) y pasa la validación', () => {
    expect(h).toBe(universidad)
    expect([h.x, h.y]).toEqual([8645, 7192])
    expect([h.nace, h.muere]).toEqual([3, 0])
    expect(h.nace).toBe(conventoSanFrancisco.muere)
    expect(HITOS.indexOf(h)).toBeLessThan(HITOS.indexOf(conventoSanFrancisco))
    expect(validarHitos([universidad], PLANO)).toEqual([])
  })

  test('el fondo completo: la planta llega a los 97 m del levantamiento y la reserva, de calle a calle (105 m)', () => {
    const caja = cajaDe(plantasEn(5))
    expect(caja).toEqual({ a0: expect.closeTo(-58, 1), a1: expect.closeTo(50, 1), b0: expect.closeTo(0, 1), b1: expect.closeTo(COLUMNA.b1, 1) })
    expect(RECINTO).toEqual({ a0: -58, a1: 50, b0: 0, b1: 105 })
    const zona = zonasDeSupresion([universidad])
    expect(zona).toHaveLength(1)
    expect(zona[0]).toMatchObject({ desde: 3, hasta: 0, solarCompleto: true })
    expect(cajaDe([zona[0].poligono])).toEqual({ a0: expect.closeTo(RECINTO.a0, 1), a1: expect.closeTo(RECINTO.a1, 1), b0: expect.closeTo(RECINTO.b0, 1), b1: expect.closeTo(RECINTO.b1, 1) })
    expect(h.sinArboles).toEqual(h.suprime)
  })

  test('el frente neogótico corre de La Bolsa a la iglesia (108 m, el Museo como continuación) sin pisarla', () => {
    const frente = h.partes.find((p) => p.tipo === 'frenteNeogotico')
    expect(frente.mira).toEqual([0, -1])
    expect(frente.largo).toBeCloseTo(108, 1)
    expect(frente.a + frente.largo / 2).toBeCloseTo(COLUMNA.a1, 1)
    const [nave] = iglesia.planta
    const muroOeste = Math.min(...nave.map((p) => enMarco(p)[0]))
    expect(muroOeste - cajaDe(plantasEn(3)).a1).toBeGreaterThanOrEqual(0)
  })

  test('no pisa la iglesia en ninguna época: el solape de las plantas es cero, con 0,14 m de holgura', () => {
    // por área, no por vértices: dos rectángulos pueden cruzarse sin que un vértice caiga dentro del otro
    for (const epoca of [3, 4, 5, 6]) {
      let area = 0
      let aire = Infinity
      for (const poligono of plantasEn(epoca)) {
        for (const parte of iglesia.planta) {
          const [A, B] = [poligono.map(enMarco), parte.map(enMarco)]
          area += solape(A, B)
          aire = Math.min(aire, holgura(A, B))
        }
      }
      expect(area, `solape con la iglesia en la época ${epoca}`).toBeCloseTo(0, 6)
      expect(aire, `holgura hasta la iglesia en la época ${epoca}`).toBeGreaterThan(0.1)
    }
    // y el método distingue de verdad: la planta de la iglesia solapa consigo misma toda su área
    const [nave] = iglesia.planta.map((p) => p.map(enMarco))
    expect(solape(nave, nave)).toBeGreaterThan(100)
  })

  test('los tres patios del claustro del convento siguen abiertos de 1889 a 1946, en el mismo lugar', () => {
    for (const epoca of [3, 6]) for (const patio of PATIOS) expect(abierto(epoca, patio), `patio en b ${patio.b0}–${patio.b1}, época ${epoca}`).toBe(true)
    // y entre patio y patio sigue habiendo crujía
    for (let i = 0; i + 1 < PATIOS.length; i++) {
      expect(choca(3, (PATIOS[i].a0 + PATIOS[i].a1) / 2, (PATIOS[i].b1 + PATIOS[i + 1].b0) / 2)).toBe(true)
    }
  })

  test('el patio del noroeste (el del plano de 1936 y el de 1946) queda abierto en todas sus épocas', () => {
    expect(PATIO_NOROESTE.a1).toBeLessThan(COLUMNA.a0)
    for (const epoca of [3, 4, 5, 6]) expect(abierto(epoca, PATIO_NOROESTE), `época ${epoca}`).toBe(true)
  })

  test('el patio del suroeste que dibuja Mestre se cierra en 1936, cuando el plano DCN raya la cuadra entera', () => {
    for (const epoca of [3, 4]) expect(abierto(epoca, PATIO_SUROESTE), `época ${epoca}`).toBe(true)
    for (const epoca of [5, 6]) expect(choca(epoca, (PATIO_SUROESTE.a0 + PATIO_SUROESTE.a1) / 2, (PATIO_SUROESTE.b0 + PATIO_SUROESTE.b1) / 2), `época ${epoca}`).toBe(true)
  })

  test('el patio del sur del claustro queda abierto a la calle hasta que la reforma de 1930 cierra la fachada sur', () => {
    const medioColumna = (COLUMNA.a0 + COLUMNA.a1) / 2
    const enLaCrujiaDelFondo = (PATIOS[2].b1 + COLUMNA.b1) / 2
    for (const epoca of [3, 4]) expect(choca(epoca, medioColumna, enLaCrujiaDelFondo), `época ${epoca}`).toBe(false)
    for (const epoca of [5, 6]) expect(choca(epoca, medioColumna, enLaCrujiaDelFondo), `época ${epoca}`).toBe(true)
  })

  test('la torre del observatorio: hexagonal, sobre el Museo, al extremo oeste, 16 m: asoma sobre el frente que la rodea pero no pasa del gablete central', () => {
    const torre = h.partes.find((p) => p.tipo === 'tronco')
    expect(torre.lados).toBe(6)
    expect(torre.a).toBeLessThan(-45)
    expect(torre.alto).toBeCloseTo(16, 1)
    const vertices = verticesEn(datos, h.id, 3)
    const zona = vertices.filter((v) => Math.abs(v.a - torre.a) < 5 && Math.abs(v.b - torre.b) < 5)
    expect(cima(zona)).toBeCloseTo(torre.alto, 1)
    // el frente a su lado (el ala del Museo) mide 12 m: la torre asoma 4 m sobre él
    const alLado = vertices.filter((v) => v.b < 10 && v.a < -45 && Math.abs(v.a - torre.a) >= 5)
    expect(cima(alLado)).toBeCloseTo(12, 1)
    expect(cima(zona)).toBeGreaterThan(cima(alLado))
    // pero el gablete central con su aguja (parte frenteNeogotico) llega a 20,2 m, más alto que la torre
    const centro = vertices.filter((v) => v.b < 10 && Math.abs(v.a + 4) < 12)
    expect(cima(centro)).toBeCloseTo(20.2, 1)
    expect(cima(centro)).toBeGreaterThan(cima(zona))
  })

  test('la marca sigue siendo la misma y la ficha de 1889 ya no describe un bloque sin patios', () => {
    const fila = MARCAS.find((m) => m.id === 'universidad')
    const [marca] = normalizarMarcas([fila], { hitos: HITOS, coords })
    expect([1, 3, 6].map((e) => nombreEn(marca, e)?.nombre)).toEqual(['Convento de San Francisco', 'Universidad', 'Universidad'])
    const texto1889 = FICHAS.universidad.textos.find(([epoca]) => epoca === 3)[1]
    expect(texto1889).not.toMatch(/sin patios/)
    expect(texto1889).toMatch(/patios/)
  })

  test('cada dato lleva su fuente y lo interpretativo va dicho', () => {
    for (const enlace of ['iamvenezuela.org', 'guiaccs.com', 'scielo']) expect(h.fuente).toContain(enlace)
    expect(h.fuente).toMatch(/Mestre/)
    expect(h.fuente).toMatch(/1946/)
    expect(h.verificar.length).toBeGreaterThan(4)
    expect(h.verificar.join(' ')).toMatch(/altura|alturas/i)
    expect(h.verificar.join(' ')).toMatch(/torre/i)
  })
})
