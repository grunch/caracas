import { describe, test, expect } from 'vitest'
import {
  calvarioPaseo, paseoCalvario, partirTriangulo, triangularPoligono, ALTO_SUELO_M, LADO_MAXIMO_M, MARCO_PASEO,
} from '../../src/hitos/datos/calvario-paseo.js'
import { PASEO_1889 } from '../../src/hitos/datos/calvario-paseo-trazado.js'
import { capillaLourdes } from '../../src/hitos/datos/calvario.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/calvario-paseo-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const area = (pol) => Math.abs(pol.reduce((s, [a, b], i) => {
  const [a1, b1] = pol[(i + 1) % pol.length]
  return s + a * b1 - a1 * b
}, 0)) / 2
const pares = (plano) => Array.from({ length: plano.length / 2 }, (_, i) => [plano[2 * i], plano[2 * i + 1]])
/** Área (m²) de un polígono [contorno, ...huecos] en anillos planos de píxeles. */
const areaPoligono = ([c, ...hs]) => (area(pares(c)) - hs.reduce((s, h) => s + area(pares(h)), 0)) * PLANO.metro ** 2
const lados = (t) => [0, 1, 2].map((i) => Math.hypot(t[(i + 1) % 3][0] - t[i][0], t[(i + 1) % 3][1] - t[i][1]))
/** De metros del marco a píxeles del mosaico (eje al este: a hacia el este, b hacia el sur). */
const aPx = ([a, b]) => [MARCO_PASEO.x + a / PLANO.metro, MARCO_PASEO.y + b / PLANO.metro]
const centro = (t) => aPx([0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3))
const todos = paseoCalvario.partes.flatMap((p) => p.poligonos)

describe('el paseo de El Calvario del plano de 1889 es suelo (#436)', () => {
  test('está en HITOS una vez, al final, y pasa la validación', () => {
    expect(calvarioPaseo).toEqual([paseoCalvario])
    expect(HITOS.filter((h) => h.id === 'calvario-paseo')).toEqual([paseoCalvario])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás; detrás solo va la plaza
    // de San Jacinto (#245), que entró después
    expect(HITOS.at(-7)).toBe(paseoCalvario)
    expect(HITOS.slice(-6).map((h) => h.id)).toEqual(['plaza-venezolano', 'los-caobos', 'plazas-india', 'patio-la-guaira', 'patio-central', 'patio-palo-grande'])
    expect(validarHitos(calvarioPaseo, PLANO)).toEqual([])
  })

  test('vive solo en 1889: los planos siguientes dibujan otro trazado', () => {
    expect(EPOCAS.filter((e) => vivo(paseoCalvario, e))).toEqual([3])
  })

  test('es solo suelo: tres capas de prismas de 15 cm que siguen el terreno; se camina y no reserva nada', () => {
    expect(paseoCalvario.partes.map((p) => p.tipo)).toEqual(['prismas', 'prismas', 'prismas'])
    for (const p of paseoCalvario.partes) {
      expect(p.alto).toBe(ALTO_SUELO_M)
      expect(p.sobreTerreno).toBe(true)
    }
    expect(ALTO_SUELO_M).toBe(0.15)
    expect(paseoCalvario.transitable).toBe(true)
    expect(paseoCalvario.planta).toEqual([])
    for (const campo of ['suprime', 'sinArboles']) expect(paseoCalvario[campo], campo).toBeUndefined()
    // sin planta, los pasos de retiro (R13) no lo ven: no retira manzanas
    expect(hitosConPlanta().some((h) => h.id === 'calvario-paseo')).toBe(false)
  })

  test('caminos de tierra, jardines de césped liso (material de jardín sin canteros) y escalinata de piedra', () => {
    const [caminos, jardines, escalinata] = paseoCalvario.partes
    expect(caminos.color).toBe(0xb39a72)
    expect([jardines.mat, jardines.color]).toEqual([3, [0, 0, -1]])
    expect(escalinata.color).toBe(0x8a8378)
  })

  test('construye su geometría', () => {
    const b = construirHitos([paseoCalvario], crearCoords(PLANO))
    expect(b.indices.length).toBeGreaterThan(0)
  })
})

