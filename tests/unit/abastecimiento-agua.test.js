import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { estanqueCalvario, AGUA_ESTANQUE, CONCRETO_ESTANQUE } from '../../src/hitos/datos/estanque-calvario.js'
import { ESTANQUE_1889, ESTANQUE_1911, ESTANQUE_1936, ESTANQUE_1946 } from '../../src/hitos/datos/estanque-calvario-trazado.js'
import { PASEO_1889, PASEO_1911, PASEO_1936, PASEO_1946 } from '../../src/hitos/datos/calvario-paseo-trazado.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_AGUA } from '../../src/agua-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'

const METRO = 0.5
const pares = (anillo) => Array.from({ length: anillo.length / 2 }, (_, i) => [anillo[2 * i], anillo[2 * i + 1]])
const dentroDeAnillo = ([x, y], anillo) => {
  const p = pares(anillo)
  let c = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [p[i], p[j]]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}
const dentroDeCapa = (p, capa) => capa.some(([contorno, ...huecos]) => dentroDeAnillo(p, contorno) && !huecos.some((h) => dentroDeAnillo(p, h)))
const areaAnillo = (anillo) => Math.abs(pares(anillo).reduce((s, [x, y], i, a) => s + x * a[(i + 1) % a.length][1] - a[(i + 1) % a.length][0] * y, 0)) / 2
const areaM2 = (capa) => capa.reduce((s, [c, ...hs]) => s + areaAnillo(c) - hs.reduce((t, h) => t + areaAnillo(h), 0), 0) * METRO * METRO
/** Los puntos de una rejilla de `paso` px que caen dentro de la capa. */
const muestras = (capa, paso = 2) => {
  const todos = capa.flatMap(([c]) => pares(c))
  const [xs, ys] = [todos.map((p) => p[0]), todos.map((p) => p[1])]
  const out = []
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += paso) {
    for (let y = Math.min(...ys); y <= Math.max(...ys); y += paso) if (dentroDeCapa([x, y], capa)) out.push([x, y])
  }
  return out
}
const POR_EPOCA = { 3: [ESTANQUE_1889, PASEO_1889], 4: [ESTANQUE_1911, PASEO_1911], 5: [ESTANQUE_1936, PASEO_1936], 6: [ESTANQUE_1946, PASEO_1946] }
const dossier = JSON.parse(readFileSync(new URL('../../docs/estanque-calvario-georreferencia.json', import.meta.url), 'utf8'))

