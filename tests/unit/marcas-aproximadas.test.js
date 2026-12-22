import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { marcasDelMapa } from '../../src/marcas-del-mapa.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { calcularMarcas, vivaEn } from '../../src/marcas.js'
import { AÑOS_DE_EPOCA, contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { APROXIMADAS } from '../../src/marcas-aproximadas.js'
import { aproximadasDeLimites, codigoDeAproximadas } from '../../src/marcas-aproximadas-lib.js'
import { marcasAproximadasVite } from '../../tools/rendimiento/marcas-aproximadas-vite.mjs'

/**
 * #979: el rótulo cuyo punto no señala un edificio dibujado se ve distinto y lo dice. La lista sale de los límites R9
 * de `specs/reglas/limites-<año>.json`, por par marca-época: no hay otra escrita a mano.
 */
const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
const limitesDe = (año) => JSON.parse(readFileSync(new URL(`../../specs/reglas/limites-${año}.json`, import.meta.url), 'utf8')).marcas
const PARES = AÑOS_DE_EPOCA.slice(1).flatMap((año, i) => limitesDe(año).filter((l) => l.regla === 'R9')
  .map((l) => ({ id: l.elemento, epoca: i + 1, tipo: l.tipo })))
const marcas = marcasDelMapa({ hitos: HITOS, coords })
const marca = (id) => marcas.find((m) => m.id === id)
const ficha = (id, epoca) => contenidoDeFicha({ marca: marca(id), ficha: FICHAS[id], epoca })

describe('la lista sale de los límites R9', () => {
  test('cada par marca-época con límite, y ninguno más', () => {
    const pares = Object.entries(APROXIMADAS).flatMap(([id, porEpoca]) => Object.keys(porEpoca).map((e) => `${id}/${e}`))
    expect(PARES.length).toBeGreaterThan(0)
    expect(pares.sort()).toEqual(PARES.map((p) => `${p.id}/${p.epoca}`).sort())
  })

  test('distingue el edificio que no se dibuja del que se dibuja en otro punto', () => {
    const r9 = (elemento, tipo) => ({ regla: 'R9', elemento, tipo })
    const pares = aproximadasDeLimites({
      1772: [r9('a', 'hito pendiente'), r9('b', 'punto fuera del antecedente'), { regla: 'R7', elemento: 'c', tipo: 'otro' }],
      1889: [r9('a', 'solar vacío')],
    })
    expect(pares).toEqual({
      a: { 1: expect.stringMatching(/^Ubicación aproximada: en 1772 no dibujamos/), 3: expect.stringMatching(/^Ubicación aproximada: en 1889 no dibujamos/) },
      b: { 1: expect.stringMatching(/^Ubicación aproximada: en 1772 el edificio está dibujado cerca/) },
    })
  })

  test('un tipo o un año que no conoce detiene el build, en vez de callar el aviso', () => {
    expect(() => aproximadasDeLimites({ 1772: [{ regla: 'R9', elemento: 'a', tipo: 'nuevo' }] })).toThrow(/a.*nuevo/)
    expect(() => aproximadasDeLimites({ 1800: [{ regla: 'R9', elemento: 'a', tipo: 'hito pendiente' }] })).toThrow(/1800/)
  })

  test('el build lleva la misma lista ya calculada, sin la prosa de los límites', async () => {
    const plugin = marcasAproximadasVite()
    const codigo = plugin.load(new URL('../../src/marcas-aproximadas.js', import.meta.url).pathname)
    expect(plugin.load('/otro.js')).toBeNull()
    expect(codigo).toBe(codigoDeAproximadas(APROXIMADAS))
    expect((await import(`data:text/javascript,${encodeURIComponent(codigo)}`)).APROXIMADAS).toEqual(APROXIMADAS)
    expect(codigo).not.toMatch(/evidencia|motivo/)
  })
})

describe('el aviso vale por época', () => {
  const vista = { ancho: 1000, alto: 1000 }
  // cenital y ortográfica, 1 km de lado: x del mundo → x de la pantalla; la altura no mueve el punto
  const matriz = [1 / 500, 0, 0, 0, 0, 0, 0.001, 0, 0, -1 / 500, 0, 0, 0, 0, 0, 1]
  const enEpoca = (id, e) => calcularMarcas([marca(id)], {
    epoca: { de: e, a: e, ola: 9000, ancho: 260 }, matriz, vista, dist: 700, medir: () => ({ ancho: 50, alto: 20 }),
  }).visibles[0]

  test('La Merced es aproximada en 1772 y 1843, y no desde 1889, cuando su templo está dibujado', () => {
    expect([1, 2, 3, 5].map((e) => Boolean(enEpoca('las-mercedes', e).aproximada))).toEqual([true, true, false, false])
    expect(enEpoca('catedral', 1).aproximada).toBeUndefined()
  })

  test('sin edificio, el punto no flota a la altura del que se levantó después', () => {
    const alturas = [1, 3].map((e) => {
      let y = null
      calcularMarcas([marca('las-mercedes')], {
        epoca: { de: e, a: e, ola: 9000, ancho: 260 }, vista, dist: 700, medir: () => ({ ancho: 50, alto: 20 }),
        // la pantalla «y» lee la altura del mundo
        matriz: [1 / 500, 0, 0, 0, 0, 1 / 500, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        altura: () => 0,
      }).visibles.forEach((v) => { y = (1 - v.y / 500) * 500 })
      return Math.round(y)
    })
    expect(alturas[0]).toBe(5)
    expect(alturas[1]).toBe(22)
  })

  test('la ficha lo dice con palabras en la época en que vale', () => {
    for (const { id, epoca } of PARES) expect(ficha(id, epoca).aproximada, `${id} ${epoca}`).toMatch(new RegExp(`^Ubicación aproximada: en ${AÑOS_DE_EPOCA[epoca]} `))
    expect(ficha('las-mercedes', 1).aproximada).toMatch(/no dibujamos el edificio/)
    expect(ficha('las-mercedes', 3).aproximada).toBeUndefined()
    expect(ficha('catedral', 1).aproximada).toBeUndefined()
  })

  test('una marca que ya no figura en la época no lleva el aviso', () => {
    for (const { id, epoca } of PARES) expect(vivaEn(marca(id), epoca), `${id} ${epoca}`).toBe(true)
  })
})

describe('los puntos que caían en la calle', () => {
  const sobreLaPlanta = (id, e) => hitosConPlanta().filter((p) => p.id === id && p.nace <= e && (!p.muere || p.muere > e))
    .some((p) => p.planta.some((poligono) => puntoEnPoligono([marca(id).px, marca(id).py], poligono)))

  test('la casa de los Tovar lleva el punto sobre su tejado en todas sus épocas', () => {
    for (let e = 1; e <= 6; e++) expect(sobreLaPlanta('casas-primeras-letras', e), AÑOS_DE_EPOCA[e]).toBe(true)
  })

  test('La Merced lleva el punto dentro de su templo desde 1889, y en 1772 fuera de la calle', () => {
    for (let e = 3; e <= 6; e++) expect(sobreLaPlanta('las-mercedes', e), AÑOS_DE_EPOCA[e]).toBe(true)
    // los ejes de las calles de 1772 que pasan por el lugar (tools/geo/referencias/1772-calles-1936.json)
    const { tramos } = JSON.parse(readFileSync(new URL('../../tools/geo/referencias/1772-calles-1936.json', import.meta.url), 'utf8'))
    const m = marca('las-mercedes')
    const alSegmento = ([ax, ay], [bx, by]) => {
      const [dx, dy] = [bx - ax, by - ay]
      const t = Math.min(1, Math.max(0, ((m.px - ax) * dx + (m.py - ay) * dy) / (dx * dx + dy * dy || 1)))
      return Math.hypot(m.px - ax - t * dx, m.py - ay - t * dy) * 0.5
    }
    const distancia = Math.min(...tramos.filter((t) => t.medible).flatMap(({ puntos }) => puntos.slice(1).map((b, k) => alSegmento(puntos[k], b))))
    expect(distancia).toBeGreaterThan(5)
  })
})
