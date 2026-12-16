import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  ESQUINAS_LA_PASTORA, IDA_LA_PASTORA, REGRESO_LA_PASTORA, ejeDeTramos, regresoDe, tranviaLaPastora,
} from '../../src/hitos/datos/tranvia-la-pastora.js'
import { EJES } from '../../src/hitos/datos/tranvias-vias.js'
import { tranvias1911 } from '../../src/hitos/datos/tranvias.js'
import { tranvias1889 } from '../../src/hitos/datos/tranvias-1889.js'
import { LADO_MAXIMO_M } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS } from '../../src/hitos/datos/index.js'

const METRO = 0.5
const callejero = JSON.parse(readFileSync(new URL('../../tools/geo/esquinas/1936-esquinas.json', import.meta.url), 'utf8'))
const dossier = JSON.parse(readFileSync(new URL('../../docs/tranvia-la-pastora.json', import.meta.url), 'utf8'))
const aSegmento = ([x, y], [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(ax + dx * t - x, ay + dy * t - y)
}
// la distancia de un punto a la red de 1911 (a sus tramos), en metros
const a1911M = (p) => Math.min(...EJES['1911'].flatMap((e) => e.slice(1).map((q, i) => aSegmento(p, e[i], q)))) * METRO
// puntos cada `paso` px a lo largo de una polilínea
const muestras = (linea, paso = 10) => linea.slice(1).flatMap((b, i) => {
  const a = linea[i]
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / paso))
  return Array.from({ length: n + 1 }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])
})
const largoM = (eje) => eje.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - eje[i][0], p[1] - eje[i][1]), 0) * METRO
const area = ([[a0, b0], [a1, b1], [a2, b2]]) => Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2

