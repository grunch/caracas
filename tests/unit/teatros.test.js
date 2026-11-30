import { describe, test, expect } from 'vitest'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { teatroNacional, TEATRO_NACIONAL } from '../../src/hitos/datos/teatro-nacional.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const EPOCAS = [1, 2, 3, 4, 5, 6]
// los límites de las manzanas del mapa, iguales en los informes de retiro de las seis épocas
const MANZANA_NACIONAL = [[8840, 8015], [8646, 7979], [8698, 7720], [8889, 7760]] // U1772-0077
const MANZANA_CARACAS = [[9391, 6529], [9143, 6484], [9196, 6238], [9442, 6278]] // U1772-0096
const MANZANA_PRINCIPAL = [[8874, 6710], [8636, 6662], [8688, 6417], [8930, 6464]] // U1772-0205
// el recuadro rayado «Teatro Nacional» leído en el plano de 1936: noroeste, noreste, sureste, suroeste
const RECUADRO_1936 = [[8743, 7929], [8837, 7950], [8827, 7999], [8732, 7978]]

const area = (ps) => Math.abs(ps.reduce((s, [x, y], i) => { const [x2, y2] = ps[(i + 1) % ps.length]; return s + x * y2 - x2 * y }, 0)) / 2
const m2 = (poligonos) => poligonos.reduce((s, p) => s + area(p), 0) * PLANO.metro ** 2
const lado = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * PLANO.metro
const estaEnPie = (h, e) => h.nace <= e && (!h.muere || h.muere > e)

