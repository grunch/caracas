import { describe, it, expect } from 'vitest'
import { caminos1889, EJES_CAMINOS_1889, TRAMOS_CAMINOS_1889, ANCHO_CAMINO_M, SIN_ARBOLES_M, contornoDeEje } from '../../src/hitos/datos/caminos-1889.js'
import { suprimirArbolesDeHitos } from '../../src/hitos/suprimir-arboles.js'
import { MARCO_TRANVIAS } from '../../src/hitos/datos/tranvias.js'
import { TIERRA, LADO_MAXIMO_M, aMetrosDelMarco } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_CAMINOS } from '../../src/caminos-datos.js'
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
 * La línea media del doble trazo leída sobre el plano de 1889 calzado (fuentes/derivados/1889/calzado.tif), con un
 * perfil por fila (La Guaira) o por columna (Petare): las dos líneas del trazo y su medio, en píxeles del mosaico
 * (docs/caminos-1889.md).
 */
const SECCIONES = {
  'camino-viejo-la-guaira': [
    [3120, 7577.0, 7593.5], [3200, 7595.5, 7612.5], [3280, 7614.5, 7631.0], [3400, 7642.0, 7658.5],
    [3520, 7669.0, 7685.5], [3600, 7687.5, 7704.0], [3680, 7706.5, 7722.5], [3760, 7726.0, 7741.5],
    [3880, 7755.5, 7770.5], [3960, 7774.5, 7789.0], [4040, 7793.5, 7808.0], [4080, 7803.0, 7817.5],
  ].map(([y, a, b]) => [(a + b) / 2, y]),
  'camino-de-petare': [
    [14250, 8009.0, 8029.0], [14300, 8017.0, 8036.5], [14350, 8024.0, 8044.5], [14400, 8032.0, 8052.0], [14450, 8040.0, 8060.0],
  ].map(([x, a, b]) => [x, (a + b) / 2]),
}

/**
 * Las manzanas del sitio en 1889 más cercanas a cada camino (fuentes/derivados/retiro1889/manzanas-1889-informe.json
 * de los datos del 5-12-2026, redondeadas a 0,1 px): la franja no puede entrar en ninguna.
 */
const MANZANAS_1889 = {
  'U1843-0008-A0': [[7895.0, 3817.2], [7952.6, 4120.8], [7839.1, 4142.3], [7781.6, 3838.7]],
  'U1843-0011-A0': [[7807.7, 4306.7], [7831.5, 4125.8], [7890.8, 4135.4], [7869.4, 4316.7]],
  'M1889-0174-A0': [[14042.0, 7863.2], [14202.0, 7890.8], [14184.8, 7991.0], [14024.8, 7963.4]],
}

