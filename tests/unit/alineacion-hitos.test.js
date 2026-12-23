// La medida de alineación de los hitos (#961, R3 y R13 de specs/13) con una calle sintética: eje horizontal en y = 0,
// 1 px = 1 m, las casas al sur (y > 0) con la fachada a 4 m del eje.
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { CUBIERTA } from '../../src/techos.js'
import { TOLERANCIA_M, frentesDeHito, clasificar, claveDe, compararConRegistro, plantasEnPie, sinVuelo, tocaCaja } from '../../tools/alineacion-hitos-lib.mjs'

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const casa = (techo, ...caja) => {
  const [a, b, c, d] = rect(...caja)
  return [{ techo, puntos: [a, b, c] }, { techo, puntos: [a, c, d] }]
}
const calle = { tramo: 'T1', puntos: [[0, 0], [100, 0]] }
const vecinas = [...casa(1, 0, 4, 30, 20), ...casa(2, 70, 4, 100, 20)]
const medir = (planta, casas = vecinas, ejes = [calle]) => frentesDeHito({ poligonos: [planta], triangulos: casas, ejes, metro: 1 })

describe('frentesDeHito', () => {
  test('un hito alineado con sus vecinas no se sale ni se hunde', () => {
    const [f] = medir(rect(35, 4, 65, 30))
    expect(f).toMatchObject({ tramo: 'T1', lineaM: 4, hitoM: 4, saleM: 0, delante: [] })
    expect(clasificar(f)).toEqual([])
  })

  test('un hito que pasa la línea sale, aunque cruce el eje de la calle', () => {
    const [f] = medir(rect(35, -4.5, 65, 45))
    expect(f.hitoM).toBeCloseTo(-4.5)
    expect(f.saleM).toBeCloseTo(8.5)
    expect(clasificar(f)).toEqual(['sale', 'calzada'])
  })

  test('un hito retirado de la línea se hunde', () => {
    const [f] = medir(rect(35, 10.2, 65, 30))
    expect(f.saleM).toBeCloseTo(-6.2)
    expect(clasificar(f)).toEqual(['hundido'])
  })

  test('cuenta las casas que quedan entre el hito y la calle, con su frente', () => {
    const [f] = medir(rect(35, 10, 65, 30), [...vecinas, ...casa(9, 40, 4, 50, 9)])
    expect(f.delante).toEqual([{ techo: 9, frenteM: 10 }])
    expect(f.lineaM).toBe(4)
    expect(clasificar(f)).toEqual(['hundido', 'casa delante'])
  })

  test('mide igual con el hito al otro lado de la calle', () => {
    const alNorte = [...casa(1, 0, -20, 30, -4), ...casa(2, 70, -20, 100, -4)]
    const [f] = medir(rect(35, -30, 65, -2), alNorte)
    expect(f.saleM).toBeCloseTo(2)
  })

  test('las casas de la acera de enfrente no dan la línea', () => {
    const [f] = medir(rect(35, 4, 65, 30), casa(3, 0, -20, 100, -7))
    expect(f.lineaM).toBeNull()
    expect(f.saleM).toBeNull()
    expect(clasificar(f)).toEqual([])
  })

  test('sin vecinas en su tramo, toma la línea del tramo que sigue derecho', () => {
    const corto = { tramo: 'T1', puntos: [[35, 0], [65, 0]] }
    const sigue = { tramo: 'T2', puntos: [[65, 0], [120, 0]] }
    const dobla = { tramo: 'T3', puntos: [[35, 0], [35, 60]] }
    const [f] = medir(rect(36, 3, 64, 30), casa(2, 70, 4, 118, 20), [corto, sigue, dobla]).filter((x) => x.tramo === 'T1')
    expect(f).toMatchObject({ lineaM: 4, saleM: 1, lineaDeContinuacion: true })
  })

  test('las casas delante del hito en el tramo que sigue no dan la línea de fachada', () => {
    const corto = { tramo: 'T1', puntos: [[0, 0], [30, 0]] }
    const sigue = { tramo: 'T2', puntos: [[30, 0], [100, 0]] }
    const casas = [...casa(1, 40, 4, 70, 8), ...casa(2, 80, 10, 100, 20)]
    const [f] = medir(rect(0, 10, 75, 30), casas, [corto, sigue]).filter((x) => x.tramo === 'T1')
    expect(f).toMatchObject({ lineaM: 10, saleM: 0 })
  })

  test('sin vecinas, sobre la calzada también falla', () => {
    const [f] = medir(rect(35, 1, 65, 30), [])
    expect(f.lineaM).toBeNull()
    expect(clasificar(f)).toEqual(['calzada'])
  })

  test('un tramo que queda lejos o apenas roza el hito no es un frente suyo', () => {
    expect(medir(rect(35, 40, 65, 60))).toEqual([])
    expect(medir(rect(98, 4, 130, 30))).toEqual([])
  })

  test('un hito que cruza la calle entera se sigue midiendo por más que avance', () => {
    expect(medir(rect(35, -20.2, 65, 45))[0].hitoM).toBeCloseTo(-20.2)
    expect(medir(rect(35, -30, 65, 45))[0].hitoM).toBeCloseTo(-30)
  })

  test('cuenta todas las casas de delante, no solo la primera', () => {
    const [f] = medir(rect(35, 15, 65, 30), [...vecinas, ...casa(9, 40, 4, 50, 8), ...casa(10, 40, 9, 50, 13)])
    expect(f.delante).toEqual([{ techo: 9, frenteM: 10 }, { techo: 10, frenteM: 10 }])
  })

  test('un cuerpo del hito al otro lado de la calle no cuenta como cruce', () => {
    const [f] = frentesDeHito({ poligonos: [rect(35, 4, 65, 30), rect(35, -12, 65, -6)], triangulos: vecinas, ejes: [calle], metro: 1 })
    expect(f.hitoM).toBeCloseTo(4)
    expect(clasificar(f)).toEqual([])
  })

  test('clasifica con la medida sin redondear', () => {
    expect(clasificar(medir(rect(35, 3.48, 65, 30))[0])).toEqual(['sale'])
    expect(clasificar(medir(rect(35, 1.96, 65, 30))[0])).toContain('calzada')
  })

  test('mide igual aunque el eje tenga vértices a menos de un metro', () => {
    const denso = { tramo: 'T1', puntos: Array.from({ length: 251 }, (_, i) => [i * 0.4, 0]) }
    const [a] = medir(rect(35, 1, 65, 30))
    const [b] = medir(rect(35, 1, 65, 30), vecinas, [denso])
    expect(b).toMatchObject({ frenteM: a.frenteM, delante: a.delante })
    expect(b.saleM).toBeCloseTo(a.saleM)
    expect(clasificar(b)).toEqual(['sale', 'calzada'])
  })

  test('no toca sus entradas', () => {
    const planta = Object.freeze(rect(35, 4, 65, 30).map(Object.freeze))
    expect(() => medir(planta, Object.freeze([...vecinas]))).not.toThrow()
  })
})