describe('Los teatros Nacional, Caracas y Principal (#256)', () => {
  const datos = construirHitos(HITOS, coords)
  const h = teatroNacional
  function vertices(epoca) {
    const { desde, hasta } = datos.rangos.find((r) => r.id === h.id)
    const vs = []
    for (let i = desde; i < hasta; i++) {
      const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
      if (nace > epoca || (muere && muere <= epoca)) continue
      vs.push({ x: datos.posiciones[i * 3], y: datos.posiciones[i * 3 + 1], z: datos.posiciones[i * 3 + 2] })
    }
    return vs
  }

  describe('el Teatro Nacional (desde 1911)', () => {
    test('está en HITOS, pasa la validación y solo tiene geometría desde 1911, igual en las tres épocas', () => {
      expect(HITOS).toContain(h)
      expect(validarHitos([h], PLANO)).toEqual([])
      expect(EPOCAS.map((e) => estaEnPie(h, e))).toEqual([false, false, false, true, true, true])
      for (const e of EPOCAS) expect(vertices(e).length > 0, `${e}`).toBe(estaEnPie(h, e))
      expect(vertices(5)).toEqual(vertices(4))
      expect(vertices(6)).toEqual(vertices(4))
      expect(h.partes.every((p) => p.nace === undefined && p.muere === undefined)).toBe(true)
    })

    test('la planta es el recuadro del plano de 1936: cada esquina a menos de 1,5 m de la leída', () => {
      expect(TEATRO_NACIONAL).toMatchObject({ largo: 48.4, ancho: 25, patio: 15, niveles: 3 })
      expect(h.planta).toHaveLength(1)
      expect(m2(h.planta)).toBeCloseTo(48.4 * 25, 0)
      for (const p of RECUADRO_1936) expect(Math.min(...h.planta[0].map((q) => lado(p, q))), `${p}`).toBeLessThan(1.5)
    })

    test('ni el teatro ni su reserva se salen de la manzana del mapa', () => {
      for (const p of [...h.planta, ...h.suprime].flat()) expect(puntoEnPoligono(p, MANZANA_NACIONAL), `${p}`).toBe(true)
      const zonas = zonasDeSupresion([h])
      expect(zonas.every((z) => z.desde === 4 && z.hasta === 0 && z.solarCompleto)).toBe(true)
      // la reserva es el recuadro más el atrio del este y la franja hasta la calle del sur
      expect(m2(h.suprime)).toBeCloseTo((48.4 + 7.4) * (25 + 6.2), 0)
      const centro = [0, 1].map((k) => h.planta[0].reduce((s, p) => s + p[k], 0) / 4)
      expect(zonas.some((z) => puntoEnPoligono(centro, z.poligono))).toBe(true)
    })

    test('la fachada mira al este: el pie de la fachada es lo más oriental de la planta y el teatro entra hacia el oeste', () => {
      const origen = coords.aMundo(h.x, h.y)
      const xs = h.planta[0].map((p) => coords.aMundo(...p).x)
      expect(Math.max(...xs)).toBeLessThan(origen.x + 3)
      expect(Math.min(...xs)).toBeLessThan(origen.x - 45)
      expect(h.eje[0]).toBeLessThan(-0.95)
      const deFrente = h.partes.filter((p) => p.mira && p.mira[0] === -1)
      expect(deFrente.map((p) => p.tipo)).toEqual(['ventanas', 'ventanas', 'remateConEscudo'])
    })

    test('la fachada del IPC: tres puertas de medio punto, tres vanos adintelados, dos pares de columnas y el escudo', () => {
      const [puertas, altos] = h.partes.filter((p) => p.tipo === 'ventanas' && p.mira[0] === -1)
      expect(puertas).toMatchObject({ n: 3, y: 0, arco: true })
      expect(altos).toMatchObject({ n: 3, arco: false })
      expect(altos.y).toBeGreaterThan(TEATRO_NACIONAL.altoNivel)
      // las cuatro columnas, de a dos a cada lado de las puertas, delante de la fachada y sin más vanos que los seis
      const columnas = h.partes.filter((p) => p.tipo === 'cuerpo' && p.largo < 1)
      expect(columnas.map((p) => p.b)).toEqual([-6.9, -5.5, 5.5, 6.9])
      expect(columnas.every((p) => p.a < 0 && p.alto === 2 * TEATRO_NACIONAL.altoNivel)).toBe(true)
      expect(Math.abs(columnas[1].b)).toBeGreaterThan(puertas.largo / 2)
      expect(h.partes.filter((p) => p.tipo === 'portico')).toEqual([])
      expect(h.partes.find((p) => p.tipo === 'remateConEscudo').h).toBe(2 * TEATRO_NACIONAL.altoNivel)
    })

    test('tres cuerpos en dos volúmenes: el vestíbulo de dos pisos y azotea, y la sala de tres niveles con su cubierta', () => {
      const [vestibulo, sala] = h.partes.filter((p) => p.tipo === 'cuerpo' && p.largo > 1)
      expect(vestibulo).toMatchObject({ techo: 'plano', alto: 2 * TEATRO_NACIONAL.altoNivel })
      expect(sala.alto).toBe(3 * TEATRO_NACIONAL.altoNivel)
      expect(sala.largo).toBeGreaterThan(TEATRO_NACIONAL.patio + 10) // el patio de 15 m, con el escenario detrás
      expect(vestibulo.ancho + sala.largo).toBeCloseTo(TEATRO_NACIONAL.largo, 5)
      // lo más alto detrás del frente es la cumbrera de la sala (sobre el frente asoma el asta del remate)
      const frente = coords.aMundo(h.x, h.y).x
      const cima = vertices(4).filter((v) => v.x < frente - TEATRO_NACIONAL.vestibulo - 1).reduce((c, v) => (!c || v.y > c.y ? v : c), null)
      expect(cima.y).toBeGreaterThan(sala.alto + sala.altoTecho - 0.5)
      expect(cima.y).toBeLessThan(sala.alto + sala.altoTecho + 0.5)
    })

    test('llega a hitosConPlanta con su vida', () => {
      expect(hitosConPlanta().filter((p) => p.id === h.id).map((p) => [p.nace, p.muere])).toEqual([[4, 0]])
    })

    test('trae sus fuentes con enlace, declara la cita de segunda mano y lo que no está medido ni probado', () => {
      expect(h.fuente).toMatch(/IPC, citado por IAM Venezuela \(https:\/\/iamvenezuela\.org\/2015\/08\/teatro-nacional\/\)/)
      expect(h.fuente).toMatch(/guiaccs\.com\/obras\/teatro-nacional/)
      expect(h.verificar[0]).toMatch(/^Alturas sin fuente: ninguna está medida/)
      expect(h.verificar.join(' ')).toMatch(/Hacia dónde mira la fachada no lo dice ninguna fuente escrita/)
      expect(h.verificar.join(' ')).toMatch(/Que la fachada sea la de 1905 no está probado/)
      expect(h.verificar.join(' ')).toMatch(/marquesina/)
    })
  })

  describe('las marcas y las fichas', () => {
    const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    const marca = (id) => marcas.find((x) => x.id === id)
    const punto = (m) => [m.px, m.py]

    test('la marca del Nacional apunta al hito, cae sobre el edificio y nace en 1911', () => {
      const m = marca('teatro-nacional')
      expect([m.hito, m.nace]).toEqual(['teatro-nacional', 4])
      expect(puntoEnPoligono(punto(m), teatroNacional.planta[0])).toBe(true)
    })

    // Desde #256 + la reseña del Diario de Avisos de 1854 (ver tests/unit/teatro-caracas.test.js), el teatro SÍ
    // tiene hito: su alzado lo publicó la prensa tres días después de la inauguración.
    test('el Teatro Caracas tiene marca y hito en 1889 y 1911: abrió en 1854 y ardió en 1919', () => {
      const m = marca('teatro-caracas')
      expect([m.hito, m.nace, m.muere]).toEqual(['teatro-caracas', 3, 5])
      expect(HITOS.some((x) => x.id === 'teatro-caracas')).toBe(true)
      expect(EPOCAS.map((e) => Boolean(vivaEn(m, e)))).toEqual([false, false, true, true, false, false]) // ni en 1936 ni en 1946
      expect(puntoEnPoligono(punto(m), MANZANA_CARACAS)).toBe(true)
      expect(m.fuente).toMatch(/1-4-1919/)
      // lo que sigue sin saberse: cómo quedó el teatro después del derrumbe de 1857 y de la reforma de 1884
      expect(m.dudas).toMatch(/1857/)
    })

    test('el Teatro Principal es una marca nueva desde 1936, en el ángulo noroeste de la esquina y sin hito', () => {
      const m = marca('teatro-principal')
      expect([m.hito, m.nace, nombreEn(m, 5).nombre]).toEqual([null, 5, 'Teatro Principal'])
      expect(HITOS.some((x) => x.id === 'teatro-principal')).toBe(false)
      expect(puntoEnPoligono(punto(m), MANZANA_PRINCIPAL)).toBe(true)
      // a menos de 20 m de la esquina sureste de su manzana, que es la esquina Principal
      expect(lado(punto(m), MANZANA_PRINCIPAL[0])).toBeLessThan(20)
      expect(m.dudas).toMatch(/no lo rotula/)
      expect(m.dudas).toMatch(/no se dibuja/)
    })

    test('las fichas dicen en el texto de cada época qué se dibuja, qué no y de quién es cada cita', () => {
      const nacional = new Map(FICHAS['teatro-nacional'].textos)
      expect([...nacional.keys()]).toEqual([4, 5])
      expect(nacional.get(4)).toMatch(/11 de junio de 1905/)
      expect(nacional.get(4)).toMatch(/catálogo del IPC, citado por IAM Venezuela/)
      expect(nacional.get(4)).toMatch(/Ninguna altura está medida/)
      expect(FICHAS['teatro-nacional'].dudas).toMatch(/no está probado con una vista de época/)
      const caracas = new Map(FICHAS['teatro-caracas'].textos)
      expect([...caracas.keys()]).toEqual([3, 4])
      expect(caracas.get(3)).toMatch(/22 de octubre de 1854/)
      expect(caracas.get(3)).toMatch(/Landaeta Rosales \(1898\), transcrito por/)
      expect(caracas.get(3)).toMatch(/«el ingeniero Mr\. Wilson \(inglés\)/)
      expect(caracas.get(4)).toMatch(/qué se hizo después en el solar no se halló/)
      expect(nacional.get(4)).toMatch(/descripción del edificio de hoy, restaurado en 2011, no una de 1905/)
      expect(caracas.get(4)).toMatch(/1 de abril de 1919/)
      // el texto de 1889 ya no dice «no se dibuja»: cuenta la fachada que describió la prensa en 1854
      expect(caracas.get(3)).toMatch(/Mariano de Briceño/)
      expect(caracas.get(3)).toMatch(/23 pies de ancho y 30 de alto/)
      expect(FICHAS['teatro-caracas'].dudas).toMatch(/segunda mano/)
      const principal = new Map(FICHAS['teatro-principal'].textos)
      expect([...principal.keys()]).toEqual([5])
      expect(principal.get(5)).toMatch(/18 de abril de 1931/)
      expect(principal.get(5)).toMatch(/Ninguna fuente dice cuántos pisos tenía: no se dibuja/)
    })
  })
})
