import { describe, it, expect } from 'vitest'
import { caminos1843, EJES_CAMINOS_1843, TRAMOS_CAMINOS_1843 } from '../../src/hitos/datos/caminos-1843.js'
import { ANCHO_CAMINO_M, SIN_ARBOLES_M } from '../../src/hitos/datos/caminos-1889.js'
import { suprimirArbolesDeHitos } from '../../src/hitos/suprimir-arboles.js'
import { MARCO_TRANVIAS } from '../../src/hitos/datos/tranvias.js'
import { TIERRA, LADO_MAXIMO_M, aMetrosDelMarco } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_CAMINOS_1843 } from '../../src/caminos-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'

const METRO = 0.5 // metros por píxel del mosaico de 1936
const largoM = (eje) => eje.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - eje[i][0], p[1] - eje[i][1]), 0) * METRO
const aSegmento = ([x, y], [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(ax + dx * t - x, ay + dy * t - y)
}
/** Distancia (en las unidades de los puntos) de un punto a una polilínea. */
const aEje = (p, eje) => Math.min(...eje.slice(1).map((q, i) => aSegmento(p, eje[i], q)))
/** Distancia (en las unidades de los puntos) de una polilínea a un polígono cerrado, medida en los vértices de ambos. */
const ejeAPoligono = (eje, poligono) => Math.min(
  ...eje.map((p) => aEje(p, [...poligono, poligono[0]])),
  ...poligono.map((p) => aEje(p, eje)),
)

/**
 * El centro de cada trazo del punteado que sale del signo ȝ̃ (el «Camino de Catia» de la leyenda) hacia el sureste,
 * leído sobre el plano de Jesurún calzado (fuentes/derivados/1843/calzado.tif): los píxeles con gris < 120, agrupados
 * en trazos alargados con rumbo de 25° a 60°, en píxeles del mosaico (docs/caminos-1843.md).
 */
const TRAZOS = [
  [6588.5, 5099.7], [6614.2, 5130.7], [6640.5, 5165.0], [6686.1, 5224.6], [6702.9, 5249.1], [6723.8, 5275.2],
  [6745.9, 5301.3], [6772.4, 5332.8], [6803.3, 5373.7], [6829.2, 5407.5], [6856.0, 5443.2], [6883.6, 5480.3],
  [6935.5, 5542.4], [6959.5, 5570.6], [6983.5, 5597.9], [7008.1, 5622.9], [7036.0, 5648.8], [7063.9, 5675.9],
  [7086.7, 5698.0], [7113.4, 5721.4], [7142.4, 5745.3], [7169.7, 5769.0], [7196.4, 5788.1], [7228.7, 5806.9],
  [7264.3, 5824.9], [7304.2, 5840.1], [7342.6, 5851.3], [7380.1, 5861.9],
]

/**
 * Las manzanas del sitio en 1843 más cercanas al camino (fuentes/derivados/epocas/manzanas-1843-informe.json de los
 * datos del 9-12-2026, redondeadas a 0,1 px): la franja no puede entrar en ninguna.
 */
const MANZANAS_1843 = {
  'U1772-0190': [[7403.3, 5888.0], [7394.3, 5620.3], [7680.4, 5674.3], [7653.2, 5936.4]],
  'U1772-0008': [[7414.1, 6181.6], [7403.8, 5900.3], [7652.1, 5948.4], [7630.5, 6211.0]],
  'U1843-0095-A0': [[7335.7, 5773.9], [7343.9, 5730.9], [7386.3, 5739.6], [7378.1, 5782.6]],
  'V1772-39089-0-0': [[6967.9, 5818.7], [6920.0, 5808.9], [6929.1, 5764.0], [6977.0, 5773.7]],
  'U1843-0091-A0': [[7408.5, 5607.2], [7393.0, 5682.7], [7350.6, 5674.1], [7366.1, 5598.6]],
}

describe('el camino de Catia del plano de 1843 (#270)', () => {
  it('es un hito de suelo de tierra que vive solo en la época de 1843, sin planta y transitable', () => {
    expect(HITOS.filter((h) => h.id === 'caminos-1843')).toEqual([caminos1843])
    expect([caminos1843.nace, caminos1843.muere]).toEqual([2, 3])
    expect(caminos1843.planta).toEqual([])
    expect(caminos1843.transitable).toBe(true)
    expect(caminos1843.partes.map((p) => [p.tipo, p.color])).toEqual([['suelo', TIERRA]])
  })

  it('trae solo el camino de Catia, dentro de la hoja calzada de 1843', () => {
    expect(Object.keys(EJES_CAMINOS_1843)).toEqual(['camino-de-catia-1843'])
    const [x0, y0, x1, y1] = [6202, 4136, 11596, 9672] // el recorte de fuentes/derivados/1843/calzado.json
    for (const eje of TRAMOS_CAMINOS_1843) {
      for (const [x, y] of eje) expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${x},${y}`).toBe(true)
    }
  })

  it('el eje pasa a menos de 1,5 m del centro de cada trazo del punteado', () => {
    const eje = EJES_CAMINOS_1843['camino-de-catia-1843'].flat()
    for (const p of TRAZOS) expect(aEje(p, eje) * METRO, `${p}`).toBeLessThan(1.5)
  })

  it('empieza en el primer trazo junto al signo y termina en el último antes de la manzana: unos 560 m', () => {
    const [eje] = EJES_CAMINOS_1843['camino-de-catia-1843']
    expect(eje[0]).toEqual(TRAZOS[0])
    expect(eje.at(-1)).toEqual(TRAZOS.at(-1))
    expect(largoM(eje)).toBeCloseTo(560, 0)
    // ninguna agua acreditada en 1843 lo corta: lo que se dibuja es el eje entero
    expect(TRAMOS_CAMINOS_1843.reduce((s, e) => s + largoM(e), 0)).toBeCloseTo(560, 0)
  })

  it('la franja tiene el ancho del camino: ningún vértice se aparta de su eje más de medio ancho', () => {
    const aMetros = aMetrosDelMarco(MARCO_TRANVIAS)
    const ejes = TRAMOS_CAMINOS_1843.map((eje) => eje.map(aMetros))
    const triangulos = caminos1843.partes[0].triangulos
    expect(triangulos.length).toBeGreaterThan(0)
    for (const t of triangulos) {
      for (const v of t) expect(Math.min(...ejes.map((e) => aEje(v, e)))).toBeLessThan(ANCHO_CAMINO_M / 2 + 0.01)
      for (let i = 0; i < 3; i++) expect(Math.hypot(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1])).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
    }
  })

  it('no entra en ninguna manzana del sitio en 1843: su orilla queda a más de 4 m del borde', () => {
    for (const eje of TRAMOS_CAMINOS_1843) {
      for (const [id, poligono] of Object.entries(MANZANAS_1843)) {
        expect(ejeAPoligono(eje, poligono) * METRO - ANCHO_CAMINO_M / 2, id).toBeGreaterThan(4)
      }
    }
  })

  it('reserva su franja y 2 m a cada lado de árboles, solo en 1843', () => {
    expect(caminos1843.sinArboles).toHaveLength(TRAMOS_CAMINOS_1843.length)
    // Arrange: en el medio de cada tramo del eje, un árbol encima, otro a 3,5 m de la orilla y otro a 6 m
    const eje = TRAMOS_CAMINOS_1843[0]
    const puntos = eje.slice(1).flatMap(([x1, y1], i) => {
      const [x0, y0] = eje[i]
      const n = Math.hypot(x1 - x0, y1 - y0)
      const [nx, ny] = [-(y1 - y0) / n, (x1 - x0) / n]
      const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2]
      const a = (m) => [Math.round(mx + nx * m / METRO), Math.round(my + ny * m / METRO)]
      return [a(0), a(ANCHO_CAMINO_M / 2 + SIN_ARBOLES_M - 0.5), a(ANCHO_CAMINO_M / 2 + SIN_ARBOLES_M + 2)]
    })
    const n = puntos.length
    const datos = {
      n, x: Uint16Array.from(puntos.map((p) => p[0])), y: Uint16Array.from(puntos.map((p) => p[1])),
      radio: new Float32Array(n).fill(3), silvestre: new Uint8Array(n), nace: new Uint16Array(n).fill(1), muere: new Uint16Array(n),
    }
    // Act
    const quedan = suprimirArbolesDeHitos(datos, [caminos1843])
    // Assert: los de adentro faltan solo en 1843; el de afuera sigue entero
    const vivoEn = (i, e) => [i, ...Array.from({ length: quedan.n - n }, (_, k) => n + k)]
      .some((j) => quedan.x[j] === datos.x[i] && quedan.y[j] === datos.y[i] && quedan.nace[j] <= e && (quedan.muere[j] === 0 || quedan.muere[j] > e))
    for (let i = 0; i < n; i++) {
      const adentro = i % 3 !== 2
      expect([i, vivoEn(i, 2)]).toEqual([i, !adentro])
      expect([i, vivoEn(i, 1), vivoEn(i, 3)]).toEqual([i, true, true])
    }
  })
})

describe('la marca y la ficha del camino de Catia de 1843 (#270)', () => {
  it('está en las marcas, es obra vial y vive solo en 1843', () => {
    expect(MARCAS_CAMINOS_1843.map((m) => m.id)).toEqual(['camino-de-catia-1843'])
    expect(MARCAS.filter((m) => MARCAS_CAMINOS_1843.includes(m))).toEqual([...MARCAS_CAMINOS_1843])
    for (const m of MARCAS_CAMINOS_1843) {
      expect([m.clase, m.nace, m.muere]).toEqual(['obra-vial', 2, 3])
      expect(m.fuente).toMatch(/Jesurún/)
      expect(m.fuente).toMatch(/ȝ̃/)
    }
  })

  it('el punto de la marca es un vértice del eje de su camino', () => {
    for (const m of MARCAS_CAMINOS_1843) {
      expect(EJES_CAMINOS_1843[m.id].flat().some(([x, y]) => x === m.x && y === m.y), m.id).toBe(true)
    }
  })

  it('tiene su ficha, con el texto de 1843, que dice que el ancho no es una medida', () => {
    for (const m of MARCAS_CAMINOS_1843) {
      expect(FICHAS[m.id]?.textos.map(([e]) => e), m.id).toEqual([2])
      expect(FICHAS[m.id].textos[0][1]).toMatch(/Jesurún/)
      expect(FICHAS[m.id].dudas).toMatch(/no es una medida/)
    }
  })
})
