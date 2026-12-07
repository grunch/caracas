// #639: el reloj de sol de San Jacinto («el reloj de piedra»), de 1843 a 1946. La forma, de la foto del original junto
// al alero del mercado de hierro (Haiman El Troudi, 2024): basa prismática alta, fuste cilíndrico liso con anillo,
// capitel con cornisa saliente, media esfera y el disco del cuadrante con su gnomon; unos 4–4,5 m de alto y un fuste de
// 0,6–0,7 m, estimados por la foto. El lugar: siempre en la plaza de cada época (regla del dueño, #656), del lado más
// cercano a donde lo ponen las fuentes: la esquina del mercado desde 1866 (Capriles) y, en los años treinta y cuarenta,
// el extremo oeste del frente del mercado (Moya Martínez, Caracas ayer).
import { describe, test, expect } from 'vitest'
import {
  plazaVenezolano, MARCO_VENEZOLANO, CUADRO_VENEZOLANO_PX, PLAZA_1936_PX, PLAZA_1889_PX, RELOJ_POR_EPOCA,
} from '../../src/hitos/datos/plaza-venezolano.js'
import { RELOJ_DE_SOL, altoDelReloj, chocanDelReloj } from '../../src/hitos/datos/plaza-venezolano-reloj.js'
import { JAULAS_1936, JAULAS_1946 } from '../../src/hitos/datos/plaza-venezolano-mercado.js'
import { RECINTO_MERCADO_1936, MERCADO_1936, SOLAR_1889_PX, CUADRA_MESTRE, enSolar } from '../../src/hitos/datos/san-jacinto.js'
import { aMetrosDelMarco } from '../../src/hitos/datos/trazado-suelo.js'
import { relojDeSol } from '../../src/hitos/reloj-de-sol.js'
import { PARTES } from '../../src/hitos/partes.js'
import { crearLienzo, matrizDeMarco, APOYO } from '../../src/hitos/lienzo.js'
import { Vector3 } from 'three'
import { plantasParaCaminar, hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono, seSolapan } from '../../src/hitos/suprimir.js'
import { FICHAS } from '../../src/fichas-datos.js'

const enMetros = aMetrosDelMarco(MARCO_VENEZOLANO)
const vivas = (p, e) => (p.nace ?? 0) <= e && (!p.muere || p.muere > e)
// las partes del reloj vivas en la época `e`, con el píxel de su lugar (RELOJ_POR_EPOCA)
const relojes = (e) => plazaVenezolano.partes.filter((p) => p.tipo === 'relojDeSol' && vivas(p, e))
  .map((p) => ({ ...p, px: RELOJ_POR_EPOCA.find((r) => r.nace === p.nace).px }))
const dist = ([a0, b0], [a1, b1]) => Math.hypot(a1 - a0, b1 - b0)
const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)
const piezas = (e) => plantasParaCaminar().filter((h) => h.id === 'plaza-venezolano' && enPie(h, e) && !h.transitable).flatMap((h) => h.planta)
const chocaEn = (e, px) => piezas(e).some((q) => puntoEnPoligono(px, q))

function pintar(dibujar) {
  const lienzo = crearLienzo()
  dibujar(lienzo.hito({ origen: { x: 0, z: 0 } }))
  const d = lienzo.datos()
  const ys = Array.from({ length: d.posiciones.length / 3 }, (_, i) => d.posiciones[3 * i + 1])
  return { ys, vertices: lienzo.vertices, sano: d.posiciones.every(Number.isFinite) && d.normales.every(Number.isFinite) }
}

