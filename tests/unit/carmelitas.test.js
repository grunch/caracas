import { describe, test, expect } from 'vitest'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { carmelitas, carmelitasCeldas, correos, esquinaDeCarmelitas, CONVENTO, CORREOS, ESCALA_PLANO_1736 } from '../../src/hitos/datos/carmelitas.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { normalizarMarcas, nombreEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const EPOCAS = [1, 2, 3, 4, 5, 6]
// los límites de las manzanas del mapa, iguales en los informes de retiro de las seis épocas
const MANZANA_CONVENTO = [[8933, 6449], [8691, 6402], [8738, 6149], [8985, 6196]] // U1772-0067
const MANZANA_CORREOS = [[8620, 6659], [8368, 6612], [8422, 6368], [8672, 6414]] // U1772-0199
const convento = [carmelitas, carmelitasCeldas]

const area = (ps) => Math.abs(ps.reduce((s, [x, y], i) => { const [x2, y2] = ps[(i + 1) % ps.length]; return s + x * y2 - x2 * y }, 0)) / 2
const m2 = (poligonos) => poligonos.reduce((s, p) => s + area(p), 0) * PLANO.metro ** 2
const estaEnPie = (h, e) => h.nace <= e && (!h.muere || h.muere > e)
const lado = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * PLANO.metro
/** Distancia en metros de un punto a la recta que pasa por p y q. */
const aLaRecta = (r, p, q) => Math.abs((q[0] - p[0]) * (p[1] - r[1]) - (p[0] - r[0]) * (q[1] - p[1])) / Math.hypot(q[0] - p[0], q[1] - p[1]) * PLANO.metro

