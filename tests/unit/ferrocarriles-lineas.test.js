import { describe, test, expect } from 'vitest'
import { lineasFerrocarril, lineas, MARCO_LINEAS, puentesCentral, puentesCalvario, puentesCatia, ANCHO_TRAZO_PUENTE_M } from '../../src/hitos/datos/ferrocarriles-lineas.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'
import { VIAS_1889 } from '../../src/hitos/datos/ferrocarriles-vias-1889.js'
import { VIAS_1911 } from '../../src/hitos/datos/ferrocarriles-vias-1911.js'
import { lechoDeVia } from '../../src/hitos/datos/ferrocarriles.js'
import { ALTO_SUELO_M, LADO_MAXIMO_M, PIEDRA } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import GEO from '../../docs/ferrocarriles-georreferencia.json'

const METRO = 0.5
const LINEAS = ['catia', 'calvario', 'sabana-grande', 'bella-vista']
const LINEAS_1889 = ['la-guaira', 'gran-ferrocarril', 'central', 'el-valle']
const LINEAS_1911 = ['la-guaira', 'gran-ferrocarril', 'central']
const RECORTE_1889 = [5853, 2729, 15838, 10555] // el calce del plano de Mestre (docs/ferrocarriles-georreferencia.json)
const RECORTE_1911 = [1900, 2353, 16387, 13458] // el calce del plano de Razetti
const distanciaM = ([x, y], [a, b]) => Math.hypot(a - x, b - y) * METRO
const puntas = (vias) => vias.flatMap((v) => [v[0], v.at(-1)])
const lado = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1])

describe('las vías fuera de los patios, leídas en el plano de 1936 (#273)', () => {
  test('el plano de 1936 deja dos tramos en Catia y uno en cada otra línea', () => {
    for (const l of LINEAS) {
      expect(Object.keys(VIAS[l]), l).toEqual(['1936'])
      expect(VIAS[l]['1936']).toHaveLength(l === 'catia' ? 2 : 1)
      expect(VIAS[l]['1936'][0].length).toBeGreaterThan(10)
    }
  })

  test('cada una empalma con su patio: a menos de 3 m de una punta de las vías de 1936 del patio', () => {
    const empalme = { 'bella-vista': ['palo-grande', 0], catia: ['la-guaira', 0], calvario: ['palo-grande', -1], 'sabana-grande': ['central', 0] }
    for (const [l, [patio, i]] of Object.entries(empalme)) {
      const punta = VIAS[l]['1936'][0].at(i)
      const cerca = Math.min(...puntas(VIAS[patio]['1936']).map((p) => distanciaM(punta, p)))
      expect(cerca, l).toBeLessThan(3)
    }
  })

  test('la del Gran Ferrocarril no entra al túnel: empieza en la boca sur, al pie de El Calvario, y no sube más', () => {
    const via = VIAS.calvario['1936'][0]
    expect(distanciaM(via[0], [7042, 7410])).toBeLessThan(3)
    expect(Math.min(...via.map(([, y]) => y))).toBeGreaterThanOrEqual(7405)
  })

  test('la del Central llega al borde del dibujo del plano de 1936, en Sabana Grande', () => {
    expect(VIAS['sabana-grande']['1936'][0].at(-1)[0]).toBeGreaterThanOrEqual(18280)
  })

  test('el dossier mide cada línea: largo y lo que pisa de las manzanas de 1936 y de 1946', () => {
    for (const l of LINEAS) {
      const m = GEO.medicion[`${l}-1936`]
      expect(m, l).toBeTruthy()
      expect(m.vias).toBe(VIAS[l]['1936'].length)
      expect(Object.keys(m.pisa)).toEqual(['1936', '1946'])
      const largo = VIAS[l]['1936'].reduce((total, via) => total + via.slice(1).reduce((s, p, i) => s + lado(via[i], p), 0) * METRO, 0)
      expect(Math.abs(m.largoM - largo)).toBeLessThanOrEqual(1)
    }
  })
})