describe('la forma del reloj de sol sale de la foto del original (#639)', () => {
  test('mide unos 4–4,5 m de alto, con un fuste de 0,6–0,7 m de diámetro', () => {
    expect(altoDelReloj(RELOJ_DE_SOL)).toBeGreaterThanOrEqual(4)
    expect(altoDelReloj(RELOJ_DE_SOL)).toBeLessThanOrEqual(4.5)
    expect(2 * RELOJ_DE_SOL.fuste.radio).toBeGreaterThanOrEqual(0.6)
    expect(2 * RELOJ_DE_SOL.fuste.radio).toBeLessThanOrEqual(0.7)
  })

  test('de abajo arriba: la basa más ancha que el fuste, la cornisa la que más sale, y el disco encima de la media esfera', () => {
    const { basa, fuste, cornisa, esfera, disco } = RELOJ_DE_SOL
    expect(basa.lado).toBeGreaterThan(2 * fuste.radio)
    expect(cornisa.radio).toBeGreaterThan(basa.lado / 2)
    expect(esfera.radio).toBeLessThan(cornisa.radio)
    expect(disco.radio).toBeGreaterThan(esfera.radio * 0.6)
  })

  test('se dibuja sano, de bajo el suelo a su alto, y la pieza está registrada', () => {
    const { ys, vertices, sano } = pintar((p) => relojDeSol(p, RELOJ_DE_SOL))
    expect(sano).toBe(true)
    expect(vertices).toBeGreaterThan(100)
    // la basa sigue bajo el suelo: en la acera de 1911–1946 no hay losa debajo, y sin esto queda en el aire los 0,27 m
    // de la losa y del levante (revisión de CodeRabbit); bajo la losa de la plaza queda tapada
    expect(RELOJ_DE_SOL.basa.hundido).toBeGreaterThanOrEqual(0.4)
    expect(Math.min(...ys)).toBeCloseTo(-RELOJ_DE_SOL.basa.hundido, 5)
    expect(Math.max(...ys)).toBeGreaterThan(altoDelReloj(RELOJ_DE_SOL) - 0.1)
    expect(Math.max(...ys)).toBeLessThan(altoDelReloj(RELOJ_DE_SOL) + 0.1)
    expect(typeof PARTES.relojDeSol).toBe('function')
  })
})

describe('el reloj de sol está de 1843 a 1946, y en cada época donde lo ponen las fuentes (#639)', () => {
  test('no está en 1578 ni en 1772 (es de 1802 o 1803); hay uno solo en cada época de 1843 a 1946', () => {
    expect(relojes(0)).toEqual([])
    expect(relojes(1)).toEqual([])
    for (const e of [2, 3, 4, 5, 6]) expect(relojes(e), `época ${e}`).toHaveLength(1)
    expect(RELOJ_POR_EPOCA.map(({ nace, muere }) => [nace, muere])).toEqual([[2, 3], [3, 4], [4, undefined]])
  })

  test('1843: en la plazuela, dentro del cuadro de la plaza', () => {
    const [r] = relojes(2)
    const cuadro = CUADRO_VENEZOLANO_PX.map(enMetros)
    expect(puntoEnPoligono([r.a, r.b], cuadro)).toBe(true)
    expect(dist([r.a, r.b], [0, 0])).toBeLessThan(1)
  })

  test('1889: dentro de la plaza B, junto a la baranda oriental, del lado de la esquina noroeste del solar del mercado', () => {
    const [r] = relojes(3)
    const [aEsquina, bEsquina] = enMetros(enSolar(CUADRA_MESTRE.solar.oeste[1], CUADRA_MESTRE.solar.sur[0]))
    const bBaranda = Math.min(...PLAZA_1889_PX.map((p) => enMetros(p)[1])) // la baranda oriental (b menor: al este)
    // a la altura del frente norte del solar y a menos de 3 m de la baranda, por dentro
    expect(Math.abs(r.a - aEsquina)).toBeLessThan(3)
    expect(r.b).toBeGreaterThan(bBaranda)
    expect(r.b - bBaranda).toBeLessThan(3)
    expect(r.b).toBeGreaterThan(bEsquina) // al oeste del solar: del lado de la plaza
  })

  test('1911–1946: dentro de la plaza, en su esquina con el frente del mercado, donde terminaba el frente (Moya)', () => {
    const [r] = relojes(5)
    expect(relojes(4)[0]).toEqual(r)
    expect(relojes(6)[0]).toEqual(r)
    const esquina = enMetros(MERCADO_1936.esquinaPx)
    expect(dist([r.a, r.b], esquina)).toBeLessThan(3)
    expect(r.b).toBeGreaterThan(esquina[1]) // al oeste de la pared del mercado: en la plaza
  })
  test('la cara del cuadrante mira al sur verdadero en el mundo (el plano tiene el norte arriba; revisión de Codex)', () => {
    // el marco del hito al mundo, con la misma matriz que usa el lienzo: el sur del plano es +z del mundo
    const matriz = matrizDeMarco({ x: 0, z: 0 }, MARCO_VENEZOLANO.eje)
    for (const e of [2, 3, 5]) {
      const [{ mira: [da, db] }] = relojes(e)
      const enElMundo = new Vector3(da, 0, db).transformDirection(matriz)
      expect(enElMundo.z, `época ${e}`).toBeGreaterThan(0.999)
      expect(Math.abs(enElMundo.x), `época ${e}`).toBeLessThan(0.01)
    }
  })
})

