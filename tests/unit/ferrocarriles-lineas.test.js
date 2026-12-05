import { describe, test, expect } from 'vitest'
import { lineasFerrocarril, lineas, MARCO_LINEAS } from '../../src/hitos/datos/ferrocarriles-lineas.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'
import { VIAS_1889 } from '../../src/hitos/datos/ferrocarriles-vias-1889.js'
import { ALTO_SUELO_M, LADO_MAXIMO_M, PIEDRA } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import GEO from '../../docs/ferrocarriles-georreferencia.json'

const METRO = 0.5
const LINEAS = ['catia', 'calvario', 'sabana-grande']
const LINEAS_1889 = ['la-guaira', 'gran-ferrocarril', 'central', 'el-valle']
const RECORTE_1889 = [5853, 2729, 15838, 10555] // el calce del plano de Mestre (docs/ferrocarriles-georreferencia.json)
const distanciaM = ([x, y], [a, b]) => Math.hypot(a - x, b - y) * METRO
const puntas = (vias) => vias.flatMap((v) => [v[0], v.at(-1)])
const lado = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1])

describe('las vías fuera de los patios, leídas en el plano de 1936 (#273)', () => {
  test('cada línea tiene una sola vía, solo del plano de 1936', () => {
    for (const l of LINEAS) {
      expect(Object.keys(VIAS[l]), l).toEqual(['1936'])
      expect(VIAS[l]['1936']).toHaveLength(1)
      expect(VIAS[l]['1936'][0].length).toBeGreaterThan(10)
    }
  })

  test('cada una empalma con su patio: a menos de 3 m de una punta de las vías de 1936 del patio', () => {
    const empalme = { catia: ['la-guaira', 0], calvario: ['palo-grande', -1], 'sabana-grande': ['central', 0] }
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
      expect(m.vias).toBe(1)
      expect(Object.keys(m.pisa)).toEqual(['1936', '1946'])
      const largo = VIAS[l]['1936'][0].slice(1).reduce((s, p, i) => s + lado(VIAS[l]['1936'][0][i], p), 0) * METRO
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

  test('una losa de piedra por línea: las de 1936 siguen en 1946 y las de 1889 viven solo en su época', () => {
    expect([lineasFerrocarril.nace, lineasFerrocarril.muere]).toEqual([3, 0])
    expect(lineasFerrocarril.partes).toHaveLength(LINEAS.length + LINEAS_1889.length)
    expect(lineasFerrocarril.partes.map((p) => [p.nace, p.muere])).toEqual([...LINEAS.map(() => [5, 0]), ...LINEAS_1889.map(() => [3, 4])])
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