describe('La esquina de Carmelitas: el convento y Correos (#255)', () => {
  const datos = construirHitos(HITOS, coords)
  /** Los vértices de un hito que están en pie en `epoca`. */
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
  const cima = (id, epoca) => vertices(id, epoca).reduce((c, v) => (!c || v.y > c.y ? v : c), null)

  test('los tres hitos están en HITOS, seguidos, y pasan la validación', () => {
    const desde = HITOS.indexOf(carmelitas)
    expect(desde).toBeGreaterThan(0)
    expect(HITOS.slice(desde, desde + 3)).toEqual([carmelitas, carmelitasCeldas, correos])
    expect(esquinaDeCarmelitas).toEqual([carmelitas, carmelitasCeldas, correos])
    expect(validarHitos(esquinaDeCarmelitas, PLANO)).toEqual([])
  })

  test('el convento está en pie en 1772 y 1843 y Correos desde 1936; en 1889 y 1911 no se dibuja ninguno', () => {
    const enPie = EPOCAS.map((e) => esquinaDeCarmelitas.filter((h) => estaEnPie(h, e)).map((h) => h.id))
    expect(enPie).toEqual([['carmelitas', 'carmelitas-celdas'], ['carmelitas', 'carmelitas-celdas'], [], [], ['correos'], ['correos']])
    for (const h of esquinaDeCarmelitas) {
      for (const e of EPOCAS) expect(vertices(h.id, e).length > 0, `${h.id} en ${e}`).toBe(estaEnPie(h, e))
    }
  })

  test('ningún edificio ni reserva se sale de su manzana hacia la calle', () => {
    for (const h of convento) {
      for (const p of [...h.planta, ...h.suprime].flat()) expect(puntoEnPoligono(p, MANZANA_CONVENTO), `${h.id} ${p}`).toBe(true)
    }
    for (const p of [...correos.planta, ...correos.suprime].flat()) expect(puntoEnPoligono(p, MANZANA_CORREOS), `correos ${p}`).toBe(true)
  })

  test('las plantas de colisión llegan a hitosConPlanta con su vida', () => {
    const etapas = hitosConPlanta().filter((p) => esquinaDeCarmelitas.some((h) => h.id === p.id))
    expect(etapas.map((p) => [p.id, p.nace, p.muere])).toEqual([['carmelitas', 1, 3], ['carmelitas-celdas', 1, 3], ['correos', 5, 0]])
  })

  describe('el convento de 1736 (1772 y 1843)', () => {
    const [sur, oeste] = [[MANZANA_CONVENTO[1], MANZANA_CONVENTO[0]], [MANZANA_CONVENTO[1], MANZANA_CONVENTO[2]]]
    const [nave, sacristia] = carmelitas.planta

    test('las medidas salen del plano a la escala declarada', () => {
      expect(ESCALA_PLANO_1736).toBe(0.04)
      expect(CONVENTO).toMatchObject({ ancho: 56.6, fondo: 75.2, alaOeste: 7 })
      expect(CONVENTO.iglesia).toMatchObject({ largo: 45, ancho: 8.6, coro: 9.8, nave: 39.8, puertas: [14, 22.5] })
    })

    test('la iglesia, de una nave, corre a lo largo de la calle del sur desde la esquina con la Norte 4', () => {
      // el muro sur, a medio metro de la línea de la manzana, y el pie de la nave, a medio metro de la calle del oeste
      for (const p of [nave[2], nave[3], sacristia[2], sacristia[3]]) expect(aLaRecta(p, ...sur)).toBeCloseTo(0.5, 1)
      expect(aLaRecta(nave[3], ...oeste)).toBeLessThan(1)
      expect(lado(nave[0], nave[1])).toBeCloseTo(39.8, 1) // coro, cañón y capilla mayor
      expect(lado(nave[1], nave[2])).toBeCloseTo(8.6, 1)
      expect(lado(nave[0], nave[1]) + lado(sacristia[0], sacristia[1])).toBeCloseTo(45, 1)
      expect(carmelitas.partes.filter((p) => p.tipo === 'iglesia' || p.tipo === 'torre')).toEqual([]) // ni tres naves ni torre: el plano no las dibuja
    })

    test('dos puertas a la calle del sur, en el muro de la nave y pasado el coro', () => {
      const puertas = carmelitas.partes.filter((p) => p.tipo === 'portadaLateral')
      expect(puertas).toHaveLength(2)
      const origen = coords.aMundo(carmelitas.x, carmelitas.y)
      for (const p of puertas) {
        expect(p.mira).toEqual([0, 1]) // +b: al sur
        // su pie, en píxeles del plano: sobre el muro sur de la nave
        const px = [carmelitas.x + 2 * (p.a * carmelitas.eje[0] - p.b * carmelitas.eje[1]), carmelitas.y + 2 * (p.a * carmelitas.eje[1] + p.b * carmelitas.eje[0])]
        expect(aLaRecta(px, nave[2], nave[3])).toBeLessThan(0.05)
        expect(lado(px, nave[3])).toBeGreaterThan(CONVENTO.iglesia.coro)
        expect(lado(px, nave[3])).toBeLessThan(CONVENTO.iglesia.nave)
      }
      expect(origen.z).toBeLessThan(coords.aMundo(...nave[3]).z) // el claustro, al norte de la iglesia
    })

    test('lo más alto del hito del sur es la cumbrera de la iglesia, y va igual en 1843', () => {
      const c = cima('carmelitas', 1)
      const esquinas = nave.map((p) => coords.aMundo(...p))
      const [zs, xs] = [esquinas.map((p) => p.z), esquinas.map((p) => p.x)]
      expect(c.z).toBeGreaterThan(Math.min(...zs))
      expect(c.z).toBeLessThan(Math.max(...zs))
      expect(c.x).toBeGreaterThan(Math.min(...xs) - 1)
      expect(c.x).toBeLessThan(Math.max(...xs) + 1)
      expect(c.y).toBeGreaterThan(10)
      expect(c.y).toBeLessThan(11.5) // 8 m de muro y 2,6 de tejado
      expect(cima('carmelitas', 2)).toEqual(c)
      expect(convento.flatMap((h) => h.partes).every((p) => p.nace === undefined && p.muere === undefined)).toBe(true)
    })

    test('el cuerpo de celdas es otro hito, anclado más al norte, de dos pisos y con la huerta tapiada', () => {
      expect(coords.aMundo(carmelitasCeldas.x, carmelitasCeldas.y).z).toBeLessThan(coords.aMundo(carmelitas.x, carmelitas.y).z - 30)
      const c = cima('carmelitas-celdas', 1)
      expect(c.y).toBeGreaterThan(6.4)
      expect(c.y).toBeLessThan(9)
      expect(carmelitasCeldas.partes.filter((p) => p.techo === 'plano' && p.alto === 3.4)).toHaveLength(5) // las tapias
    })

    test('la reserva es el cercado del plano (56,6 × 75,2 m sin el ángulo sureste) y no toca la de Altagracia', () => {
      expect(m2(carmelitas.suprime)).toBeCloseTo(47.4 * 31.8, 0)
      expect(m2(carmelitas.suprime) + m2(carmelitasCeldas.suprime)).toBeGreaterThan(3900)
      expect(m2(carmelitas.suprime) + m2(carmelitasCeldas.suprime)).toBeLessThan(4200)
      const altagracia = zonasDeSupresion([HITOS.find((h) => h.id === 'altagracia')])
      const mias = zonasDeSupresion(convento)
      expect(mias.every((z) => z.desde === 1 && z.hasta === 3 && z.solarCompleto)).toBe(true)
      for (const z of mias) for (const p of z.poligono) expect(altagracia.some((a) => puntoEnPoligono(p, a.poligono)), `${p}`).toBe(false)
      for (const a of altagracia) for (const p of a.poligono) expect(mias.some((z) => puntoEnPoligono(p, z.poligono)), `${p}`).toBe(false)
    })
  })

  describe('Correos, reformado en 1932 (desde 1936)', () => {
    const [norte, este] = [[MANZANA_CORREOS[2], MANZANA_CORREOS[3]], [MANZANA_CORREOS[3], MANZANA_CORREOS[0]]]
    const solar = correos.suprime[0]

    test('el solar es el rectángulo medio del recuadro de 1936, pegado a la esquina noreste de su manzana', () => {
      expect(CORREOS).toMatchObject({ ancho: 31, fondo: 37.5, ochava: 4.1, pisos: 3, patioM2: 260 })
      expect(m2(correos.suprime)).toBeCloseTo(31 * 37.5, 0)
      expect(aLaRecta(solar[0], ...norte)).toBeCloseTo(0.5, 1)
      expect(aLaRecta(solar[1], ...norte)).toBeCloseTo(0.5, 1)
      expect(aLaRecta(solar[2], ...este)).toBeGreaterThan(0.3)
      expect(aLaRecta(solar[1], ...este)).toBeLessThan(2)
      // cada esquina del recuadro leído en el plano de 1936 queda a menos de 3 m de la del modelo
      const leidas = [[8604, 6402], [8666, 6412], [8654, 6487], [8591, 6473]]
      leidas.forEach((p, i) => expect(lado(p, solar[i]), `esquina ${i}`).toBeLessThan(3))
    })

    test('tres pisos alrededor de un patio de 260 m² cubierto', () => {
      const crujias = correos.partes.filter((p) => p.tipo === 'cuerpo' && p.techo === 'plano' && !p.giro)
      expect(crujias).toHaveLength(5)
      expect(crujias.every((p) => p.alto === 13.5)).toBe(true)
      const cubierta = correos.partes.find((p) => p.techo === 'cuatro')
      expect(cubierta.largo * cubierta.ancho).toBeGreaterThan(255)
      expect(cubierta.largo * cubierta.ancho).toBeLessThan(265)
      expect(cubierta.alto + cubierta.altoTecho).toBeGreaterThan(13.5) // el vidrio asoma sobre la azotea
      expect(m2(correos.planta)).toBeCloseTo(31 * 37.5 - cubierta.largo * cubierta.ancho - (4.1 * 4.1) / 2, 0) // sin el patio ni el triángulo que corta la ochava
    })

    test('la esquina va en ochava hacia el cruce, con la portada y el frontón de volutas en lo más alto', () => {
      const esquina = solar[1]
      expect(correos.planta.some((r) => puntoEnPoligono([esquina[0] - 1.5, esquina[1] + 1.5], r))).toBe(false)
      // …y el cuerpo de la ochava sí choca a pie: su triángulo está en la planta, 3 m adentro del ángulo por cada lado
      const ochava = correos.planta.at(-1)
      expect(ochava).toHaveLength(3)
      expect(puntoEnPoligono([esquina[0] - 6.6, esquina[1] + 4.6], ochava)).toBe(true)
      const [portada, fronton] = ['portadaLateral', 'frontonDeVolutas'].map((t) => correos.partes.find((p) => p.tipo === t))
      for (const p of [portada, fronton]) {
        expect(p.mira[0]).toBeCloseTo(Math.SQRT1_2, 5)
        expect(p.mira[1]).toBeCloseTo(-Math.SQRT1_2, 5) // al noreste
        expect([p.a, p.b]).toEqual([portada.a, portada.b])
      }
      expect(fronton.h).toBeGreaterThan(13.5)
      const c = cima('correos', 5)
      const enEsquina = coords.aMundo(...esquina)
      expect(Math.hypot(c.x - enEsquina.x, c.z - enEsquina.z)).toBeLessThan(6)
      expect(c.y).toBeGreaterThan(17)
      expect(cima('correos', 6)).toEqual(c)
    })

    test('los frentes con vanos son el norte y el este; el sur y el oeste, medianeras ciegas', () => {
      const hileras = correos.partes.filter((p) => p.tipo === 'ventanas')
      expect(hileras).toHaveLength(6)
      expect(hileras.map((p) => p.mira.join())).toEqual(['0,-1', '1,0', '0,-1', '1,0', '0,-1', '1,0'])
    })
  })

  test('cada hito trae sus fuentes con enlace y declara lo que no está medido y lo que se contradice', () => {
    for (const h of convento) {
      expect(h.fuente).toMatch(/fundacionciev\.com\/convento-carmelitas-descalzas-caracas/)
      expect(h.fuente).toMatch(/Archivo General de Indias, redibujados y publicados por la Fundación CIEV/)
      expect(h.verificar[0]).toMatch(/no trae escala/)
      expect(h.verificar[0]).toMatch(/10 %/)
      expect(h.verificar[1]).toMatch(/contradicción de la lámina queda sin resolver/)
      expect(h.verificar[2]).toMatch(/^Alturas sin fuente: ninguna está medida/)
    }
    expect(carmelitas.verificar.join(' ')).toMatch(/terremoto de 1812/)
    expect(correos.fuente).toMatch(/guiaccs\.com\/en\/obras\/post-and-telegraph-building/)
    expect(correos.verificar[0]).toMatch(/^Alturas sin fuente: ninguna está medida/)
    expect(correos.verificar.join(' ')).toMatch(/Antes de 1936 no se dibuja/)
    expect(correos.verificar.join(' ')).toMatch(/«en el ángulo sureste»/)
  })

  describe('las marcas y las fichas', () => {
    const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    const deConvento = marcas.find((x) => x.id === 'carmelitas')
    const deCorreos = marcas.find((x) => x.id === 'correos')
    const dentroDe = (h, p) => zonasDeSupresion([h]).some((z) => puntoEnPoligono(p, z.poligono))

    test('la marca de Carmelitas apunta al hito, cae en el claustro y lleva el nombre de cada plano', () => {
      expect(deConvento.hito).toBe('carmelitas')
      expect(dentroDe(carmelitas, [deConvento.px, deConvento.py])).toBe(true)
      expect(EPOCAS.map((e) => nombreEn(deConvento, e).nombre)).toEqual(['Convento de las Carmelitas', 'Convento de las Carmelitas', 'Ministerio de Hacienda', 'Ministerio de Hacienda', 'Ministerio de Hacienda', 'Ministerio de Hacienda'])
    })

    test('la marca de Correos apunta al hito, cae en su solar y nombra el inmueble como cada plano', () => {
      expect(deCorreos.hito).toBe('correos')
      expect(deCorreos.nace).toBe(3)
      expect(dentroDe(correos, [deCorreos.px, deCorreos.py])).toBe(true)
      expect([3, 4, 5, 6].map((e) => nombreEn(deCorreos, e).nombre)).toEqual(['Comandancia de Armas', 'Ministerio de Guerra y Marina', 'Correos', 'Correos'])
    })

    test('las dos marcas quedan en manzanas distintas: son dos inmuebles', () => {
      expect(puntoEnPoligono([deConvento.px, deConvento.py], MANZANA_CONVENTO)).toBe(true)
      expect(puntoEnPoligono([deCorreos.px, deCorreos.py], MANZANA_CORREOS)).toBe(true)
      expect(puntoEnPoligono([deCorreos.px, deCorreos.py], MANZANA_CONVENTO)).toBe(false)
    })

    test('la ficha del convento dice en cada época qué se dibuja y qué no, con sus citas', () => {
      const textos = new Map(FICHAS.carmelitas.textos)
      expect([...textos.keys()]).toEqual([1, 2, 3, 4, 5])
      expect(textos.get(1)).toMatch(/planos de 1736 del Archivo General de Indias, que publica redibujados la Fundación CIEV/)
      expect(textos.get(1)).toMatch(/Ninguna altura está medida/)
      expect(textos.get(2)).toMatch(/terremoto de 1812/)
      expect(textos.get(2)).toMatch(/va dibujado igual que en 1772/)
      // desde 1889, el Ministerio de Hacienda como volumen genérico (#565): la ficha dice que no es el edificio
      for (const e of [3, 4, 5]) expect(textos.get(e), `${e}`).toMatch(/volumen genérico/)
      expect(textos.get(3)).toMatch(/18/)
      expect(textos.get(4)).toMatch(/Leszek Zawisza/)
      expect(textos.get(5)).toMatch(/1953/)
      expect(FICHAS.carmelitas.dudas).toMatch(/no trae escala/)
      expect(FICHAS.carmelitas.dudas).toMatch(/demolido en 1907/)
    })

    test('la ficha de Correos no lleva la reforma de 1932 hacia atrás', () => {
      const textos = new Map(FICHAS.correos.textos)
      expect([...textos.keys()]).toEqual([3, 4, 5])
      for (const e of [3, 4]) expect(textos.get(e), `${e}`).toMatch(/no se dibuja/)
      expect(textos.get(3)).toMatch(/17/)
      expect(textos.get(3)).toMatch(/1781/)
      expect(textos.get(4)).toMatch(/Ministerio de Guerra y Marina/)
      expect(textos.get(5)).toMatch(/1932/)
      expect(textos.get(5)).toMatch(/Guía de arquitectura y paisaje/)
      expect(FICHAS.correos.dudas).toMatch(/sureste/)
    })
  })
})