// La regla del dueño (#656): el reloj siempre está en la plaza de su época, del lado más cercano al lugar documentado;
// nunca sobre la calzada, dentro del mercado o del solar, ni sobre lo que choca en la plaza ni en una entrada de la baranda.
describe('el reloj de sol está siempre dentro de la plaza de su época (#656)', () => {
  const LADO = 1 // la huella que choca a pie (la basa mide 0,9 m entre caras)
  const huella = ({ a, b }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sa, sb]) => [a + (sa * LADO) / 2, b + (sb * LADO) / 2])
  const enMetrosTodo = (poligonos) => poligonos.map((q) => q.map(enMetros))
  const plazaDe = (e) => enMetrosTodo(e === 2 ? [CUADRO_VENEZOLANO_PX] : e === 3 ? [PLAZA_1889_PX] : PLAZA_1936_PX)
  const propias = new Set(chocanDelReloj(MARCO_VENEZOLANO).flatMap((c) => c.poligonos).map((q) => JSON.stringify(q)))
  const otrasQueChocan = (e) => enMetrosTodo(plazaVenezolano.chocanPorEpoca.filter((c) => vivas(c, e))
    .flatMap((c) => c.poligonos).filter((q) => !propias.has(JSON.stringify(q))))

  test.each([2, 3, 4, 5, 6])('época %i: toda la basa queda dentro de la plaza (y así fuera de las calzadas)', (e) => {
    const [r] = relojes(e)
    const plaza = plazaDe(e)
    for (const v of huella(r)) expect(plaza.some((q) => puntoEnPoligono(v, q)), `época ${e}, vértice ${v}`).toBe(true)
  })

  test.each([3, 4, 5, 6])('época %i: fuera del mercado (el solar 23 en 1889, el recinto de 1936 después)', (e) => {
    const [r] = relojes(e)
    const mercado = enMetrosTodo(e === 3 ? [SOLAR_1889_PX] : RECINTO_MERCADO_1936)
    for (const q of mercado) expect(seSolapan(huella(r), q), `época ${e}`).toBe(false)
  })

  test.each([2, 3, 4, 5, 6])('época %i: no pisa la baranda, la pila, el pedestal ni los mesones', (e) => {
    const [r] = relojes(e)
    for (const q of otrasQueChocan(e)) expect(seSolapan(huella(r), q), `época ${e}`).toBe(false)
  })

  test('1889: lejos de las entradas, en el medio de cada lado de la baranda', () => {
    const [r] = relojes(3)
    const esquinas = PLAZA_1889_PX.map(enMetros)
    const medios = esquinas.map((p, i) => p.map((v, k) => (v + esquinas[(i + 1) % 4][k]) / 2))
    for (const m of medios) expect(dist([r.a, r.b], m)).toBeGreaterThan(3) // media entrada (1,5) + media basa + 1 m
  })

  test('1936 y 1946: no pisa las jaulas de los pajareros', () => {
    for (const [e, jaulas] of [[5, JAULAS_1936], [6, JAULAS_1946]]) {
      const [r] = relojes(e)
      for (const [a, b] of jaulas) expect(dist([r.a, r.b], [a, b]), `época ${e}`).toBeGreaterThan(1.2)
    }
  })
})

