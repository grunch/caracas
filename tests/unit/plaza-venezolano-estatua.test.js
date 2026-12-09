import { describe, test, expect } from 'vitest'
import { plazaVenezolano, MARCO_VENEZOLANO, PLAZA_1936_PX, PEDESTAL_1936_PX } from '../../src/hitos/datos/plaza-venezolano.js'
import {
  ESTATUA_GUZMAN, altoDeLaEstatua, MESONES, JAULAS_1936, JAULAS_1946, ESQUINA_NORESTE,
} from '../../src/hitos/datos/plaza-venezolano-mercado.js'
import { aMetrosDelMarco, ALTO_SUELO_M } from '../../src/hitos/datos/trazado-suelo.js'
import { estatuaDePie, mesonDeFrutas, jaula, sobreElSuelo } from '../../src/hitos/objetos-plaza-mercado.js'
import { crearLienzo, APOYO } from '../../src/hitos/lienzo.js'
import { HITOS, construirHitos, validarHitos } from '../../src/hitos.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { crearCoords } from '../../src/coords.js'
import { FICHAS } from '../../src/fichas-datos.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const enMetros = aMetrosDelMarco(MARCO_VENEZOLANO)
// la plaza de 1936 (y de 1946) en metros del marco: a hacia el sur, b hacia el oeste
const PLAZA_M = PLAZA_1936_PX.map((pieza) => pieza.map(enMetros))
const enLaPlaza = ([a, b]) => PLAZA_M.some((pieza) => puntoEnPoligono([a, b], pieza))
const PEDESTAL_M = enMetros(PEDESTAL_1936_PX)
const partes = (tipo) => plazaVenezolano.partes.filter((p) => p.tipo === tipo)
const dist = ([a0, b0], [a1, b1]) => Math.hypot(a1 - a0, b1 - b0)

/** El rectángulo de lado `l` (a lo largo de a) por `w`, centrado en (a, b): sus cuatro esquinas, sin giro. */
const esquinas = ([a, b], l, w) => [[a - l / 2, b - w / 2], [a + l / 2, b - w / 2], [a + l / 2, b + w / 2], [a - l / 2, b + w / 2]]

/** Los vértices que deja un objeto en un lienzo nuevo: posición y apoyo. */
function pintar(dibujar) {
  const lienzo = crearLienzo()
  dibujar(lienzo.hito({ origen: { x: 0, z: 0 } }))
  const d = lienzo.datos()
  const ys = Array.from({ length: d.posiciones.length / 3 }, (_, i) => d.posiciones[3 * i + 1])
  const apoyos = Array.from({ length: d.hitos.length / 4 }, (_, i) => d.hitos[4 * i + 3])
  return { ys, apoyos, triangulos: lienzo.triangulos, d }
}