describe('los triángulos del suelo', () => {
  test('partirTriangulo deja todos los lados en el máximo y conserva el área', () => {
    const t = [[0, 0], [100, 0], [3, 7]]
    const partes = partirTriangulo(t, 10)
    expect(partes.length).toBeGreaterThan(1)
    for (const p of partes) expect(Math.max(...lados(p))).toBeLessThanOrEqual(10)
    expect(partes.reduce((s, p) => s + area(p), 0)).toBeCloseTo(area(t), 6)
    expect(partirTriangulo([[0, 0], [5, 0], [0, 5]], 10)).toEqual([[[0, 0], [5, 0], [0, 5]]])
  })

  test('triangularPoligono respeta los huecos: el área es la del contorno menos la de los huecos', () => {
    // un cuadrado de 40 × 40 m (80 px) con un hueco de 20 × 20 m en el medio, en píxeles
    const [x, y] = [MARCO_PASEO.x, MARCO_PASEO.y]
    const poligono = [[x, y, x + 80, y, x + 80, y + 80, x, y + 80], [x + 20, y + 20, x + 60, y + 20, x + 60, y + 60, x + 20, y + 60]]
    const tris = triangularPoligono(poligono)
    expect(tris.reduce((s, t) => s + area(t), 0)).toBeCloseTo(1600 - 400, 6)
    expect(tris.some((t) => puntoEnPoligono(centro(t), [[x + 20, y + 20], [x + 60, y + 20], [x + 60, y + 60], [x + 20, y + 60]]))).toBe(false)
  })

  test(`ningún lado pasa de ${LADO_MAXIMO_M} m, y cada capa suma el área de sus polígonos`, () => {
    for (const t of todos) expect(Math.max(...lados(t))).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
    const capas = ['caminos', 'jardines', 'escalinata']
    capas.forEach((capa, i) => {
      const esperada = PASEO_1889[capa].reduce((s, p) => s + areaPoligono(p), 0)
      expect(paseoCalvario.partes[i].poligonos.reduce((s, t) => s + area(t), 0), capa).toBeCloseTo(esperada, 3)
    })
  })

  test('las áreas son las del dossier', () => {
    const { areasM2, poligonos } = GEO.generado['1889']
    for (const capa of ['caminos', 'jardines', 'escalinata']) {
      // el dossier redondea el área de shapely al metro: hasta 1 m² de diferencia
      expect(Math.abs(PASEO_1889[capa].reduce((s, p) => s + areaPoligono(p), 0) - areasM2[capa]), capa).toBeLessThanOrEqual(1)
      expect(PASEO_1889[capa].length, capa).toBe(poligonos[capa])
    }
  })
})

describe('dónde cae', () => {
  test('no pisa la capilla de Lourdes ni la planta de otro hito en pie en 1889', () => {
    const otros = hitosConPlanta().filter((h) => h.id !== 'calvario-paseo' && vivo(h, 3))
    const zonas = otros.flatMap((h) => [...h.planta, ...(h.suprime ?? [])].map((pol) => ({ id: h.id, pol })))
    const pisados = new Set()
    for (const t of todos) {
      const c = centro(t)
      for (const z of zonas) if (puntoEnPoligono(c, z.pol)) pisados.add(z.id)
    }
    expect([...pisados]).toEqual([])
    expect(otros.some((h) => h.id === capillaLourdes.id)).toBe(true)
  })

  test('el calce local del dossier deja cada control a menos de 5 m, y sin él se corrían de 15 a 63 m', () => {
    const { residuosM, sinCorregirM, dejandoUnoFueraM } = GEO.generado['1889'].calceLocal
    expect(Object.keys(residuosM)).toEqual(Object.keys(GEO.calceLocal.controles))
    for (const r of Object.values(residuosM)) expect(r).toBeLessThan(5)
    expect(Math.min(...Object.values(sinCorregirM))).toBeGreaterThan(15)
    expect(Math.max(...Object.values(dejandoUnoFueraM))).toBeLessThan(16)
  })
})

describe('los textos dicen lo que dibuja el código', () => {
  test('la marca y la ficha de El Calvario ya no dicen que los caminos no se modelan', () => {
    const marca = MARCAS.find((m) => m.id === 'calvario')
    expect(marca.dudas).toMatch(/En 1889 se dibujan los caminos, la explanada, los jardines y la escalinata/)
    expect(marca.dudas).not.toMatch(/Terrazas, caminos, escalinata y estatuas no se modelan/)
    const t = new Map(FICHAS.calvario.textos)
    expect(t.get(3)).toMatch(/en 1889, los caminos y la explanada son de tierra, los jardines de césped y la escalinata de piedra/)
    expect(t.get(3)).toMatch(/las estatuas, las balaustradas y los muros de las terrazas no se modelan/)
    expect(FICHAS.calvario.dudas).toMatch(/solo se dibuja el de 1889, y solo en esa época/)
  })

  test('las fuentes llevan enlace y lo no medido queda en verificar', () => {
    expect(paseoCalvario.fuente).toMatch(/1889-bnf-mestre/)
    expect(paseoCalvario.fuente).toMatch(/https:\/\/elarchivo\.org\//)
    expect(paseoCalvario.verificar.join(' ')).toMatch(/estatuas/)
    expect(paseoCalvario.verificar.join(' ')).toMatch(/calce local/)
  })
})