describe('las líneas como hito de suelo (#273)', () => {
  test('está en HITOS una vez y pasa la validación', () => {
    expect(lineas).toEqual([lineasFerrocarril])
    expect(HITOS.filter((h) => h.id === 'lineas-ferrocarril')).toEqual([lineasFerrocarril])
    expect(validarHitos(lineas, { ancho: 18600, alto: 14800 })).toEqual([])
    expect([MARCO_LINEAS.x, MARCO_LINEAS.y]).toEqual([8968.2, 6839]) // la Plaza Bolívar
  })

  test('no reserva ni retira nada: planta vacía, se camina', () => {
    expect(lineasFerrocarril.planta).toEqual([])
    expect(lineasFerrocarril.transitable).toBe(true)
    expect(lineasFerrocarril.suprime).toBeUndefined()
  })

  test('una losa de piedra por línea: las de 1936 siguen en 1946 y las de 1889 y 1911 viven solo en su época', () => {
    expect([lineasFerrocarril.nace, lineasFerrocarril.muere]).toEqual([3, 0])
    expect(lineasFerrocarril.partes).toHaveLength(LINEAS.length + LINEAS_1889.length + LINEAS_1911.length)
    expect(lineasFerrocarril.partes.map((p) => [p.nace, p.muere])).toEqual([
      ...LINEAS.map(() => [5, 0]), ...LINEAS_1889.map(() => [3, 4]), ...LINEAS_1911.map(() => [4, 5]),
    ])
    for (const p of lineasFerrocarril.partes) {
      expect(p.tipo).toBe('suelo')
      expect(p.alto).toBe(ALTO_SUELO_M)
      expect(p.color).toBe(PIEDRA)
      expect(p.triangulos.length).toBeGreaterThan(20)
      for (const t of p.triangulos) for (let i = 0; i < 3; i++) expect(lado(t[i], t[(i + 1) % 3])).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-6)
    }
  })

  test('cita sus planos y fuentes con enlace, y dice lo que no se dibuja', () => {
    expect(lineasFerrocarril.fuente).toMatch(/archive\.org\/details\/WCWdb_18053/)
    expect(lineasFerrocarril.fuente).toMatch(/acading\.org\.ve/)
    const v = lineasFerrocarril.verificar.join(' ')
    for (const palabra of [/túnel/, /1946/, /ancho del lecho/, /1911/, /Antímano/]) expect(v).toMatch(palabra)
  })
})

describe('las vías fuera de los patios en el plano de Mestre de 1889 (#273)', () => {
  const largoM = (v) => v.slice(1).reduce((s, p, i) => s + lado(v[i], p), 0) * METRO

  test('las cuatro «líneas férreas» del texto del plano, cada una con su vía; el Gran Ferrocarril, partida por el túnel', () => {
    expect(Object.keys(VIAS_1889)).toEqual(LINEAS_1889)
    expect(LINEAS_1889.map((l) => VIAS_1889[l].length)).toEqual([1, 2, 1, 1])
    const [x0, y0, x1, y1] = RECORTE_1889
    for (const vias of Object.values(VIAS_1889)) for (const v of vias) for (const [x, y] of v) {
      expect(x >= x0 && x <= x1 && y >= y0 && y <= y1).toBe(true)
    }
  })

  test('las que salen de un patio empalman con la punta de su vía de 1889', () => {
    const empalme = { 'la-guaira': [VIAS_1889['la-guaira'][0][0], 'la-guaira'], 'gran-ferrocarril': [VIAS_1889['gran-ferrocarril'][0][0], 'la-guaira'], central: [VIAS_1889.central[0][0], 'central'] }
    for (const [l, [punta, patio]] of Object.entries(empalme)) {
      expect(Math.min(...puntas(VIAS[patio]['1889']).map((p) => distanciaM(punta, p))), l).toBeLessThan(1)
    }
  })

  test('entre las dos bocas del túnel de El Calvario no hay losa', () => {
    const { bocaNorte, bocaSur, largoEnElPlanoM } = GEO.lineas1889.tunel
    const [norte, sur] = VIAS_1889['gran-ferrocarril']
    expect(distanciaM(norte.at(-1), bocaNorte)).toBeLessThan(1)
    expect(distanciaM(sur[0], bocaSur)).toBeLessThan(1)
    expect(Math.round(distanciaM(bocaNorte, bocaSur))).toBe(largoEnElPlanoM)
    // ningún vértice de ninguna vía de 1889 cae en el tramo del túnel (a más de 5 m de las dos bocas y entre ellas)
    const [ax, ay] = bocaNorte
    const [bx, by] = bocaSur
    const largo = Math.hypot(bx - ax, by - ay)
    for (const vias of Object.values(VIAS_1889)) for (const v of vias) for (const [x, y] of v) {
      const t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / largo ** 2
      const d = Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / largo * METRO
      expect(t > 10 / largo && t < 1 - 10 / largo && d < 10).toBe(false)
    }
  })

  test('la del Gran Ferrocarril llega al borde oeste del calce y la del Valle sale de su estación, junto al Puente de Hierro', () => {
    expect(VIAS_1889['gran-ferrocarril'][1].at(-1)[0]).toBeLessThanOrEqual(RECORTE_1889[0] + 5)
    expect(distanciaM(VIAS_1889['el-valle'][0][0], [9295, 9662])).toBeLessThan(1)
  })

  test('el dossier trae las guías y el largo de cada vía, y mide lo que pisan de las manzanas de 1889', () => {
    const { guias, largoM: largos } = GEO.lineas1889
    expect(Object.keys(guias)).toEqual(LINEAS_1889)
    for (const l of LINEAS_1889) {
      expect(guias[l]).toHaveLength(VIAS_1889[l].length)
      VIAS_1889[l].forEach((v, i) => expect(Math.abs(largos[l][i] - largoM(v)), l).toBeLessThanOrEqual(1))
      const m = GEO.medicion[`${l}-fuera-1889`]
      expect(m.vias).toBe(VIAS_1889[l].length)
      expect(Object.keys(m.pisa)).toEqual(['1889'])
    }
  })

  test('cita el texto del plano y dice que la del Gran Ferrocarril es una lectura con indicios', () => {
    expect(lineasFerrocarril.fuente).toContain('parten cuatro líneas férreas')
    expect(lineasFerrocarril.fuente).toContain('Antímano (Gran Ferrocarril de Venezuela)')
    expect(lineasFerrocarril.fuente).toMatch(/commons\.wikimedia\.org/)
    const v = lineasFerrocarril.verificar.join(' ')
    expect(v).toMatch(/inferencia/)
    expect(v).toMatch(/1890/)
    expect(v).toMatch(/El Valle/)
  })
})