describe('el tranvía de La Pastora (#274, Cilento 2021)', () => {
  it('cada esquina con nombre del DCN está en el callejero de 1936, en el mismo punto', () => {
    const conNombre = Object.values(ESQUINAS_LA_PASTORA).filter((e) => e.dcn)
    expect(conNombre.length).toBeGreaterThanOrEqual(10)
    for (const e of conNombre) {
      const iguales = callejero.filter((c) => c.nombre === e.dcn && c.px[0] === e.px[0] && c.px[1] === e.px[1])
      expect(iguales, e.dcn).toHaveLength(1)
    }
  })

  it('la esquina que no está en el callejero dice por qué y de dónde sale su punto', () => {
    const sinNombre = Object.values(ESQUINAS_LA_PASTORA).filter((e) => !e.dcn)
    expect(sinNombre.map((e) => e.nombre)).toEqual(['Urapal (la de Cilento)'])
    for (const e of sinNombre) expect(e.nota.length, e.nombre).toBeGreaterThan(80)
    // la «Urapal» del callejero de 1936 queda una cuadra al oeste, fuera del recorrido
    const urapal36 = callejero.find((c) => c.nombre === 'Urapal' && /La Pastora/.test(c.notas))
    const eje = ejeDeTramos(IDA_LA_PASTORA, ESQUINAS_LA_PASTORA)
    expect(Math.min(...eje.slice(1).map((q, i) => aSegmento(urapal36.px, eje[i], q))) * METRO).toBeGreaterThan(40)
  })

  it('la ida va de Gradillas a La Natividad, tramo tras tramo, por las esquinas que nombra Cilento', () => {
    expect(IDA_LA_PASTORA[0].desde).toBe('gradillas')
    expect(IDA_LA_PASTORA.at(-1).hasta).toBe('natividad')
    IDA_LA_PASTORA.slice(1).forEach((t, i) => expect(t.desde, `tramo ${i + 1}`).toBe(IDA_LA_PASTORA[i].hasta))
    const nombradas = IDA_LA_PASTORA.flatMap((t) => [t.desde, t.hasta]).filter((k) => ESQUINAS_LA_PASTORA[k].cilento)
    for (const k of ['gradillas', 'veroes', 'jesuitas', 'altagracia', 'cajaDeAgua', 'truco', 'guanabano', 'amadores', 'urapal', 'torrero', 'negroPrimero', 'natividad']) {
      expect(nombradas, k).toContain(k)
    }
  })

  it('cada tramo es confirmado o provisional, y el provisional dice por qué', () => {
    for (const t of IDA_LA_PASTORA) {
      expect(['confirmado', 'provisional'], `${t.desde}→${t.hasta}`).toContain(t.estado)
      expect(t.fuentes.length, `${t.desde}→${t.hasta}`).toBeGreaterThan(0)
      if (t.estado === 'provisional') expect(t.motivo?.length ?? 0, `${t.desde}→${t.hasta}`).toBeGreaterThan(40)
    }
    expect(IDA_LA_PASTORA.filter((t) => t.estado === 'confirmado').length).toBeGreaterThanOrEqual(6)
    expect(IDA_LA_PASTORA.filter((t) => t.estado === 'provisional').length).toBeGreaterThanOrEqual(1)
  })

  it('un tramo confirmado une dos esquinas del callejero que nombra Cilento y va por la línea del plano de 1911', () => {
    for (const t of IDA_LA_PASTORA.filter((x) => x.estado === 'confirmado')) {
      const [a, b] = [ESQUINAS_LA_PASTORA[t.desde], ESQUINAS_LA_PASTORA[t.hasta]]
      expect(a.dcn && b.dcn, `${t.desde}→${t.hasta}`).toBeTruthy()
      expect(a.cilento && b.cilento, `${t.desde}→${t.hasta}`).toBe(true)
      expect(t.fuentes).toEqual(expect.arrayContaining(['cilento', 'plano1911']))
      const linea = [a.px, ...(t.via ?? []), b.px]
      // 15 m: la línea leída de 1911 tiene huecos donde pasa bajo un rótulo (unos 30 m frente a «Salas», entre
      // Altagracia y Caja de Agua); la calle paralela más cercana está a una cuadra, a más de 80 m
      const peor = Math.max(...muestras(linea).map(a1911M))
      expect(peor, `${t.desde}→${t.hasta}: ${peor.toFixed(1)} m de la línea de 1911`).toBeLessThan(15)
    }
  })

  it('el regreso va por las mismas calles: los «desvíos» de Cilento son apartaderos de la ida', () => {
    expect(REGRESO_LA_PASTORA.mismasCalles).toBe(true)
    expect(REGRESO_LA_PASTORA.tramos).toEqual(regresoDe(IDA_LA_PASTORA))
    expect(REGRESO_LA_PASTORA.tramos[0].desde).toBe('natividad')
    expect(REGRESO_LA_PASTORA.tramos.at(-1).hasta).toBe('gradillas')
    const cuadras = new Set(IDA_LA_PASTORA.map((t) => [t.desde, t.hasta].sort().join('|')))
    expect(REGRESO_LA_PASTORA.desvios.map((d) => d.entre)).toEqual([['urapal', 'amadores'], ['truco', 'cajaDeAgua'], ['altagracia', 'jesuitas']])
    for (const d of REGRESO_LA_PASTORA.desvios) expect(cuadras.has([...d.entre].sort().join('|')), d.entre.join('→')).toBe(true)
  })

  it('regresoDe invierte el orden y el sentido de cada tramo sin tocar la ida', () => {
    const ida = Object.freeze([{ desde: 'a', hasta: 'b', via: [[1, 1], [2, 2]] }, { desde: 'b', hasta: 'c' }])
    expect(regresoDe(ida)).toEqual([{ desde: 'c', hasta: 'b' }, { desde: 'b', hasta: 'a', via: [[2, 2], [1, 1]] }])
    expect(ida[0].via).toEqual([[1, 1], [2, 2]])
  })

  it('ejeDeTramos encadena las esquinas y los puntos de paso sin repetir la esquina compartida', () => {
    const esq = { a: { px: [0, 0] }, b: { px: [10, 0] }, c: { px: [10, 10] } }
    expect(ejeDeTramos([{ desde: 'a', hasta: 'b', via: [[5, 1]] }, { desde: 'b', hasta: 'c' }], esq)).toEqual([[0, 0], [5, 1], [10, 0], [10, 10]])
    expect(() => ejeDeTramos([{ desde: 'a', hasta: 'x' }], esq)).toThrow(/x/)
    expect(() => ejeDeTramos([{ desde: 'a', hasta: 'b' }, { desde: 'c', hasta: 'a' }], esq)).toThrow(/b/)
  })

  it('es un hito de suelo desde 1936 que sigue en 1946, sin planta y transitable', () => {
    expect(HITOS.filter((h) => h.id === 'tranvia-la-pastora')).toEqual([tranviaLaPastora])
    expect([tranviaLaPastora.nace, tranviaLaPastora.muere]).toEqual([5, 0])
    expect(tranviaLaPastora.planta).toEqual([])
    expect(tranviaLaPastora.transitable).toBe(true)
    expect(tranviaLaPastora.partes.map((p) => p.tipo)).toEqual(['suelo'])
    // 1889 y 1911 ya la dibujan desde su plano: no hay dos franjas en la misma época
    expect(tranviaLaPastora.nace).toBe(tranvias1911.muere)
    expect(tranvias1889.muere).toBe(tranvias1911.nace)
  })

  it('la franja tiene el ancho y el color de las otras redes, y sus triángulos caben en el lado máximo', () => {
    const [suelo] = tranviaLaPastora.partes
    expect(suelo.color).toBe(tranvias1911.partes[0].color)
    const tris = suelo.triangulos
    expect(tris.length).toBeGreaterThan(0)
    for (const t of tris) {
      expect(area(t)).toBeGreaterThan(0)
      for (let i = 0; i < 3; i++) expect(Math.hypot(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1])).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
    }
    const eje = ejeDeTramos(IDA_LA_PASTORA, ESQUINAS_LA_PASTORA)
    const superficie = tris.reduce((s, t) => s + area(t), 0)
    expect(superficie / largoM(eje)).toBeCloseTo(0.14, 2)
  })

  it('el dossier mide el mismo eje: largo, vértices y lo que pisa de las manzanas de 1936 y 1946', () => {
    const eje = ejeDeTramos(IDA_LA_PASTORA, ESQUINAS_LA_PASTORA)
    expect(dossier.generado.vertices).toBe(eje.length)
    expect(dossier.generado.largoM).toBeCloseTo(largoM(eje), 1)
    for (const ep of ['1936', '1946']) {
      const m = dossier.generado.pisado[ep]
      expect(m.ejeDentroM, ep).toBeLessThan(0.15 * largoM(eje))
      expect(m.manzanas.reduce((s, x) => s + x.ejeDentroM, 0)).toBeCloseTo(m.ejeDentroM, 1)
    }
  })

  it('la ficha nombra sus fuentes con enlace y lo que no se pudo verificar', () => {
    expect(tranviaLaPastora.fuente).toMatch(/tribunadelinvestigador\.com\/ediciones\/2021\/1-2\/art-5/)
    expect(tranviaLaPastora.fuente).toMatch(/fundaayc\.com\/wp-content\/uploads\/2023\/09\/1933-copia\.jpg/)
    expect(tranviaLaPastora.fuente).toMatch(/princeton-05741v14j/)
    expect(tranviaLaPastora.verificar.join(' ')).toMatch(/1946/)
    expect(tranviaLaPastora.verificar.join(' ')).toMatch(/provisional/)
  })
})