describe('la estatua de Antonio Leocadio Guzmán, de pie sobre su pedestal, en 1936 y 1946 (#639)', () => {
  const [estatua] = partes('estatuaDePie')

  test('va en el cuadrado del pedestal del plano de 1936, mirando al norte, de 1911 en adelante', () => {
    expect(partes('estatuaDePie')).toHaveLength(1)
    expect([estatua.nace, estatua.muere ?? 0]).toEqual([4, 0])
    expect(estatua.a).toBeCloseTo(PEDESTAL_M[0], 6)
    expect(estatua.b).toBeCloseTo(PEDESTAL_M[1], 6)
    expect(estatua.mira).toEqual([-1, 0]) // -a: hacia la calle del norte
  })

  test('sus medidas son las de la foto, con un hombre de 1,70 m de escala: unos 5,5 m en total y la figura de unos 2 m', () => {
    expect(estatua).toMatchObject(ESTATUA_GUZMAN)
    expect(altoDeLaEstatua(ESTATUA_GUZMAN)).toBeGreaterThan(4.5)
    expect(altoDeLaEstatua(ESTATUA_GUZMAN)).toBeLessThan(6.5)
    expect(ESTATUA_GUZMAN.figura).toBeGreaterThanOrEqual(1.8)
    expect(ESTATUA_GUZMAN.figura).toBeLessThanOrEqual(2.3)
    // tres gradas que se angostan hacia arriba, y la de abajo la más ancha
    const lados = ESTATUA_GUZMAN.gradas.map(([lado]) => lado)
    expect(lados).toHaveLength(3)
    expect([...lados].sort((x, y) => y - x)).toEqual(lados)
    expect(ESTATUA_GUZMAN.dado.lado).toBeLessThan(lados.at(-1))
  })

  test('la grada de abajo cabe en la plaza con un metro libre por lado, sin tocar el mercado', () => {
    const [lado] = ESTATUA_GUZMAN.gradas[0]
    for (const p of esquinas(PEDESTAL_M, lado + 2, lado + 2)) expect(enLaPlaza(p), JSON.stringify(p)).toBe(true)
  })

  test('ya no va la losa a ras de 1936: la estatua la reemplaza', () => {
    expect(plazaVenezolano.partes.filter((p) => p.tipo === 'suelo' && p.nace === 5 && p.muere === 6)).toEqual([])
  })

  test('el objeto mide lo que dicen sus medidas y se apoya sobre el suelo dibujado (rasante), no sobre el ancla del hito', () => {
    const { ys, apoyos } = pintar((p) => estatuaDePie(sobreElSuelo(p, 0, 0, [-1, 0]), ESTATUA_GUZMAN))
    expect(Math.max(...ys) - ALTO_SUELO_M).toBeCloseTo(altoDeLaEstatua(ESTATUA_GUZMAN), 1)
    expect(Math.min(...ys)).toBeCloseTo(ALTO_SUELO_M, 6)
    expect(new Set(apoyos)).toEqual(new Set([APOYO.RASANTE]))
  })

  test('la figura mira hacia donde se le pide: su pecho sale hacia `mira`', () => {
    const { d, ys } = pintar((p) => estatuaDePie(sobreElSuelo(p, 0, 0, [1, 0]), ESTATUA_GUZMAN))
    const arriba = altoDeLaEstatua(ESTATUA_GUZMAN) - ESTATUA_GUZMAN.figura * 0.5
    const xs = ys.map((y, i) => [y, d.posiciones[3 * i], d.posiciones[3 * i + 2]]).filter(([y]) => y > arriba)
    // con el eje del hito en +x del mundo, mirar a [1, 0] es mirar a +x: lo que sobresale va hacia +x (el libro, el brazo)
    expect(Math.max(...xs.map(([, x]) => x))).toBeGreaterThan(-Math.min(...xs.map(([, x]) => x)))
  })
})

