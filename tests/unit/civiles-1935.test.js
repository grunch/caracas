import { describe, test, expect } from 'vitest'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { parteDe } from '../../src/hitos/partes.js'
import { gobernacion, fomento, civiles1935, GOBERNACION, FOMENTO } from '../../src/hitos/datos/civiles-1935.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { normalizarMarcas, nombreEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const EPOCAS = [1, 2, 3, 4, 5, 6]
// los límites de las manzanas del mapa, iguales en los informes de retiro de 1936 y 1946
const MANZANA_GOBERNACION = [[9081, 6745], [8890, 6713], [8946, 6467], [9124, 6497]] // U1772-0081
const MANZANA_FOMENTO = [[8874, 6710], [8636, 6662], [8688, 6417], [8930, 6464]] // U1772-0205
// los recuadros rayados del plano de 1936: noroeste, noreste, sureste, suroeste
const RECUADRO_GOBERNACION = [[8908, 6680], [8969, 6684], [8962, 6729], [8904, 6716]]
const FRENTE_FOMENTO = [[8698, 6420], [8808, 6442]] // el frente norte, de la ochava al lindero del Archivo Nacional

const area = (ps) => Math.abs(ps.reduce((s, [x, y], i) => { const [x2, y2] = ps[(i + 1) % ps.length]; return s + x * y2 - x2 * y }, 0)) / 2
const m2 = (poligonos) => poligonos.reduce((s, p) => s + area(p), 0) * PLANO.metro ** 2
const lado = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * PLANO.metro
const aLaRecta = (r, p, q) => Math.abs((q[0] - p[0]) * (p[1] - r[1]) - (p[0] - r[0]) * (q[1] - p[1])) / Math.hypot(q[0] - p[0], q[1] - p[1]) * PLANO.metro
const estaEnPie = (h, e) => h.nace <= e && (!h.muere || h.muere > e)

