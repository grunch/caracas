// Los árboles que tapan el tren (#554): tools/arboles-vias-lib.mjs retira, por época, los árboles cuya copa cae
// sobre la vía de una ruta con tren o sobre el lecho de una vía de los hitos.
import { describe, test, expect } from 'vitest'
import {
  MARGEN_M, SEMIANCHO_VIA_M, holguraM, lineasDeRutas, lineasDeHitos, retirarArbolesDeVias,
} from '../../tools/arboles-vias-lib.mjs'
import { triangularEnMarco } from '../../src/hitos/datos/trazado-suelo.js'
import { ANCHO_LECHO_M, huellas1911, placa1936, MARCO_PALO_GRANDE, lechoDeVia, patioLaGuaira, patioCentral, patioPaloGrande } from '../../src/hitos/datos/ferrocarriles.js'
import { lineasFerrocarril, MARCO_LINEAS, bordesPuenteMatadero, puentesCentral, puentesCalvario, crucesCalvario1911, puentesCatia, ANCHO_TRAZO_PUENTE_M } from '../../src/hitos/datos/ferrocarriles-lineas.js'
import { RUTAS } from '../../src/trenes/rutas.js'
import { rutasConTren } from '../../src/trenes/servicio.js'

const METRO = 0.5 // m por píxel del mosaico de 1936
// una vía de prueba: de (1000, 1000) a (1400, 1000), en pie solo en 1911 (época 4)
const VIA_1911 = Object.freeze({ nace: 4, muere: 5, puntos: [[1000, 1000], [1400, 1000]], ocultos: [] })
/** Un árbol de radio `rM` metros cuya copa queda a `bordeM` metros del borde del lecho (al sur de la vía de prueba). */
const arbolA = (bordeM, { rM = 3, nace = 0, muere = 0, silvestre = false } = {}) => ({
  x: 1200, y: 1000 + (SEMIANCHO_VIA_M + bordeM + rM) / METRO, r: rM / METRO, nace, muere, silvestre,
})
const retirar = (arboles, lineas = [VIA_1911]) => retirarArbolesDeVias(arboles, lineas, { metro: METRO })

describe('el margen', () => {
  test('medio ancho del lecho de los hitos y un margen de 3 m', () => {
    expect(SEMIANCHO_VIA_M).toBe(ANCHO_LECHO_M / 2)
    expect(MARGEN_M).toBe(3)
  })

  test('la holgura es lo que queda entre el borde de la copa y el borde del lecho', () => {
    expect(holguraM(arbolA(2), VIA_1911, METRO)).toBeCloseTo(2, 6)
    expect(holguraM(arbolA(-3), VIA_1911, METRO)).toBeCloseTo(-3, 6)
  })
})

describe('retirarArbolesDeVias', () => {
  test('un árbol sobre la vía se retira en la época de la vía y vuelve después', () => {
    // Arrange: vive siempre; la vía solo está en 1911
    const arbol = { x: 1200, y: 1000, r: 6, nace: 0, muere: 0, silvestre: false }
    // Act
    const { arboles, retiradosPorEpoca } = retirar([arbol])
    // Assert: dos instancias en el mismo lugar, antes y después de 1911
    expect(arboles).toEqual([
      { ...arbol, nace: 0, muere: 4 },
      { ...arbol, nace: 5, muere: 0 },
    ])
    expect(retiradosPorEpoca).toEqual([0, 0, 0, 0, 1, 0, 0])
  })

  test('uno con la copa a 1 m del borde de la zona retirada se queda', () => {
    const arbol = arbolA(MARGEN_M + 1)
    const { arboles, retiradosPorEpoca } = retirar([arbol])
    expect(arboles).toEqual([arbol])
    expect(retiradosPorEpoca).toEqual([0, 0, 0, 0, 0, 0, 0])
  })

  test('uno con la copa apenas dentro del margen se retira', () => {
    const { arboles } = retirar([arbolA(MARGEN_M - 0.1, { nace: 4, muere: 5 })])
    expect(arboles).toEqual([])
  })

  test('en una época sin esa línea no se retira', () => {
    // vive solo en 1936 y 1946; la vía es de 1911
    const arbol = { x: 1200, y: 1000, r: 6, nace: 5, muere: 0, silvestre: true }
    const { arboles, retiradosPorEpoca } = retirar([arbol])
    expect(arboles).toEqual([arbol])
    expect(retiradosPorEpoca.every((n) => n === 0)).toBe(true)
  })

  test('el lado oculto de una ruta (el túnel) no retira nada', () => {
    const tunel = { ...VIA_1911, ocultos: [{ desde: 0, hasta: 1, tipo: 'tunel' }] }
    const arbol = { x: 1200, y: 1000, r: 6, nace: 0, muere: 0, silvestre: false }
    expect(retirar([arbol], [tunel]).arboles).toEqual([arbol])
  })

  test('cerca de la punta de la vía mide hasta la punta, no hasta la recta que la prolonga', () => {
    // a 20 m al oeste del arranque, sobre la prolongación de la vía
    const arbol = { x: 1000 - 20 / METRO, y: 1000, r: 2 / METRO, nace: 4, muere: 5, silvestre: false }
    expect(retirar([arbol]).arboles).toEqual([arbol])
  })

  test('con varias vías suma las épocas que tapa cada una', () => {
    const via1936 = { nace: 5, muere: 0, puntos: [[1000, 1000], [1400, 1000]], ocultos: [] }
    const arbol = { x: 1200, y: 1002, r: 4, nace: 3, muere: 0, silvestre: false }
    const { arboles, retiradosPorEpoca } = retirar([arbol], [VIA_1911, via1936])
    expect(arboles).toEqual([{ ...arbol, nace: 3, muere: 4 }])
    expect(retiradosPorEpoca).toEqual([0, 0, 0, 0, 1, 1, 1])
  })

  test('no muta los árboles de entrada', () => {
    const arbol = Object.freeze({ x: 1200, y: 1000, r: 6, nace: 0, muere: 0, silvestre: false })
    expect(() => retirar([arbol])).not.toThrow()
  })
})