describe('los puestos de frutas y flores junto al mercado, y los pajareros (#639)', () => {
  test('los mesones de frutas van de 1936 en adelante, dentro de la plaza, a menos de 3 m del borde del mercado', () => {
    const [mesones] = partes('mesones')
    expect([mesones.nace, mesones.muere ?? 0]).toEqual([5, 0])
    expect(mesones.puntos).toEqual(MESONES)
    expect(MESONES.length).toBeGreaterThanOrEqual(6)
    for (const [a, b] of MESONES) {
      for (const p of esquinas([a, b], 2.4, 1.6)) expect(enLaPlaza(p), JSON.stringify([a, b])).toBe(true)
      // el borde del mercado en el marco: b = -16,9 (cuerpo norte y sur) o -6,9 (el escalón), entre esas a
      const borde = a > -24 && a < -8 ? -6.9 : -16.9
      expect(b - borde, JSON.stringify([a, b])).toBeLessThan(3)
      // y no tapan la estatua: a más de 2 m de su grada de abajo
      const medio = ESTATUA_GUZMAN.gradas[0][0] / 2
      const fuera = Math.max(Math.abs(a - PEDESTAL_M[0]) - medio - 1, Math.abs(b - PEDESTAL_M[1]) - medio - 0.5)
      expect(fuera, JSON.stringify([a, b])).toBeGreaterThan(2)
    }
  })

  test('en 1936, las jaulas al pie de la estatua (Veloso Saad, la foto de la FAC); en 1946, en el ángulo noreste (Cilento)', () => {
    const jaulas = partes('jaulas')
    expect(jaulas.map((j) => [j.nace, j.muere ?? 0])).toEqual([[5, 6], [6, 0]])
    expect(jaulas.map((j) => j.puntos)).toEqual([JAULAS_1936, JAULAS_1946])
    const medio = ESTATUA_GUZMAN.gradas[0][0] / 2
    for (const [a, b, n] of JAULAS_1936) {
      expect(enLaPlaza([a, b])).toBe(true)
      expect(dist([a, b], PEDESTAL_M)).toBeLessThan(medio * Math.SQRT2 + 2)
      // fuera de la grada de abajo
      expect(Math.max(Math.abs(a - PEDESTAL_M[0]), Math.abs(b - PEDESTAL_M[1]))).toBeGreaterThan(medio + 0.3)
      expect(n).toBeGreaterThanOrEqual(1)
    }
    // la esquina noreste es la de la plaza: el norte (a mínima) y el este (b mínima) de su contorno
    // el vértice del contorno sobre la calle del norte que da al mercado (el segundo de la primera pieza)
    const [an, bn] = enMetros(PLAZA_1936_PX[0][1])
    expect(ESQUINA_NORESTE[0]).toBeCloseTo(an, 1)
    expect(ESQUINA_NORESTE[1]).toBeCloseTo(bn, 1)
    expect(an).toBeCloseTo(Math.min(...PLAZA_M.flat().map(([a]) => a)), 0)
    for (const [a, b] of JAULAS_1946) {
      expect(enLaPlaza([a, b])).toBe(true)
      expect(dist([a, b], ESQUINA_NORESTE)).toBeLessThan(8)
    }
  })

  test('el mesón tiene ocho frutas separadas encima de la tabla, sin una losa de fruta', () => {
    const { d } = pintar((p) => mesonDeFrutas(p))
    const centros = new Set()
    for (let i = 0; i < d.posiciones.length; i += 3) {
      const [x, y, z] = d.posiciones.slice(i, i + 3)
      if (y > 1) centros.add(`${x.toFixed(2)},${z.toFixed(2)}`)
    }
    expect(centros.size).toBe(8)
  })

  test('los objetos chicos se apoyan sobre el suelo dibujado y son pocos triángulos', () => {
    for (const dibujar of [(p) => mesonDeFrutas(p), (p) => jaula(p)]) {
      const { ys, apoyos, triangulos } = pintar((p) => dibujar(sobreElSuelo(p, 3, 4)))
      expect(Math.min(...ys)).toBeCloseTo(ALTO_SUELO_M, 6)
      expect(new Set(apoyos)).toEqual(new Set([APOYO.RASANTE]))
      // Jaula abierta: 56; mesón: dos cajas y ocho frutas (216).
      expect(triangulos).toBeLessThanOrEqual(216)
    }
  })

  test('el hito sigue siendo válido y todo lo nuevo suma menos de 4.000 triángulos', () => {
    expect(validarHitos([plazaVenezolano], PLANO)).toEqual([])
    const sin = { ...plazaVenezolano, partes: plazaVenezolano.partes.filter((p) => !['estatuaDePie', 'mesones', 'jaulas'].includes(p.tipo)) }
    const coords = crearCoords(PLANO)
    const con = construirHitos([plazaVenezolano], coords).indices.length / 3
    const antes = construirHitos([sin], coords).indices.length / 3
    expect(con - antes).toBeGreaterThan(0)
    expect(con - antes).toBeLessThan(4000)
    expect(HITOS.find((h) => h.id === 'plaza-venezolano')).toBe(plazaVenezolano)
  })
})