describe('el estanque del acueducto en El Calvario (#596)', () => {
  it('conserva el agua en 1889 y 1911 y la sustituye por la cubierta en 1936 y 1946 (#635)', () => {
    expect(HITOS.filter((h) => h.id === 'estanque-calvario')).toEqual([estanqueCalvario])
    expect([estanqueCalvario.nace, estanqueCalvario.muere]).toEqual([3, 0])
    expect(estanqueCalvario.planta).toEqual([])
    expect(CONCRETO_ESTANQUE).not.toBe(AGUA_ESTANQUE)
    expect(estanqueCalvario.partes.map((p) => [p.tipo, p.capa, p.color, p.nace, p.muere])).toEqual([
      ['suelo', 'agua', AGUA_ESTANQUE, 3, 4],
      ['suelo', 'agua', AGUA_ESTANQUE, 4, 5],
      ['suelo', 'cubierta', CONCRETO_ESTANQUE, 5, 6],
      ['suelo', 'cubierta', CONCRETO_ESTANQUE, 6, 0],
    ])
    for (const p of estanqueCalvario.partes) expect(p.triangulos.length).toBeGreaterThan(0)
  })

  it('nada aparece antes de la evidencia: ninguna parte vive antes de 1889, la época del primer plano que lo dibuja', () => {
    expect(Math.min(...estanqueCalvario.partes.map((p) => p.nace))).toBe(3)
    expect(estanqueCalvario.fuente).toMatch(/1876 se pone en funcionamiento/)
  })

  it('cada época lleva el contorno de su plano: ninguno se copia a otra época', () => {
    const capas = [ESTANQUE_1889, ESTANQUE_1911, ESTANQUE_1936, ESTANQUE_1946]
    const firmas = capas.map((c) => JSON.stringify(c))
    expect(new Set(firmas).size).toBe(4)
    // las áreas que dice el dossier, recalculadas desde los polígonos
    for (const [año, capa] of Object.entries({ 1889: ESTANQUE_1889, 1911: ESTANQUE_1911, 1936: ESTANQUE_1936, 1946: ESTANQUE_1946 })) {
      expect(Math.abs(areaM2(capa) - dossier.generado[año].areaM2), año).toBeLessThanOrEqual(1)
      expect(areaM2(capa), año).toBeGreaterThan(2000)
      expect(areaM2(capa), año).toBeLessThan(4500)
    }
  })

  it('no se duplica encima del paseo de su época', () => {
    for (const [epoca, [estanque, paseo]] of Object.entries(POR_EPOCA)) {
      const capasPaseo = Object.values(paseo).flat()
      const encima = muestras(estanque).filter((p) => dentroDeCapa(p, capasPaseo))
      expect(encima.length, `época ${epoca}`).toBe(0)
    }
  })

  it('el calce de 1889 y 1911 va con su residuo en el dossier', () => {
    expect(dossier.generado['1889'].calceLocal.residuosM.estanque).toBeLessThan(5)
    expect(dossier.generado['1911'].calceLocal.residuosM.estanque).toBeLessThan(5)
    expect(estanqueCalvario.verificar.join(' ')).toMatch(/15 m en 1889 y 108 m en 1911/)
  })
})

describe('la marca y la ficha del estanque (#596)', () => {
  it('está en las marcas, con su hito, y su punto cae dentro de los cuatro contornos', () => {
    expect(MARCAS.filter((m) => MARCAS_AGUA.includes(m))).toEqual([...MARCAS_AGUA])
    const [m] = MARCAS_AGUA
    expect([m.id, m.hito, m.clase]).toEqual(['estanque-calvario', 'estanque-calvario', undefined])
    for (const [estanque] of Object.values(POR_EPOCA)) expect(dentroDeCapa([m.x, m.y], estanque)).toBe(true)
  })

  it('la ficha tiene un texto por época, desde 1889, y distingue el estanque del Catuche', () => {
    const ficha = FICHAS['estanque-calvario']
    expect(ficha.textos.map(([e]) => e)).toEqual([3, 4, 5, 6])
    expect(ficha.textos[0][1]).toMatch(/Macarao/)
    expect(ficha.textos[0][1]).toMatch(/No es el agua del Catuche/)
    const [, , [, en1936], [, en1946]] = ficha.textos
    for (const texto of [en1936, en1946]) expect(texto).toMatch(/1919.*1921/)
    expect(en1936).toMatch(/1935/)
    expect(en1946).toMatch(/probable/)
    expect(ficha.dudas).toMatch(/a ras del suelo, sin muros/)
  })
})

describe('ningún árbol sobre el estanque (#596)', () => {
  it('cada contorno quita los árboles solo en su época', async () => {
    const { suprimirArbolesDeHitos } = await import('../../src/hitos/suprimir-arboles.js')
    // Arrange: un árbol en la marca (dentro de los cuatro contornos) y otro lejos, vivos de 1772 a hoy
    const datos = { n: 2, x: Uint16Array.from([6920, 6000]), y: Uint16Array.from([7255, 6000]), radio: new Float32Array(2).fill(3),
      silvestre: new Uint8Array(2), nace: new Uint16Array(2).fill(1), muere: new Uint16Array(2) }
    // Act
    const quedan = suprimirArbolesDeHitos(datos, [estanqueCalvario])
    // Assert: el del estanque vive en 1772 y 1843 y ya no desde 1889; el de afuera, entero
    expect([quedan.nace[0], quedan.muere[0]]).toEqual([1, 3])
    expect([quedan.nace[1], quedan.muere[1]]).toEqual([1, 0])
    expect(quedan.n).toBe(2)
  })
})