describe('las vías fuera de los patios en el plano de Razetti de 1911 (#273)', () => {
  const largoM = (v) => v.slice(1).reduce((s, p, i) => s + lado(v[i], p), 0) * METRO
  const cercaDe = (punta, vias) => Math.min(...puntas(vias).map((p) => distanciaM(punta, p)))

  test('las tres líneas con el signo «Ferrocarriles»; el Gran Ferrocarril, en tres vías', () => {
    expect(Object.keys(VIAS_1911)).toEqual(LINEAS_1911)
    expect(LINEAS_1911.map((l) => VIAS_1911[l].length)).toEqual([1, 3, 1])
    const [x0, y0, x1, y1] = RECORTE_1911
    for (const vias of Object.values(VIAS_1911)) for (const v of vias) for (const [x, y] of v) {
      expect(x >= x0 && x <= x1 && y >= y0 && y <= y1).toBe(true)
    }
  })

  test('empalman con las puntas de los patios de 1911: Estación Caracas al norte y al sur, Palo Grande al este y al oeste', () => {
    const [norte, este, oeste] = VIAS_1911['gran-ferrocarril']
    expect(cercaDe(VIAS_1911['la-guaira'][0][0], VIAS['la-guaira']['1911'])).toBeLessThan(1)
    expect(cercaDe(norte[0], VIAS['la-guaira']['1911'])).toBeLessThan(1)
    expect(cercaDe(este.at(-1), VIAS['palo-grande']['1911'])).toBeLessThan(1)
    expect(cercaDe(oeste[0], VIAS['palo-grande']['1911'])).toBeLessThan(1)
  })

  test('entre las dos barras del túnel de El Calvario no hay losa, y la boca sur cae donde empieza la vía de 1936', () => {
    const { bocaNorte, bocaSur, largoEnElPlanoM } = GEO.lineas1911.tunel
    const [norte, sur] = VIAS_1911['gran-ferrocarril']
    expect(distanciaM(norte.at(-1), bocaNorte)).toBeLessThan(1)
    expect(distanciaM(sur[0], bocaSur)).toBeLessThan(1)
    expect(Math.round(distanciaM(bocaNorte, bocaSur))).toBe(largoEnElPlanoM)
    expect(distanciaM(bocaSur, VIAS.calvario['1936'][0][0])).toBeLessThan(30)
    const [ax, ay] = bocaNorte
    const [bx, by] = bocaSur
    const largo = Math.hypot(bx - ax, by - ay)
    for (const vias of Object.values(VIAS_1911)) for (const v of vias) for (const [x, y] of v) {
      const t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / largo ** 2
      const d = Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / largo * METRO
      expect(t > 10 / largo && t < 1 - 10 / largo && d < 10).toBe(false)
    }
  })

  test('la de La Guaira sale al oeste, más allá de Agua Salud, y la del Gran Ferrocarril, al suroeste del Matadero', () => {
    expect(VIAS_1911['la-guaira'][0].at(-1)[0]).toBeLessThan(4900)
    expect(VIAS_1911['gran-ferrocarril'][2].at(-1)[0]).toBeLessThan(3000)
    expect(VIAS_1911['gran-ferrocarril'][2].at(-1)[1]).toBeGreaterThan(9600)
    expect(VIAS_1911.central[0].at(-1)[0]).toBeGreaterThan(14250)
  })

  test('el dossier trae las guías y el largo de cada vía, y mide lo que pisan de las manzanas de 1911', () => {
    const { guias, largoM: largos } = GEO.lineas1911
    expect(Object.keys(guias)).toEqual(LINEAS_1911)
    for (const l of LINEAS_1911) {
      expect(guias[l]).toHaveLength(VIAS_1911[l].length)
      VIAS_1911[l].forEach((v, i) => expect(Math.abs(largos[l][i] - largoM(v)), l).toBeLessThanOrEqual(1))
      const m = GEO.medicion[`${l}-fuera-1911`]
      expect(m.vias).toBe(VIAS_1911[l].length)
      expect(Object.keys(m.pisa)).toEqual(['1911'])
    }
  })

  test('cita el plano de Razetti con su enlace y el signo de su leyenda', () => {
    expect(lineasFerrocarril.fuente).toMatch(/maps\.princeton\.edu\/catalog\/princeton-05741v14j/)
    expect(lineasFerrocarril.fuente).toContain('«Ferrocarriles»')
    expect(lineasFerrocarril.fuente).toContain('G. F. V.')
    expect(lineasFerrocarril.fuente).toContain('F. L. G. C.')
    const v = lineasFerrocarril.verificar.join(' ')
    expect(v).toMatch(/plano de Razetti/)
    expect(v).not.toMatch(/En 1911 no hay vías fuera de los patios/)
  })
})

