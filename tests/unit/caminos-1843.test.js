import { damero1843SinArboles } from '../../src/hitos/datos/calles-jesurun.js'
import { describe, it, expect, beforeAll } from 'vitest'
import { caminos1843, EJES_CAMINOS_1843, TRAMOS_CAMINOS_1843 } from '../../src/hitos/datos/caminos-1843.js'
import { ANCHO_CAMINO_M, SIN_ARBOLES_M } from '../../src/hitos/datos/caminos-1889.js'
import { suprimirArbolesDeHitos } from '../../src/hitos/suprimir-arboles.js'
import { MARCO_TRANVIAS } from '../../src/hitos/datos/tranvias.js'
import { TIERRA, LADO_MAXIMO_M, aMetrosDelMarco } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_CAMINOS_1843 } from '../../src/caminos-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { EPOCA, tramosDeVia } from '../../src/hidrografia-epocas.js'
import { EJE_CANDELARIA_1843 } from '../../src/hitos/datos/candelaria-1843.js'
import { indexarEsquinas, resolver, sugerir } from '../../src/buscador.js'
import { lugaresDe } from '../../src/buscador/lugares.js'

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

/** Los tramos de un camino en 1843: su eje, cortado solo por el agua acreditada en 1843 (R10). */
const tramosDe = (id) => (EJES_CAMINOS_1843[id] ?? []).flatMap((eje) => tramosDeVia(eje, EPOCA[1843]))
/** Si un punto está dentro de un polígono (regla par-impar). */
const dentro = ([x, y], poligono) => poligono.reduce((adentro, [x1, y1], i) => {
  const [x2, y2] = poligono[(i + poligono.length - 1) % poligono.length]
  return (y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1) ? !adentro : adentro
}, false)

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

  it('trae el camino de Catia, dentro de la hoja calzada de 1843, y el de Sabana Grande', () => {
    expect(Object.keys(EJES_CAMINOS_1843)).toEqual(['camino-de-catia-1843', 'camino-de-sabana-grande-1843', 'camino-de-la-vega-1843'])
    const [x0, y0, x1, y1] = [6202, 4136, 11596, 9672] // el recorte de fuentes/derivados/1843/calzado.json
    for (const eje of tramosDe('camino-de-catia-1843')) {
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
    expect(tramosDe('camino-de-catia-1843').reduce((s, e) => s + largoM(e), 0)).toBeCloseTo(560, 0)
  })

  it('la franja tiene el ancho del camino: ningún vértice se aparta de su eje más de medio ancho', () => {
    const aMetros = aMetrosDelMarco(MARCO_TRANVIAS)
    const ejes = TRAMOS_CAMINOS_1843.map((eje) => eje.map(aMetros))
    const triangulos = caminos1843.partes[0].triangulos
    expect(triangulos.length).toBeGreaterThan(0)
    for (const t of triangulos) {
      for (const v of t) expect(Math.min(...ejes.map((e) => aEje(v, e)))).toBeLessThan(ANCHO_CAMINO_M / 2 + 0.02) // el inglete de un quiebre de 15°
      for (let i = 0; i < 3; i++) expect(Math.hypot(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1])).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
    }
  })

  it('no entra en ninguna manzana del sitio en 1843: su orilla queda a más de 4 m del borde', () => {
    for (const eje of tramosDe('camino-de-catia-1843')) {
      for (const [id, poligono] of Object.entries(MANZANAS_1843)) {
        expect(ejeAPoligono(eje, poligono) * METRO - ANCHO_CAMINO_M / 2, id).toBeGreaterThan(4)
      }
    }
  })

  it('reserva su franja y 2 m a cada lado de árboles, solo en 1843', () => {
    expect(caminos1843.sinArboles).toHaveLength(TRAMOS_CAMINOS_1843.length + damero1843SinArboles.length)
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

/**
 * El camino de Sabana Grande (la y de la leyenda) en el facsímil de Jesurún: el medio de la banda blanca entre las dos
 * líneas del camino que sale al este del puente de Anauco (f), un perfil por columna del facsímil, llevado al mosaico de
 * 1936 con el calce del plano (`Calce.a_1936`, la misma proyección que la referencia de manzanas de 1843,
 * tools/geo/referencia_1843.py). Desde el primer perfil al este del puente (columna 4445) hasta el último que el plano
 * de 1889 confirma (columna 4943). Faltan los perfiles donde la banda mide menos de 6 px (una mancha o el rayado de una
 * huerta dentro del camino) y, entre las columnas 4715 y 4805, donde el camino no tiene línea por el norte
 * (docs/caminos-1843.md).
 */
const SECCIONES_SG = [
  [11612.0, 7251.2], [11646.4, 7258.5], [11680.9, 7264.7], [11715.9, 7268.6], [11750.4, 7274.8], [11784.8, 7280.9],
  [11956.0, 7315.8], [12024.1, 7331.3], [12058.2, 7338.5], [12091.7, 7348.9], [12125.1, 7359.4], [12192.6, 7377.0],
  [12226.7, 7384.2], [12431.2, 7425.8], [12444.9, 7428.6], [12458.2, 7432.6], [12472.1, 7434.3], [12485.5, 7438.2],
  [12498.9, 7442.2], [12512.5, 7445.0], [12525.9, 7449.0], [12539.2, 7452.9], [12552.6, 7456.8], [12566.0, 7460.8],
  [12578.9, 7466.9], [12592.3, 7470.9], [12605.5, 7475.9], [12618.1, 7483.2], [12631.3, 7488.2], [12644.2, 7494.4],
  [12657.4, 7499.4], [12669.8, 7507.8], [12682.5, 7515.0], [12695.2, 7522.3], [12707.6, 7530.7], [12720.1, 7539.0],
  [12732.8, 7546.3],
]
/** Los perfiles siguientes, de la columna 4949 al marco del dibujo (4983), que no se dibujan. */
const SECCIONES_SG_FUERA = [
  [12744.8, 7556.9], [12757.2, 7565.2], [12769.7, 7573.6], [12781.7, 7584.2], [12793.6, 7594.8], [12805.9, 7604.2],
  [12814.5, 7608.3],
]

/**
 * El mismo camino en el plano de Mestre de 1889 calzado (fuentes/derivados/1889/calzado.tif, p90 13,11 m): el medio de
 * las dos líneas del doble trazo, un perfil cada 25 px del mosaico. Faltan los perfiles donde el plano no dibuja las dos
 * líneas (de x 12310 a 12410 y de 12735 a 12835).
 */
const EJE_1889 = [
  [11560, 7210.0], [11585, 7215.5], [11610, 7222.8], [11635, 7229.8], [11660, 7237.2], [11685, 7243.0], [11710, 7250.2],
  [11735, 7256.8], [11760, 7262.8], [11785, 7269.0], [11810, 7274.5], [11835, 7280.0], [11860, 7285.5], [11885, 7290.8],
  [11910, 7296.0], [11935, 7300.8], [11960, 7305.8], [11985, 7310.5], [12010, 7315.0], [12035, 7317.5], [12060, 7324.2],
  [12085, 7328.8], [12110, 7335.0], [12135, 7344.8], [12160, 7354.5], [12185, 7364.2], [12210, 7374.0], [12235, 7383.2],
  [12260, 7393.0], [12285, 7402.5], [12310, 7404.0], [12410, 7453.5], [12435, 7458.0], [12460, 7462.0], [12485, 7466.2],
  [12510, 7470.8], [12535, 7475.5], [12560, 7480.2], [12585, 7485.0], [12610, 7489.8], [12635, 7494.5], [12660, 7499.0],
  [12685, 7503.8], [12710, 7508.8], [12735, 7516.5], [12835, 7532.8],
]
const P90_CALCE_1843_M = 18.27 // fuentes/derivados/1843/calzado.json

/**
 * Las manzanas del sitio en 1843 junto al camino (fuentes/derivados/epocas/manzanas-1843-informe.json de los datos del
 * 9-12-2026): su `limite`, el borde de la referencia de 1843, redondeado a 0,1 px. Las tres U1843 son las huertas que el
 * plano dibuja a los dos lados del camino.
 */
const MANZANAS_SG = {
  'U1843-0203-A0': [[12257.8, 7371.1], [11852.8, 7286.0], [11868.1, 7210.8], [11887.5, 7214.9], [12082.3, 7255.9], [12082.3, 7255.8], [12273.3, 7295.8]],
  'U1843-0204-A0': [[12137.8, 7366.7], [12134.2, 7384.1], [11842.8, 7322.9], [11846.5, 7305.4]],
  'U1843-0205-A0': [[12522.9, 7440.3], [12415.4, 7410.9], [12425.9, 7360.0], [12636.9, 7403.9], [12623.6, 7468.2]],
}

describe('el camino de Sabana Grande del plano de 1843 (#270)', () => {
  let eje = []
  beforeAll(() => { [eje = []] = EJES_CAMINOS_1843['camino-de-sabana-grande-1843'] ?? [] })

  it('el eje pasa a menos de 1,5 m del medio de cada perfil del camino', () => {
    for (const p of SECCIONES_SG) expect(aEje(p, eje) * METRO, `${p}`).toBeLessThan(1.5)
  })

  it('empieza en el primer perfil al este del puente y termina en el último que el plano de 1889 confirma: unos 583 m', () => {
    expect(eje[0]).toEqual(SECCIONES_SG[0])
    expect(eje.at(-1)).toEqual(SECCIONES_SG.at(-1))
    expect(largoM(eje)).toBeCloseTo(582.7, 0)
    // ninguna agua acreditada en 1843 lo corta: lo que se dibuja es el eje entero
    expect(tramosDe('camino-de-sabana-grande-1843').reduce((s, e) => s + largoM(e), 0)).toBeCloseTo(582.7, 0)
  })

  it('sigue la salida de la Alcabala de Candelaria del otro lado del puente de Anauco, sin pisarla', () => {
    const fin = EJE_CANDELARIA_1843.at(-1)
    const salto = Math.hypot(eje[0][0] - fin[0], eje[0][1] - fin[1]) * METRO
    expect(salto).toBeGreaterThan(ANCHO_CAMINO_M)
    expect(salto).toBeLessThan(50) // el puente de Anauco (f) y el cauce, que no se dibujan
    expect(eje[0][0]).toBeGreaterThan(fin[0])
  })

  it('fuera del calce, cada perfil cae a menos del p90 del calce de 1843 del mismo camino en el plano de 1889', () => {
    for (const p of SECCIONES_SG) expect(aEje(p, EJE_1889) * METRO, `${p}`).toBeLessThan(P90_CALCE_1843_M)
    // los siguientes ya no: el dibujo de 1843 se curva hacia el marco y el de 1889 sigue recto
    for (const p of SECCIONES_SG_FUERA) expect(aEje(p, EJE_1889) * METRO, `${p}`).toBeGreaterThan(P90_CALCE_1843_M)
  })

  it('no entra en las huertas que lo bordean: su orilla queda a más de medio metro de su borde', () => {
    for (const [id, poligono] of Object.entries(MANZANAS_SG)) {
      for (const p of eje) expect(dentro(p, poligono), `${id} ${p}`).toBe(false)
      expect(ejeAPoligono(eje, poligono) * METRO - ANCHO_CAMINO_M / 2, id).toBeGreaterThan(0.5)
    }
  })
})

describe('las marcas y las fichas de los caminos de 1843 (#270)', () => {
  it('está en las marcas, es obra vial y vive solo en 1843', () => {
    expect(MARCAS_CAMINOS_1843.map((m) => m.id)).toEqual(['camino-de-catia-1843', 'camino-de-la-vega-1843', 'camino-de-sabana-grande-1843'])
    expect(MARCAS.filter((m) => MARCAS_CAMINOS_1843.includes(m))).toEqual([...MARCAS_CAMINOS_1843])
    for (const m of MARCAS_CAMINOS_1843) {
      expect([m.clase, m.nace, m.muere]).toEqual(['obra-vial', 2, 3])
      expect(m.fuente).toMatch(/Jesurún/)
    }
    const signo = (id) => MARCAS_CAMINOS_1843.find((m) => m.id === id).fuente
    expect(signo('camino-de-catia-1843')).toMatch(/ȝ̃/)
    expect(signo('camino-de-sabana-grande-1843')).toMatch(/\(y «Camino de Sabana Grande»\)/)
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

// CodeRabbit en #771: el hito agrupa los dos caminos en el origen compartido del trazado (MARCO_TRANVIAS, la Plaza
// Bolívar), así que el buscador llevaba «Sabana Grande» a más de 1 km del camino. Cada camino entra al buscador con
// el punto de su marca; la geometría sigue en el marco compartido.
describe('el buscador lleva a cada camino de 1843, no al origen del hito (#270)', () => {
  const indice = indexarEsquinas([], { metro: METRO, plaza: [MARCO_TRANVIAS.x, MARCO_TRANVIAS.y], lugares: lugaresDe(HITOS) })
  const marca = (id) => MARCAS_CAMINOS_1843.find((m) => m.id === id)

  it('la geometría sigue en el marco compartido', () => {
    expect([caminos1843.x, caminos1843.y]).toEqual([MARCO_TRANVIAS.x, MARCO_TRANVIAS.y])
  })

  it('el nombre de cada camino lleva en 1843 al punto de la marca de su camino', () => {
    for (const [consulta, id] of [['Camino de Sabana Grande', 'camino-de-sabana-grande-1843'], ['Camino de Catia', 'camino-de-catia-1843']]) {
      const { lugar } = resolver(indice, consulta, { epoca: 2 })
      expect(lugar?.id, consulta).toBe(id)
      expect(lugar.px, consulta).toEqual([marca(id).x, marca(id).y])
      expect([lugar.nace, lugar.muere], consulta).toEqual([2, 3])
    }
  })

  it('al escribir «Sabana Grande», la sugerencia del camino lleva al punto de su marca', () => {
    const id = 'camino-de-sabana-grande-1843'
    const s = sugerir(indice, 'Sabana Grande', 20, { epoca: 2 }).find((x) => x.resultado.lugar?.id === id)
    expect(s?.texto).toBe('Camino de Sabana Grande')
    expect(s.resultado.px).toEqual([marca(id).x, marca(id).y])
  })

  it('ninguna sugerencia de los caminos de 1843 lleva al origen del hito', () => {
    const sugerencias = ['Sabana Grande', 'Catia', 'Caminos de Catia'].flatMap((c) => sugerir(indice, c, 20, { epoca: 2 }))
    const deCaminos = sugerencias.filter((s) => s.resultado.lugar?.id?.endsWith('-1843') || s.resultado.lugar?.id === caminos1843.id)
    expect(deCaminos.length).toBeGreaterThan(0)
    for (const s of deCaminos) expect(s.resultado.px, s.texto).not.toEqual([MARCO_TRANVIAS.x, MARCO_TRANVIAS.y])
  })
})