describe('La Gobernación, Fomento y el Banco de Venezuela (#260)', () => {
  const datos = construirHitos(HITOS, coords)
  function vertices(id, epoca) {
    const { desde, hasta } = datos.rangos.find((r) => r.id === id)
    const vs = []
    for (let i = desde; i < hasta; i++) {
      const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
      if (nace > epoca || (muere && muere <= epoca)) continue
      vs.push({ x: datos.posiciones[i * 3], y: datos.posiciones[i * 3 + 1], z: datos.posiciones[i * 3 + 2] })
    }
    return vs
  }
  const techo = (id) => Math.max(...vertices(id, 5).map((v) => v.y))

  test('los dos hitos están en HITOS, seguidos, pasan la validación y solo existen desde 1936', () => {
    const desde = HITOS.indexOf(gobernacion)
    expect(desde).toBeGreaterThan(0)
    expect(HITOS.slice(desde, desde + 2)).toEqual([gobernacion, fomento])
    expect(civiles1935).toEqual([gobernacion, fomento])
    expect(validarHitos(civiles1935, PLANO)).toEqual([])
    for (const h of civiles1935) {
      expect(EPOCAS.map((e) => estaEnPie(h, e)), h.id).toEqual([false, false, false, false, true, true])
      for (const e of EPOCAS) expect(vertices(h.id, e).length > 0, `${h.id} en ${e}`).toBe(estaEnPie(h, e))
      expect(vertices(h.id, 6), h.id).toEqual(vertices(h.id, 5))
    }
    expect(hitosConPlanta().filter((p) => civiles1935.some((h) => h.id === p.id)).map((p) => [p.id, p.nace, p.muere])).toEqual([['gobernacion', 5, 0], ['fomento', 5, 0]])
  })

  test('ningún edificio ni reserva se sale de su manzana hacia la calle', () => {
    for (const p of [...gobernacion.planta, ...gobernacion.suprime].flat()) expect(puntoEnPoligono(p, MANZANA_GOBERNACION), `gobernacion ${p}`).toBe(true)
    for (const p of [...fomento.planta, ...fomento.suprime].flat()) expect(puntoEnPoligono(p, MANZANA_FOMENTO), `fomento ${p}`).toBe(true)
    expect(zonasDeSupresion(civiles1935).every((z) => z.desde === 5 && z.hasta === 0 && z.solarCompleto)).toBe(true)
  })

  describe('el Palacio de la Gobernación', () => {
    const solar = gobernacion.suprime[0]
    const [sur, oeste] = [[MANZANA_GOBERNACION[1], MANZANA_GOBERNACION[0]], [MANZANA_GOBERNACION[1], MANZANA_GOBERNACION[2]]]

    test('el rectángulo medio del recuadro de 1936, pegado a la esquina suroeste de su manzana', () => {
      expect(GOBERNACION).toMatchObject({ ancho: 30, fondo: 20.5, pisos: 3 })
      expect(m2(gobernacion.suprime)).toBeCloseTo(30 * 20.5, 0)
      for (const p of [solar[2], solar[3]]) expect(aLaRecta(p, ...sur)).toBeCloseTo(0.5, 1) // el frente, a medio metro de la plaza
      expect(aLaRecta(solar[0], ...oeste)).toBeLessThan(1)
      expect(aLaRecta(solar[3], ...oeste)).toBeLessThan(2)
    })

    test('queda corrido unos 5 m al oeste del recuadro del plano, y no más: cada esquina a menos de 6 m y el frente a menos de 3', () => {
      RECUADRO_GOBERNACION.forEach((p, i) => expect(lado(p, solar[i]), `esquina ${i}`).toBeLessThan(6))
      const corrimientos = RECUADRO_GOBERNACION.map((p, i) => (p[0] - solar[i][0]) * PLANO.metro)
      for (const c of corrimientos) { expect(c).toBeGreaterThan(3); expect(c).toBeLessThan(6) } // todo hacia el oeste
      for (const p of [solar[2], solar[3]]) expect(aLaRecta(p, RECUADRO_GOBERNACION[3], RECUADRO_GOBERNACION[2])).toBeLessThan(3)
    })

    test('tres pisos de azotea; al frente de la plaza, tres portales abajo y ventanales en los dos pisos de arriba', () => {
      const [cuerpo] = gobernacion.partes.filter((p) => p.tipo === 'cuerpo')
      expect(cuerpo).toMatchObject({ techo: 'plano', alto: 13.5, largo: 30, ancho: 20.5 })
      expect(techo('gobernacion')).toBeCloseTo(13.5, 1)
      const alSur = gobernacion.partes.filter((p) => p.tipo === 'ventanas' && p.mira[1] === 1)
      expect(alSur.map((p) => [p.n, p.y])).toEqual([[3, 0], [5, 5.2], [5, 9.7]])
      expect(alSur[0].ancho).toBeGreaterThan(alSur[1].ancho) // portales, no ventanas
      const alOeste = gobernacion.partes.filter((p) => p.tipo === 'ventanas' && p.mira[0] === -1)
      expect(alOeste).toHaveLength(3)
      expect(gobernacion.partes.some((p) => p.tipo === 'ventanas' && (p.mira[1] === -1 || p.mira[0] === 1))).toBe(false) // norte y este, ciegos
    })
  })

  describe('el Ministerio de Fomento', () => {
    const solar = fomento.suprime[0]
    const [norte, oeste] = [[MANZANA_FOMENTO[2], MANZANA_FOMENTO[3]], [MANZANA_FOMENTO[2], MANZANA_FOMENTO[1]]]

    test('56 m de frente sobre la calle del norte desde la esquina de Carmelitas, a menos de 6 m del frente del plano', () => {
      expect(FOMENTO).toMatchObject({ ancho: 56, fondo: 23, radio: 4, pisos: 3 })
      expect(lado(solar[0], solar[1])).toBeCloseTo(56, 1)
      expect(lado(...FRENTE_FOMENTO)).toBeCloseTo(56, 0)
      expect(lado(solar[0], FRENTE_FOMENTO[0])).toBeLessThan(6)
      expect(lado(solar[1], FRENTE_FOMENTO[1])).toBeLessThan(6)
      for (const p of [solar[0], solar[1]]) expect(aLaRecta(p, ...norte)).toBeCloseTo(1.4, 1) // lo que salen las columnas, más el borde
      expect(aLaRecta(solar[0], ...oeste)).toBeCloseTo(0.5, 0)
    })

    test('la esquina del cruce es curva: la planta no llega al ángulo y un tronco de 4 m de radio lo cierra', () => {
      const angulo = solar[0]
      expect(fomento.planta.some((r) => puntoEnPoligono([angulo[0] + 1.5, angulo[1] + 2], r))).toBe(false)
      expect(m2(fomento.planta)).toBeCloseTo(56 * 23 - (4 * 4) / 2, 0) // la colisión llega hasta la cuerda de la curva
      expect(parteDe('tronco')).toBeTypeOf('function')
      const curva = fomento.partes.find((p) => p.tipo === 'tronco')
      expect(curva).toMatchObject({ a: -24, b: 4, radio: 4, lados: 16 })
      expect(curva.alto).toBeCloseTo(14.2, 5)
      // ningún vértice del edificio cae en el ángulo que la curva recorta (a más de 4 m del centro, hacia afuera)
      const centro = coords.aMundo(fomento.x + 2 * (-24 * fomento.eje[0] - 4 * fomento.eje[1]), fomento.y + 2 * (-24 * fomento.eje[1] + 4 * fomento.eje[0]))
      const enAngulo = coords.aMundo(...angulo)
      const fuera = vertices('fomento', 5).filter((v) => Math.hypot(v.x - enAngulo.x, v.z - enAngulo.z) < 1)
      expect(fuera).toEqual([])
      expect(Math.hypot(centro.x - enAngulo.x, centro.z - enAngulo.z)).toBeCloseTo(4 * Math.SQRT2, 1)
      // …y es una curva de 4 m de radio, no un chaflán: entre el centro y el ángulo, a 4 m del centro, pasa la pared.
      // Un chaflán recto pasaría a 2,83 m del centro y sus vértices más cercanos a ese punto quedarían a 3 m.
      const hacia = [(enAngulo.x - centro.x) / (4 * Math.SQRT2), (enAngulo.z - centro.z) / (4 * Math.SQRT2)]
      const medioArco = { x: centro.x + 4 * hacia[0], z: centro.z + 4 * hacia[1] }
      const vs = vertices('fomento', 5)
      expect(Math.min(...vs.map((v) => Math.hypot(v.x - medioArco.x, v.z - medioArco.z)))).toBeLessThan(0.85)
      // los vértices del cuadrante del ángulo están todos a 4 m del centro (ninguno más afuera) y son más que los dos extremos
      const delCuadrante = vs.filter((v) => (v.x - centro.x) * hacia[0] + (v.z - centro.z) * hacia[1] > 4 * Math.SQRT1_2 + 0.05)
      expect(new Set(delCuadrante.map((v) => `${v.x.toFixed(2)},${v.z.toFixed(2)}`)).size).toBeGreaterThanOrEqual(3)
      for (const v of delCuadrante) expect(Math.hypot(v.x - centro.x, v.z - centro.z)).toBeCloseTo(4, 1)
    })

    test('semisótano y tres pisos de azotea, con cuatro columnas y la entrada en el frente norte', () => {
      expect(techo('fomento')).toBeCloseTo(1.6 + 3 * 4.2, 1)
      const columnas = fomento.partes.find((p) => p.tipo === 'portico')
      expect(columnas).toMatchObject({ columnas: 4, conFronton: false, mira: [0, -1], a: 0, b: 0 })
      expect(columnas.alto).toBeLessThan(1.6 + 3 * 4.2)
      expect(columnas.fondo).toBeLessThan(1.4 - 0.4) // no llegan a la línea de la manzana
      const alNorte = fomento.partes.filter((p) => p.tipo === 'ventanas' && p.mira[1] === -1)
      expect(alNorte).toHaveLength(6)
      for (const p of alNorte) expect(Math.abs(p.a) - p.largo / 2).toBeGreaterThan(columnas.ancho / 2) // a los lados de las columnas
      expect(Math.min(...alNorte.map((p) => p.y))).toBeGreaterThan(1.6) // sobre el semisótano
      expect(fomento.partes.some((p) => p.tipo === 'ventanas' && (p.mira[1] === 1 || p.mira[0] === 1))).toBe(false) // sur y este, medianeras
    })
  })

  test('cada hito trae sus fuentes con enlace y declara lo que no está medido y de dónde sale cada cita', () => {
    expect(gobernacion.fuente).toMatch(/IPC \(p\. 90\), citado por el blog Portal de la historia de Caracas/)
    expect(gobernacion.fuente).toMatch(/guiaccs\.com\/obras\/palacio-de-la-gobernacion-de-caracas/)
    expect(gobernacion.verificar.join(' ')).toMatch(/unos 5 m al oeste/)
    expect(fomento.fuente).toMatch(/IPC, citado por IAM Venezuela/)
    expect(fomento.fuente).toMatch(/guiaccs\.com\/obras\/ministerio-de-fomento/)
    expect(fomento.verificar.join(' ')).toMatch(/avenida Urdaneta \(1953\) no existe en ninguna época del mapa/)
    for (const h of civiles1935) expect(h.verificar[0]).toMatch(/^Alturas sin fuente: ninguna está medida/)
  })

  describe('las marcas y las fichas', () => {
    const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    const marca = (id) => marcas.find((x) => x.id === id)
    const dentroDe = (h, m) => zonasDeSupresion([h]).some((z) => puntoEnPoligono([m.px, m.py], z.poligono))

    test('la Gobernación y Fomento tienen marca desde 1936 que apunta a su hito y cae en su solar', () => {
      for (const h of civiles1935) {
        const m = marca(h.id)
        expect([m.hito, m.nace], h.id).toEqual([h.id, 5])
        expect(dentroDe(h, m), h.id).toBe(true)
      }
      expect(nombreEn(marca('fomento'), 5).nombre).toBe('Ministerio de Fomento')
      expect(nombreEn(marca('gobernacion'), 6).nombre).toBe('Palacio de la Gobernación')
    })

    test('el Banco de Venezuela tiene marca desde 1911, como el plano, y ningún hito', () => {
      const m = marca('banco-venezuela')
      expect([m.hito, m.nace]).toEqual([null, 4])
      expect(HITOS.some((h) => h.id === 'banco-venezuela')).toBe(false)
      expect(m.fuente).toMatch(/46 «Banco de Venezuela — E\. 4 — Sociedad á Traposos»/)
      expect(m.dudas).toMatch(/no se dibuja/)
    })

    test('las fichas dicen qué se dibuja, de quién es cada cita y, del banco, que no se dibuja y por qué', () => {
      const g = new Map(FICHAS.gobernacion.textos)
      expect([...g.keys()]).toEqual([5])
      expect(g.get(5)).toMatch(/1935/)
      expect(g.get(5)).toMatch(/catálogo del IPC, citado por el blog Portal de la historia de Caracas/)
      expect(g.get(5)).toMatch(/Ninguna altura está medida/)
      expect(g.get(5)).toMatch(/describe el edificio de hoy, no una vista de 1935/)
      expect(FICHAS.gobernacion.dudas).toMatch(/unos 5 m al oeste/)
      const f = new Map(FICHAS.fomento.textos)
      expect(f.get(5)).toMatch(/la avenida Urdaneta es de 1953/)
      expect(f.get(5)).toMatch(/Ninguna altura está medida/)
      expect(f.get(5)).toMatch(/describe el edificio de hoy/)
      expect(f.get(5)).toMatch(/Según la Fundación, en una nota sin bibliografía, se decretó el 19 de diciembre de 1933/)
      expect(f.get(5)).toMatch(/según la Fundación Arquitectura y Ciudad, que no cita fuente, cuatro columnas llevan esculturas/)
      expect(FICHAS.gobernacion.hoy).toMatch(/commons\.wikimedia\.org\/wiki\/Category:Palacio_de_Gobierno_del_Distrito_Capital/)
      expect(FICHAS['banco-venezuela'].hoy).toMatch(/ni la demolición ni el año constan/)
      const b = new Map(FICHAS['banco-venezuela'].textos)
      expect([...b.keys()]).toEqual([4, 5])
      for (const e of [4, 5]) expect(b.get(e), `${e}`).toMatch(/no se dibuja/)
      expect(b.get(5)).toMatch(/1924/)
      expect(FICHAS['banco-venezuela'].dudas).toMatch(/apoyo de una IA/)
    })
  })
})