test('la tolerancia es la de R3', () => {
  expect(TOLERANCIA_M).toBe(0.5)
  expect(clasificar({ hitoM: 3.5, lineaM: 4, saleM: 0.5, delante: [] })).toEqual([])
  expect(clasificar({ hitoM: 3.4, lineaM: 4, saleM: 0.6, delante: [] })).toEqual(['sale'])
})

describe('compararConRegistro', () => {
  const fila = { hito: 'a', año: 1772, tramo: 'T1', fallas: ['sale'], saleM: 2, hitoM: 2, delante: [] }
  const reg = [{ clave: claveDe(fila), fallas: ['sale'], saleM: 2, hitoM: 2, delanteM: 0 }]

  test('lo registrado no falla y lo nuevo sí', () => {
    expect(compararConRegistro([fila], reg)).toEqual({ nuevas: [], resueltas: [] })
    expect(compararConRegistro([fila], []).nuevas).toEqual([fila])
  })

  test('una falla registrada que empeora, o suma otra clase, falla', () => {
    expect(compararConRegistro([{ ...fila, saleM: 3 }], reg).nuevas).toHaveLength(1)
    expect(compararConRegistro([{ ...fila, fallas: ['sale', 'calzada'] }], reg).nuevas).toHaveLength(1)
  })

  test('avanzar más sobre la calzada falla aunque no haya vecinas con qué comparar', () => {
    const sola = { ...fila, fallas: ['calzada'], saleM: null, hitoM: 1.5 }
    const registro = [{ clave: claveDe(sola), fallas: ['calzada'], saleM: null, hitoM: 1.5, delanteM: 0 }]
    expect(compararConRegistro([sola], registro).nuevas).toEqual([])
    expect(compararConRegistro([{ ...sola, hitoM: -10 }], registro).nuevas).toHaveLength(1)
  })

  test('una vecina nueva que deja el frente dentro de la tolerancia no es un empeoramiento', () => {
    const sola = { ...fila, fallas: ['calzada'], saleM: null, hitoM: 1.5 }
    const registro = [{ clave: claveDe(sola), fallas: ['calzada'], saleM: null, hitoM: 1.5, delanteM: 0 }]
    expect(compararConRegistro([{ ...sola, saleM: 0.4 }], registro).nuevas).toEqual([])
  })

  test('la holgura es de un décimo justo, sin error de coma flotante', () => {
    const con = (saleM, hitoM) => ({ ...fila, fallas: ['sale', 'calzada'], saleM, hitoM })
    const registro = [{ clave: claveDe(fila), fallas: ['sale', 'calzada'], saleM: 0.7, hitoM: 0.8, delanteM: 0 }]
    expect(compararConRegistro([con(0.8, 0.7)], registro).nuevas).toEqual([])
    expect(compararConRegistro([con(0.9, 0.8)], registro).nuevas).toHaveLength(1)
    expect(compararConRegistro([con(0.7, 0.6)], registro).nuevas).toHaveLength(1)
  })

  test('más frente tapado por casas también falla', () => {
    const tapado = { ...fila, fallas: ['casa delante'], saleM: 0, delante: [{ techo: 1, frenteM: 7 }] }
    const registro = [{ clave: claveDe(tapado), fallas: ['casa delante'], saleM: 0, hitoM: 2, delanteM: 7 }]
    expect(compararConRegistro([tapado], registro).nuevas).toEqual([])
    expect(compararConRegistro([{ ...tapado, delante: [{ techo: 1, frenteM: 7 }, { techo: 2, frenteM: 9 }] }], registro).nuevas).toHaveLength(1)
  })

  test('lo registrado que ya no falla se avisa para sacarlo', () => {
    expect(compararConRegistro([{ ...fila, fallas: [] }], reg).resueltas).toEqual([reg[0].clave])
  })
})