describe('los caminos de salida del plano de 1889 (#270)', () => {
  it('es un hito de suelo de tierra que vive solo en la época de 1889, sin planta y transitable', () => {
    expect(HITOS.filter((h) => h.id === 'caminos-1889')).toEqual([caminos1889])
    expect([caminos1889.nace, caminos1889.muere]).toEqual([3, 4])
    expect(caminos1889.planta).toEqual([])
    expect(caminos1889.transitable).toBe(true)
    expect(caminos1889.partes.map((p) => [p.tipo, p.color])).toEqual([['suelo', TIERRA]])
  })

  it('trae los dos caminos que el plano dibuja fuera de la ciudad, dentro de la hoja calzada de 1889', () => {
    expect(Object.keys(EJES_CAMINOS_1889)).toEqual(['camino-viejo-la-guaira', 'camino-de-petare'])
    const [x0, y0, x1, y1] = [5853, 2729, 15838, 10555] // el recorte de fuentes/derivados/1889/calzado.json
    for (const eje of TRAMOS_CAMINOS_1889) {
      for (const [x, y] of eje) expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${x},${y}`).toBe(true)
    }
  })

  it('cada eje pasa a menos de 1,5 m del medio del doble trazo en cada sección leída', () => {
    for (const [id, medios] of Object.entries(SECCIONES)) {
      // el medio del doble trazo, contra la recta del camino entero (sin el corte del cauce)
      const entero = EJES_CAMINOS_1889[id].flat()
      for (const p of medios) expect(aEje(p, entero) * METRO, `${id} ${p}`).toBeLessThan(1.5)
    }
  })

  it('miden lo que dice el documento: unos 510 m el de La Guaira y unos 140 m el de Petare, 24 m de ellos en el cauce', () => {
    const largo = (id) => EJES_CAMINOS_1889[id].reduce((s, eje) => s + largoM(eje), 0)
    expect(largo('camino-viejo-la-guaira')).toBeCloseTo(511, 0)
    expect(largoM(EJES_CAMINOS_1889['camino-de-petare'].flat())).toBeCloseTo(137, 0)
    expect(largo('camino-de-petare')).toBeCloseTo(113, 0)
  })

  it('el de Petare se corta 2 m antes de cada orilla del cauce que el sitio pone entre x 14314 y x 14345 (R10)', () => {
    const [antes, despues] = EJES_CAMINOS_1889['camino-de-petare']
    expect((14314 - antes.at(-1)[0]) * METRO).toBeGreaterThanOrEqual(2) // la franja termina en el extremo del eje, sin remate
    expect((despues[0][0] - 14345) * METRO).toBeGreaterThanOrEqual(2)
    expect(antes.at(-1)[0]).toBeLessThan(14314)
    expect(despues[0][0]).toBeGreaterThan(14345)
  })

  it('la franja tiene el ancho del camino: ningún vértice se aparta de su eje más de medio ancho', () => {
    const aMetros = aMetrosDelMarco(MARCO_TRANVIAS)
    const ejes = TRAMOS_CAMINOS_1889.map((eje) => eje.map(aMetros))
    const triangulos = caminos1889.partes[0].triangulos
    expect(triangulos.length).toBeGreaterThan(0)
    for (const t of triangulos) {
      for (const v of t) expect(Math.min(...ejes.map((e) => aEje(v, e)))).toBeLessThan(ANCHO_CAMINO_M / 2 + 0.01)
      for (let i = 0; i < 3; i++) expect(Math.hypot(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1])).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
    }
  })

  it('ninguna franja entra en una manzana del sitio en 1889: su orilla queda a más de 4 m del borde', () => {
    for (const eje of TRAMOS_CAMINOS_1889) {
      for (const [id, poligono] of Object.entries(MANZANAS_1889)) {
        expect(ejeAPoligono(eje, poligono) * METRO - ANCHO_CAMINO_M / 2, id).toBeGreaterThan(4)
      }
    }
  })
})

describe('ningún árbol sobre los caminos de 1889 (#270)', () => {
  it('el contorno de una franja recta es el rectángulo de su ancho', () => {
    // Arrange: un eje horizontal de 100 px (50 m) y 1 m a cada lado (2 px)
    const contorno = contornoDeEje([[0, 0], [100, 0]], 1)
    // Assert: las dos orillas, la de abajo al revés para cerrar el anillo
    expect(contorno).toEqual([[0, 2], [100, 2], [100, -2], [0, -2]])
  })

  it('cada camino reserva su franja y 2 m a cada lado, solo en 1889', () => {
    expect(caminos1889.sinArboles).toHaveLength(TRAMOS_CAMINOS_1889.length)
    // Arrange: un árbol en cada eje, uno a 3,5 m de la orilla y otro a 6 m, todos vivos de 1772 a hoy
    const ejes = TRAMOS_CAMINOS_1889
    const puntos = ejes.flatMap((eje) => {
      const [[x0, y0], [x1, y1]] = eje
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
    const quedan = suprimirArbolesDeHitos(datos, [caminos1889])
    // Assert: los de adentro faltan solo en 1889 (vuelven en 1911, en otra instancia); el de afuera sigue entero
    const vivoEn = (i, e) => [i, ...Array.from({ length: quedan.n - n }, (_, k) => n + k)]
      .some((j) => quedan.x[j] === datos.x[i] && quedan.y[j] === datos.y[i] && quedan.nace[j] <= e && (quedan.muere[j] === 0 || quedan.muere[j] > e))
    for (let i = 0; i < n; i++) {
      const adentro = i % 3 !== 2
      expect([i, vivoEn(i, 3)]).toEqual([i, !adentro])
      expect([i, vivoEn(i, 2), vivoEn(i, 4)]).toEqual([i, true, true])
    }
  })
})

describe('las marcas de los caminos de 1889 (#270)', () => {
  it('están en las marcas, son obra vial y viven solo en 1889', () => {
    expect(MARCAS.filter((m) => MARCAS_CAMINOS.includes(m))).toEqual([...MARCAS_CAMINOS])
    for (const m of MARCAS_CAMINOS) {
      expect([m.id, m.clase, m.nace, m.muere]).toEqual([m.id, 'obra-vial', 3, 4])
      expect(m.fuente).toMatch(/plano de Mestre de 1889/)
    }
  })

  it('el punto de cada marca es un vértice del eje de su camino', () => {
    for (const m of MARCAS_CAMINOS) {
      expect(EJES_CAMINOS_1889[m.id].flat().some(([x, y]) => x === m.x && y === m.y), m.id).toBe(true)
    }
  })

  it('cada marca tiene su ficha, con el texto de 1889', () => {
    for (const m of MARCAS_CAMINOS) {
      expect(FICHAS[m.id]?.textos.map(([e]) => e), m.id).toEqual([3])
      expect(FICHAS[m.id].textos[0][1]).toMatch(/plano de Mestre de 1889/)
    }
  })
})