describe('el reloj se apoya en lo que tiene debajo (#639)', () => {
  // el apoyo de cada vértice (aHito.w): sobre la terraza del hito o sobre el suelo dibujado bajo su punto
  const apoyos = (parte) => {
    const lienzo = crearLienzo()
    PARTES.relojDeSol(lienzo.hito({ origen: { x: 0, z: 0 } }), parte)
    const { hitos } = lienzo.datos()
    return new Set(Array.from({ length: hitos.length / 4 }, (_, i) => hitos[4 * i + 3]))
  }

  test('1843: sobre la terraza de la plaza, no sobre el terreno, que en la cuesta queda debajo de ella', () => {
    const [r] = relojes(2)
    expect(r.sobre).toBe('terraza')
    expect(apoyos(r).has(APOYO.RASANTE)).toBe(false)
  })

  test('1889 y 1911–1946: sobre el suelo dibujado bajo su punto (la capa de tierra de la plaza)', () => {
    for (const e of [3, 5]) {
      const [r] = relojes(e)
      expect(r.sobre, `época ${e}`).toBeUndefined()
      expect([...apoyos(r)], `época ${e}`).toEqual([APOYO.RASANTE])
    }
  })
})

describe('a pie, la basa del reloj choca y lo de alrededor se camina (#639)', () => {
  test('choca en su época y en su lugar; no en las otras', () => {
    for (const { nace, muere, px } of RELOJ_POR_EPOCA) {
      for (let e = 0; e <= 6; e++) expect(chocaEn(e, px), `época ${e}, el de ${nace}–${muere}`).toBe(e >= nace && (!muere || e < muere))
    }
    const [r] = relojes(5)
    expect(chocaEn(5, [r.px[0] + 3, r.px[1]])).toBe(false) // a 1,5 m se camina
  })

  test('no va en hitosConPlanta: el pipeline de datos no lo toma por recinto', () => {
    const [r] = relojes(2)
    const conPlanta = hitosConPlanta().filter((h) => h.id === 'plaza-venezolano' && enPie(h, 2) && !h.transitable)
    expect(conPlanta.flatMap((h) => h.planta).some((q) => puntoEnPoligono(r.px, q))).toBe(false)
  })
})

describe('la ficha y las fuentes del reloj (#639)', () => {
  const ficha = FICHAS['plaza-venezolano']
  const texto = (e) => new Map(ficha.textos).get(e)

  test('las fichas de 1843 y de la época del mercado dicen dónde ves el reloj y según quién', () => {
    expect(texto(2)).toMatch(/reloj de sol/)
    expect(texto(2)).toMatch(/ves/)
    expect(texto(5)).toMatch(/reloj de piedra/i)
    expect(texto(5)).toMatch(/Moya/)
    expect(ficha.dudas).not.toMatch(/reloj de sol[^.]*no se dibuja/)
    expect(ficha.dudas).toMatch(/reloj[^.]*(estima|estimad)/)
  })

  test('el hito cita la foto, Esteva-Grillet, Caracas ayer y Moya, y declara lo supuesto', () => {
    expect(plazaVenezolano.fuente).toMatch(/https:\/\/haimaneltroudi\.com\/plaza-el-venezolano-un-espacio-caraqueno-con-mucha-historia\//)
    expect(plazaVenezolano.fuente).toMatch(/https:\/\/tropicoabsoluto\.com\/2025\/03\/19\/estropicios-en-san-jacinto\//)
    expect(plazaVenezolano.fuente).toMatch(/LIBROS-DE-CARACAS1-comprimido\.pdf#page=20/)
    expect(plazaVenezolano.fuente).toMatch(/Moya Martínez/)
    const verificar = plazaVenezolano.verificar.join(' ')
    expect(verificar).not.toMatch(/el reloj de sol no se dibujan/)
    expect(verificar).toMatch(/El reloj de sol va de 1843 a 1946/)
    expect(verificar).toMatch(/medidas[^.]*estimadas por la foto/)
    expect(verificar).toMatch(/1866/)
  })
})