describe('las fichas de las tres estaciones cuentan las vías de 1911 (#273)', () => {
  const texto1911 = (fichas, id) => fichas[id].textos.find(([epoca]) => epoca === 4)[1]

  test('la del Central ya no dice que en 1911 no se ve ninguna vía', async () => {
    const { FICHAS_ESTE } = await import('../../src/este-fichas.js')
    const t = texto1911(FICHAS_ESTE, 'fc-central')
    expect(t).not.toMatch(/no ves ninguna/)
    expect(t).toMatch(/al este/)
  })

  test('las de Caño Amarillo y Palo Grande cuentan la vía de La Guaira, el túnel y la que sale hacia Antímano', async () => {
    const { FICHAS_OESTE } = await import('../../src/oeste-fichas.js')
    expect(texto1911(FICHAS_OESTE, 'cano-amarillo')).toMatch(/Agua Salud/)
    expect(texto1911(FICHAS_OESTE, 'cano-amarillo')).toMatch(/túnel/)
    expect(texto1911(FICHAS_OESTE, 'palo-grande')).toMatch(/Antímano/)
    expect(texto1911(FICHAS_OESTE, 'palo-grande')).toMatch(/El Calvario/)
  })
})

test('el signo del puente al suroeste del Antiguo Matadero queda a ambos lados de la vía desde 1936', () => {
  const parte = lineasFerrocarril.partes[LINEAS.indexOf('bella-vista')]
  const vertices = parte.triangulos.flat()
  for (const [x, y] of [[3302, 9323], [3332, 9323]]) {
    expect(vertices.some(([a, b]) => Math.hypot(MARCO_LINEAS.x + a / METRO - x, MARCO_LINEAS.y + b / METRO - y) < 0.01)).toBe(true)
  }
  expect([parte.nace, parte.muere]).toEqual([5, 0])
})

test('en las curvas de Blandín se respeta la interrupción del dibujo y el tren termina antes del vacío', async () => {
  const { RUTAS } = await import('../../src/trenes/rutas.js')
  const [subida, salida] = VIAS.catia['1936']
  expect(subida.at(-1)).toEqual([2473, 1439])
  expect(salida[0]).toEqual([2140, 1382])
  expect(salida.at(-1)).toEqual([598, 1645])
  for (const r of RUTAS.filter(r => r.linea === 'la-guaira' && r.epoca >= 5)) {
    expect(r.puntos.at(-1)).toEqual(subida.at(-1))
    expect(r.fin.motivo).toContain('Blandín')
  }
})