describe('la ficha y las fechas de la estatua (#639)', () => {
  const { textos, dudas } = FICHAS['plaza-venezolano']
  const texto = (e) => textos.filter(([desde]) => desde <= e).at(-1)[1]

  test('la reposición se fecha con el decreto de Crespo (6-10-1893, inauguración fijada para el 5-7-1894), no el 24-7-1893', () => {
    const todo = [...textos.map(([, t]) => t), dudas, plazaVenezolano.fuente, ...plazaVenezolano.verificar].join(' ')
    expect(todo).not.toMatch(/24 de julio de 1893|24-7-1893/)
    expect(texto(3)).toMatch(/6 de octubre de 1893/)
    expect(texto(3)).toMatch(/5 de julio de 1894/)
    expect(plazaVenezolano.fuente).toMatch(/cidep\.online\/files\/recopilacion\/tomo-17-1893-1894\.pdf#page=124/)
    expect(plazaVenezolano.fuente).toMatch(/cidep\.online\/files\/recopilacion\/tomo-10-1882-1883\.pdf#page=21/)
  })

  test('desde 1936 dice que ves la estatua de pie, los mesones y las jaulas, y en 1946 que sigue en pie', () => {
    expect(texto(5)).toMatch(/de pie/)
    expect(texto(5)).toMatch(/jaulas/)
    expect(texto(6)).toMatch(/1946/)
    expect(texto(6)).toMatch(/noreste/)
    expect(dudas).toMatch(/medidas[^.]*foto/)
  })
})

describe('a pie, la estatua y los mesones chocan; la plaza alrededor se camina (#639)', () => {
  test('plantasParaCaminar trae, en 1936 y 1946, la grada de la estatua y cada mesón como plantas que no se caminan', async () => {
    const { hitosConPlanta: soloHitos, plantasParaCaminar: hitosConPlanta } = await import('../../src/hitos/plantas.js')
    // el pipeline de datos (hitosConPlanta) no las ve: no son recintos ni abren o reservan nada
    expect(soloHitos().filter((h) => h.id === 'plaza-venezolano' && !h.transitable)).toEqual([])
    const { PEDESTAL_1936_PX } = await import('../../src/hitos/datos/plaza-venezolano.js')
    const { puntoEnPoligono } = await import('../../src/hitos/suprimir.js')
    const { MESONES, ESTATUA_GUZMAN } = await import('../../src/hitos/datos/plaza-venezolano-mercado.js')
    const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)
    for (const e of [5, 6]) {
      const solidas = hitosConPlanta().filter((h) => h.id === 'plaza-venezolano' && enPie(h, e) && !h.transitable)
      const plantas = solidas.flatMap((h) => h.planta)
      expect(plantas.some((p) => puntoEnPoligono(PEDESTAL_1936_PX, p)), `en ${e}`).toBe(true)
      expect(plantas).toHaveLength(1 + MESONES.length + 1) // y la basa del reloj de sol (plaza-venezolano-reloj.test.js)
      for (const h of solidas) expect(h.suprime).toEqual([])
      // la grada de abajo: unos 6 × 6 m (0,5 m de píxel)
      const grada = plantas.find((p) => puntoEnPoligono(PEDESTAL_1936_PX, p))
      const lado = Math.hypot(grada[1][0] - grada[0][0], grada[1][1] - grada[0][1]) * 0.5
      expect(lado).toBeCloseTo(ESTATUA_GUZMAN.gradas[0][0], 5)
    }
    // en 1911 chocan la estatua y el reloj de sol (los mesones son de 1936)
    const de1911 = hitosConPlanta().filter((h) => h.id === 'plaza-venezolano' && enPie(h, 4) && !h.transitable).flatMap((h) => h.planta)
    expect(de1911).toHaveLength(2)
    expect(de1911.filter((p) => puntoEnPoligono(PEDESTAL_1936_PX, p))).toHaveLength(1)
    // en 1889, la baranda en ocho tramos, la pila (plaza-venezolano-1889.test.js) y el reloj, y nada de la estatua
    const de1889 = hitosConPlanta().filter((h) => h.id === 'plaza-venezolano' && enPie(h, 3) && !h.transitable).flatMap((h) => h.planta)
    expect(de1889).toHaveLength(10)
    expect(de1889.some((p) => puntoEnPoligono(PEDESTAL_1936_PX, p))).toBe(false)
  })
})