test('la línea de fachada es la pared: las dos caras del alero no cuentan', () => {
  const de = (tipo) => ({ techo: tipo, tipo, puntos: [] })
  const { TEJA, AZOTEA, ZINC, ALERO, VOLADA } = CUBIERTA
  const quedan = sinVuelo([TEJA, AZOTEA, ZINC, ALERO, TEJA + VOLADA, ZINC + VOLADA].map(de))
  expect(quedan.map((t) => t.tipo)).toEqual([TEJA, AZOTEA, ZINC])
})

test('un eje que atraviesa la caja sin ningún vértice adentro también cuenta', () => {
  expect(tocaCaja([[0, 0], [1000, 0]], [230, -249, 770, 280])).toBe(true)
  expect(tocaCaja([[0, 0], [100, 0]], [230, -249, 770, 280])).toBe(false)
})

test('las plantas de un mismo hito en pie se miden juntas y las demás no entran', () => {
  const [a, b, c] = [rect(0, 0, 1, 1), rect(2, 0, 3, 1), rect(4, 0, 5, 1)]
  const plantas = [{ id: 'x', planta: [a] }, { id: 'x', planta: [b] }, { id: 'y', planta: [c], fuera: true }]
  expect(plantasEnPie(plantas, (p) => !p.fuera)).toEqual([{ id: 'x', planta: [a, b] }])
})

test('el registro versionado no repite frentes y solo tiene fallas conocidas', () => {
  const { frentes } = JSON.parse(readFileSync('specs/reglas/alineacion-hitos.json', 'utf8'))
  expect(new Set(frentes.map((f) => f.clave)).size).toBe(frentes.length)
  for (const f of frentes) {
    expect(f.fallas.length).toBeGreaterThan(0)
    for (const x of f.fallas) expect(['sale', 'hundido', 'calzada', 'casa delante']).toContain(x)
  }
})