describe('los puentes del Central sobre las quebradas de Sabana Grande, en el plano de 1936 (#273)', () => {
  const via = () => VIAS['sabana-grande']['1936'][0]
  // Lado de p respecto de la vía, en el lado más cercano: > 0 al sur (y crece hacia el sur), < 0 al norte.
  const ladoDe = ([x, y]) => {
    let mejor = { d: Infinity, s: 0 }
    const v = via()
    for (let i = 1; i < v.length; i++) {
      const [[ax, ay], [bx, by]] = [v[i - 1], v[i]]
      const [dx, dy] = [bx - ax, by - ay]
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
      const d = Math.hypot(ax + t * dx - x, ay + t * dy - y)
      if (d < mejor.d) mejor = { d, s: Math.sign(dx * (y - ay) - dy * (x - ax)) }
    }
    return mejor
  }
  const medio = (t) => [(t[0][0] + t.at(-1)[0]) / 2, (t[0][1] + t.at(-1)[1]) / 2]

  test('son dos, sobre las quebradas que el plano rotula Canoa y Maripérez, cada uno con sus dos trazos', () => {
    expect(puentesCentral.map((p) => p.quebrada)).toEqual(['Canoa', 'Maripérez'])
    for (const p of puentesCentral) expect(p.trazos, p.quebrada).toHaveLength(2)
  })

  test('los dos trazos de cada signo quedan uno a cada lado de la vía, a menos de 8 m de ella', () => {
    for (const p of puentesCentral) {
      const [norte, sur] = p.trazos.map((t) => ladoDe(medio(t)))
      expect(norte.s, p.quebrada).toBe(-1)
      expect(sur.s, p.quebrada).toBe(1)
      for (const l of [norte, sur]) expect(l.d * METRO, p.quebrada).toBeLessThan(8)
    }
  })

  test('cada trazo es corto, como el signo del plano (de 10 a 20 m), y abre sus extremos hacia afuera', () => {
    for (const p of puentesCentral) {
      for (const [i, t] of p.trazos.entries()) {
        const largo = t.slice(1).reduce((s, q, j) => s + lado(t[j], q), 0) * METRO
        expect(largo, p.quebrada).toBeGreaterThan(10)
        expect(largo, p.quebrada).toBeLessThan(20)
        const lejos = (q) => ladoDe(q).d
        // las puntas quedan más lejos de la vía que el tramo del medio: el signo abre hacia afuera
        expect(lejos(t[0]), `${p.quebrada} ${i}`).toBeGreaterThan(lejos(t[1]))
        expect(lejos(t.at(-1)), `${p.quebrada} ${i}`).toBeGreaterThan(lejos(t.at(-2)))
      }
    }
  })

  test('se dibujan con la vía del Central, desde 1936 y también en 1946, con el grosor del trazo', () => {
    const parte = lineasFerrocarril.partes[LINEAS.indexOf('sabana-grande')]
    expect([parte.nace, parte.muere]).toEqual([5, 0])
    expect(ANCHO_TRAZO_PUENTE_M).toBe(1)
    const vertices = parte.triangulos.flat()
    for (const p of puentesCentral) {
      for (const [x, y] of p.trazos.flat()) {
        const cerca = vertices.some(([a, b]) => Math.hypot(MARCO_LINEAS.x + a / METRO - x, MARCO_LINEAS.y + b / METRO - y) < 2)
        expect(cerca, `${p.quebrada} (${x}, ${y})`).toBe(true)
      }
    }
  })

  test('la vía y la evidencia dicen qué se dibuja y qué no: la quebrada junto a Los Cedros, sin signo de puente', () => {
    const texto = lineasFerrocarril.verificar.join(' ')
    expect(texto).toMatch(/Canoa/)
    expect(texto).toMatch(/Maripérez/)
    expect(texto).toMatch(/Los Cedros/)
    const puentes = GEO.puentesCentral1936
    expect(puentes.puentes.map((p) => p.quebrada)).toEqual(['Canoa', 'Maripérez'])
    expect(puentes.sinSigno.map((p) => p.donde)).toHaveLength(1)
  })
})