describe('lineasDeRutas', () => {
  test('una línea por ruta con tren y época, con sus lados ocultos', () => {
    const lineas = lineasDeRutas()
    for (let e = 0; e < 7; e++) {
      const deEpoca = lineas.filter((l) => l.nace === e)
      expect(deEpoca.length).toBe(rutasConTren(e).length)
      deEpoca.forEach((l) => expect(l.muere).toBe(e + 1))
    }
    const gf1911 = RUTAS.find((r) => r.id === 'gran-ferrocarril-1911')
    const linea = lineas.find((l) => l.nace === 4 && l.puntos === gf1911.puntos)
    expect(linea.ocultos).toEqual(gf1911.ocultos)
  })

  test('sin servicio no hay línea: el Gran Ferrocarril en 1889', () => {
    const conTren = lineasDeRutas().filter((l) => l.nace === 3)
    const gf1889 = RUTAS.find((r) => r.linea === 'gran-ferrocarril' && r.epoca === 3)
    if (gf1889) expect(conTren.some((l) => l.puntos === gf1889.puntos)).toBe(false)
    expect(conTren.length).toBe(rutasConTren(3).length)
  })
})

describe('lineasDeHitos', () => {
  // la guardia: las vías con vida que devuelve son las mismas que dibujan los hitos (mismos triángulos por vida)
  test('cada vida tiene los mismos triángulos de lecho que los patios y las líneas de los hitos', () => {
    const contar = (pares) => pares.reduce((m, [clave, n]) => m.set(clave, (m.get(clave) ?? 0) + n), new Map())
    const hitos = [patioLaGuaira, patioCentral, patioPaloGrande, lineasFerrocarril]
      .flatMap((h) => h.partes).filter((p) => p.tipo === 'suelo')
    const deHitos = contar(hitos.map((p) => [`${p.nace}-${p.muere}`, p.triangulos.length]))
    const deLineas = contar([
      ...lineasDeHitos().filter(l => !l.contorno).map(l => [`${l.nace}-${l.muere}`, lechoDeVia(MARCO_LINEAS, l.puntos).length]),
      ...huellas1911.map(h => ['4-5', triangularEnMarco(MARCO_PALO_GRANDE, h).length]),
      ['5-0', triangularEnMarco(MARCO_PALO_GRANDE, placa1936).length],
      ...bordesPuenteMatadero.map(b => ['5-0', triangularEnMarco(MARCO_LINEAS, [b]).length]),
      ...[...puentesCentral, ...puentesCalvario, ...puentesCatia].flatMap(p => p.trazos).map(t => ['5-0', lechoDeVia(MARCO_LINEAS, t, ANCHO_TRAZO_PUENTE_M).length]),
      ...crucesCalvario1911.flatMap(p => p.trazos).map(t => ['4-5', lechoDeVia(MARCO_LINEAS, t, ANCHO_TRAZO_PUENTE_M).length]),
    ])
    expect(deLineas).toEqual(deHitos)
  })

  test('sin lados ocultos: el lecho de los hitos se dibuja entero', () => {
    expect(lineasDeHitos().every((l) => l.ocultos.length === 0)).toBe(true)
  })
})

test('Palo Grande despeja el contorno de Razetti solo en 1911 y la placa desde 1936', () => {
  const arbol = (x, y) => ({ x, y, r: 2, nace: 1, muere: 0, silvestre: false })
  const bordes = lineasDeHitos().filter(l => l.contorno)
  const { retiradosPorEpoca } = retirar([arbol(4650, 8525), arbol(4846, 8655)], bordes)
  expect(retiradosPorEpoca.slice(1)).toEqual([0, 0, 0, 1, 1, 1])
})