describe('los signos de puente en la vía del Gran Ferrocarril entre El Calvario y Palo Grande, en el plano de 1936 (#273)', () => {
  const via = () => VIAS.calvario['1936'][0]
  // Lado de p respecto de la vía, en el lado más cercano (1 a la derecha del sentido de la vía, -1 a la izquierda),
  // y cuánto camino de vía hay desde su arranque al pie de El Calvario hasta ahí.
  const ladoDe = ([x, y]) => {
    let mejor = { d: Infinity, s: 0, m: 0 }
    let recorrido = 0
    const v = via()
    for (let i = 1; i < v.length; i++) {
      const [[ax, ay], [bx, by]] = [v[i - 1], v[i]]
      const [dx, dy] = [bx - ax, by - ay]
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
      const d = Math.hypot(ax + t * dx - x, ay + t * dy - y)
      if (d < mejor.d) mejor = { d, s: Math.sign(dx * (y - ay) - dy * (x - ax)), m: (recorrido + t * Math.hypot(dx, dy)) * METRO }
      recorrido += Math.hypot(dx, dy)
    }
    return mejor
  }
  const medio = (t) => [(t[1][0] + t[2][0]) / 2, (t[1][1] + t[2][1]) / 2]
  const largoM = (t) => t.slice(1).reduce((s, q, j) => s + lado(t[j], q), 0) * METRO

  test('son dos: sobre el callejón «G» y en la calle Sucre, cada uno con sus dos trazos', () => {
    expect(puentesCalvario.map((p) => p.donde)).toEqual(['callejón «G»', 'calle Sucre'])
    for (const p of puentesCalvario) expect(p.trazos, p.donde).toHaveLength(2)
  })

  test('van en el orden de la vía, a unos 520 m y unos 1.000 m de su arranque al pie de El Calvario', () => {
    const [g, sucre] = puentesCalvario.map((p) => ladoDe(medio(p.trazos[0])).m)
    expect(g).toBeGreaterThan(500)
    expect(g).toBeLessThan(545)
    expect(sucre).toBeGreaterThan(975)
    expect(sucre).toBeLessThan(1020)
  })

  test('los dos trazos de cada signo quedan uno a cada lado de la vía, a menos de 8 m de ella', () => {
    for (const p of puentesCalvario) {
      const lados = p.trazos.map((t) => ladoDe(medio(t)))
      expect(lados.map((l) => l.s).sort(), p.donde).toEqual([-1, 1])
      for (const l of lados) expect(l.d * METRO, p.donde).toBeLessThan(8)
    }
  })

  test('cada trazo es corto, como el signo del plano (de 5 a 20 m entre sus codos), y abre sus extremos hacia afuera', () => {
    const evidencia = GEO.puentesCalvario1936.puentes
    for (const [k, p] of puentesCalvario.entries()) {
      for (const [i, t] of p.trazos.entries()) {
        // el largo entre los dos codos, sin las puntas dobladas: el que anota la evidencia
        const recto = largoM(t.slice(1, -1))
        expect(recto, p.donde).toBeGreaterThan(5)
        expect(recto, p.donde).toBeLessThan(20)
        expect(Math.abs(recto - evidencia[k].largoTrazosM[i]), `${p.donde} ${i}`).toBeLessThan(1)
        const lejos = (q) => ladoDe(q).d
        expect(lejos(t[0]), `${p.donde} ${i}`).toBeGreaterThan(lejos(t[1]))
        expect(lejos(t.at(-1)), `${p.donde} ${i}`).toBeGreaterThan(lejos(t.at(-2)))
      }
    }
  })

  test('se dibujan con la vía de El Calvario, desde 1936 y también en 1946, con el grosor del trazo', () => {
    const parte = lineasFerrocarril.partes[LINEAS.indexOf('calvario')]
    expect([parte.nace, parte.muere]).toEqual([5, 0])
    const vertices = parte.triangulos.flat()
    for (const p of puentesCalvario) {
      for (const [x, y] of p.trazos.flat()) {
        const cerca = vertices.some(([a, b]) => Math.hypot(MARCO_LINEAS.x + a / METRO - x, MARCO_LINEAS.y + b / METRO - y) < 2)
        expect(cerca, `${p.donde} (${x}, ${y})`).toBe(true)
      }
    }
  })

  test('la vía, la evidencia y la ficha de Palo Grande dicen qué se dibuja y qué no', async () => {
    const texto = lineasFerrocarril.verificar.join(' ')
    expect(texto).toMatch(/callejón «G»/)
    expect(texto).toMatch(/calle Sucre/)
    const puentes = GEO.puentesCalvario1936
    expect(puentes.puentes.map((p) => p.donde)).toEqual(['callejón «G»', 'calle Sucre'])
    for (const p of puentes.puentes) expect(p.debajo, p.donde).toBeTruthy()
    const { FICHAS_OESTE } = await import('../../src/oeste-fichas.js')
    const ficha = FICHAS_OESTE['palo-grande']
    const en1936 = ficha.textos.find(([e]) => e === 5)[1]
    expect(en1936).toMatch(/callejón «G»/)
  })
})

describe('los signos de puente en la vía de La Guaira por Catia, en el plano de 1936 (#273)', () => {
  const via = () => VIAS.catia['1936'][0]
  // Lado de p respecto de la vía, en el lado más cercano (1 a la derecha del sentido de la vía, -1 a la izquierda),
  // y cuánto camino de vía hay desde su empalme con el patio de Caño Amarillo hasta ahí.
  const ladoDe = ([x, y]) => {
    let mejor = { d: Infinity, s: 0, m: 0 }
    let recorrido = 0
    const v = via()
    for (let i = 1; i < v.length; i++) {
      const [[ax, ay], [bx, by]] = [v[i - 1], v[i]]
      const [dx, dy] = [bx - ax, by - ay]
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
      const d = Math.hypot(ax + t * dx - x, ay + t * dy - y)
      if (d < mejor.d) mejor = { d, s: Math.sign(dx * (y - ay) - dy * (x - ax)), m: (recorrido + t * Math.hypot(dx, dy)) * METRO }
      recorrido += Math.hypot(dx, dy)
    }
    return mejor
  }
  const medio = (t) => [(t[1][0] + t[2][0]) / 2, (t[1][1] + t[2][1]) / 2]
  const centro = (p) => { const [a, b] = p.trazos.map(medio); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
  const largoM = (t) => t.slice(1).reduce((s, q, j) => s + lado(t[j], q), 0) * METRO
  const DONDE = ['quebrada al sureste de Agua Salud', 'la subida, sin cauce dibujado', 'Qbda. Blandín', 'quebrada de la curva de Blandín', 'quebrada al norte de la curva de Blandín']

  test('son cinco, en el primer tramo de la vía, cada uno con sus dos trazos', () => {
    expect(puentesCatia.map((p) => p.donde)).toEqual(DONDE)
    for (const p of puentesCatia) expect(p.trazos, p.donde).toHaveLength(2)
  })

  test('van en el orden de la vía, a la distancia que anota la evidencia (±10 m), desde el empalme con el patio', () => {
    const evidencia = GEO.puentesCatia1936.puentes
    const metros = puentesCatia.map((p) => ladoDe(centro(p)).m)
    expect([...metros].sort((a, b) => a - b)).toEqual(metros)
    for (const [k, m] of metros.entries()) expect(Math.abs(m - evidencia[k].mDeVia), DONDE[k]).toBeLessThan(10)
    expect(metros[0]).toBeGreaterThan(1000)
    expect(metros.at(-1)).toBeLessThan(4800)
  })

  test('los dos trazos de cada signo quedan uno a cada lado de la vía, a menos de 8 m de ella', () => {
    for (const p of puentesCatia) {
      const lados = p.trazos.map((t) => ladoDe(medio(t)))
      expect(lados.map((l) => l.s).sort(), p.donde).toEqual([-1, 1])
      for (const l of lados) expect(l.d * METRO, p.donde).toBeLessThan(8)
    }
  })

  test('cada trazo es corto, como el signo del plano (de 4 a 20 m entre sus codos), y abre sus extremos hacia afuera', () => {
    const evidencia = GEO.puentesCatia1936.puentes
    for (const [k, p] of puentesCatia.entries()) {
      for (const [i, t] of p.trazos.entries()) {
        const recto = largoM(t.slice(1, -1))
        expect(recto, p.donde).toBeGreaterThan(4)
        expect(recto, p.donde).toBeLessThan(20)
        expect(Math.abs(recto - evidencia[k].largoTrazosM[i]), `${p.donde} ${i}`).toBeLessThan(1)
        const lejos = (q) => ladoDe(q).d
        expect(lejos(t[0]), `${p.donde} ${i}`).toBeGreaterThan(lejos(t[1]))
        expect(lejos(t.at(-1)), `${p.donde} ${i}`).toBeGreaterThan(lejos(t.at(-2)))
      }
    }
  })

  test('se dibujan con la vía de Catia, desde 1936 y también en 1946, con el grosor del trazo', () => {
    const parte = lineasFerrocarril.partes[LINEAS.indexOf('catia')]
    expect([parte.nace, parte.muere]).toEqual([5, 0])
    const vertices = parte.triangulos.flat()
    for (const p of puentesCatia) {
      for (const [x, y] of p.trazos.flat()) {
        const cerca = vertices.some(([a, b]) => Math.hypot(MARCO_LINEAS.x + a / METRO - x, MARCO_LINEAS.y + b / METRO - y) < 2)
        expect(cerca, `${p.donde} (${x}, ${y})`).toBe(true)
      }
    }
  })

  test('la vía, la evidencia y la ficha de Caño Amarillo dicen qué se dibuja y qué no', async () => {
    const texto = lineasFerrocarril.verificar.join(' ')
    expect(texto).toMatch(/Qbda\. Blandín/)
    expect(texto).toMatch(/celosía/)
    const puentes = GEO.puentesCatia1936
    expect(puentes.puentes.map((p) => p.donde)).toEqual(DONDE)
    for (const p of puentes.puentes) expect(p.debajo, p.donde).toBeTruthy()
    // los cruces de la vía con un trazo azul sin signo de puente quedan anotados, con su punto
    expect(puentes.sinSigno.length).toBeGreaterThanOrEqual(5)
    for (const c of puentes.sinSigno) expect(c.en, c.donde).toHaveLength(2)
    const { FICHAS_OESTE } = await import('../../src/oeste-fichas.js')
    const en1936 = FICHAS_OESTE['cano-amarillo'].textos.find(([e]) => e === 5)[1]
    expect(en1936).toMatch(/signos? de puente/)
  })
})

describe('los cruces de la vía de La Guaira en el plano de Razetti de 1911 (#273)', () => {
  const via = () => VIAS_1911['la-guaira'][0]
  // Lo más cerca que pasa la vía de 1911 de p (m) y cuánto camino de vía hay hasta ahí desde la punta del patio (m).
  const sobreLaVia = ([x, y], v = via()) => {
    let mejor = { d: Infinity, m: 0 }
    let recorrido = 0
    for (let i = 1; i < v.length; i++) {
      const [[ax, ay], [bx, by]] = [v[i - 1], v[i]]
      const [dx, dy] = [bx - ax, by - ay]
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
      const d = Math.hypot(ax + t * dx - x, ay + t * dy - y)
      if (d < mejor.d) mejor = { d, m: recorrido + t * Math.hypot(dx, dy) }
      recorrido += Math.hypot(dx, dy)
    }
    return { d: mejor.d * METRO, m: mejor.m * METRO }
  }
  const evidencia = () => GEO.puentesCatia1911

  test('la evidencia anota cada cruce sobre la vía (a menos de 3 m), en su orden y a la distancia que dice (±5 m)', () => {
    const { cruces } = evidencia()
    expect(cruces.length).toBeGreaterThanOrEqual(4)
    const metros = cruces.map((c) => sobreLaVia(c.en))
    for (const [k, c] of cruces.entries()) {
      expect(metros[k].d, c.donde).toBeLessThan(3)
      expect(Math.abs(metros[k].m - c.mDeVia), c.donde).toBeLessThan(5)
      expect(c.lectura, c.donde).toBeTruthy()
      expect(c.decision, c.donde).toBeTruthy()
    }
    // el orden, el de los puntos proyectados sobre la vía (no el de las cifras anotadas, que admiten ±5 m cada una)
    const proyectados = metros.map((p) => p.m)
    expect(proyectados).toEqual([...proyectados].sort((a, b) => a - b))
  })

  test('el plano no pone ningún signo de puente que se pueda leer: la vía de 1911 se dibuja sin trazos', () => {
    expect(evidencia().puentes).toEqual([])
    const parte = lineasFerrocarril.partes[LINEAS.length + LINEAS_1889.length + LINEAS_1911.indexOf('la-guaira')]
    expect([parte.nace, parte.muere]).toEqual([4, 5])
    expect(parte.triangulos).toEqual(lechoDeVia(MARCO_LINEAS, via()))
  })

  test('la quebrada al sureste de Agua Salud cruza la de 1911 cerca del primer signo de 1936; los otros cuatro quedan fuera del dibujo', () => {
    const de1936 = GEO.puentesCatia1936.puentes
    const { cruces, fueraDelDibujo } = evidencia()
    const quebrada = cruces.find((c) => c.signo1936 === de1936[0].donde)
    expect(quebrada).toBeTruthy()
    const separacion = distanciaM(quebrada.en, de1936[0].cruce)
    expect(separacion).toBeLessThan(50)
    expect(Math.abs(separacion - quebrada.aSigno1936M)).toBeLessThan(1)
    // los demás, a más de 1,5 km de la vía de 1911, que termina en el rótulo «F. L. G. C.»; la cifra de la evidencia, recalculada
    expect(fueraDelDibujo.map((f) => f.donde)).toEqual(de1936.slice(1).map((p) => p.donde))
    for (const [k, f] of fueraDelDibujo.entries()) {
      const d = sobreLaVia(de1936[k + 1].cruce).d
      expect(d, f.donde).toBeGreaterThan(1500)
      expect(Math.abs(d - f.aLaVia1911M), f.donde).toBeLessThan(5)
    }
  })

  test('la evidencia de 1936 ya no dice que los signos de Razetti no se buscaron', () => {
    expect(GEO.puentesCatia1936.noSeDibuja.join(' ')).not.toMatch(/no se buscaron/)
    expect(GEO.puentesCatia1936.noSeDibuja.join(' ')).toMatch(/puentesCatia1911/)
  })
})
