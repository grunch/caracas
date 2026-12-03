import { describe, test, expect } from 'vitest'
import { academiaMilitar, MARCO as M_ACAD, CRUJIAS, PATIOS as PATIOS_ACAD, TORRES, ALTO_M as ALTO_ACAD, ALTO_TORRE_M } from '../../src/hitos/datos/academia-militar.js'
import { seminarioSabanaBlanco, MARCO as M_SEM, CUERPOS, PATIOS as PATIOS_SEM } from '../../src/hitos/datos/seminario-sabana-blanco.js'
import { bomberosPlazaLopez, MARCO as M_BOM, BLOQUE, PATIO, PIEZAS } from '../../src/hitos/datos/bomberos-plaza-lopez.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const HITOS_NUEVOS = [academiaMilitar, seminarioSabanaBlanco, bomberosPlazaLopez]
const datos = construirHitos(HITOS_NUEVOS, coords)

// Lo leído en los planos (docs/conjuntos-georreferencia.json), en píxeles del mosaico de 1936.
const LECTURAS = {
  academia: {
    patioGrande: [6300, 6600], // blanco del gran patio, al sur del rótulo
    patioChico: [6370, 6555], // blanco del patio del bloque del frente
    alaOeste: [6230, 6560], // rayado del ala oeste
    alaNorte: [6234, 6487], // rayado del ala norte, al oeste de la ranura blanca que el plano dibuja dentro
    bloqueFrente: [6393, 6551], // el bloque del frente, al este del patio chico
    razetti1911: [6248.1, 6591], // el centro del bloque rojo 27 de Razetti, calzado
    osm: [6326, 6565], // el centro del Museo Histórico Militar en OpenStreetMap (way 264581659), con tools/geo/geo1936.py
  },
  seminario: {
    alaOeste: [8361, 3843], // a −25, b 0
    alaNorte: [8441, 3783], // a 15, b −30
    alaSur: [8411, 3909], // a 0, b 33
    patioArriba: [8421, 3813], // a 5, b −15
    patioAbajo: [8411, 3883], // a 0, b 20
    muesca: [8387, 3779], // a −12, b −32: abierta al norte
  },
  bomberos: {
    patio: [10221, 6740],
    esquinaNoreste: [10249, 6700],
    plaza: [10180, 6740], // la calle de la plaza España, al oeste del bloque
    calleNorte: [10221, 6680], // la calle al norte del bloque (en 1946 el bloque llega 3 m más al norte)
  },
}

const metrosAPx = (marco) => (a, b) => {
  const n = Math.hypot(...marco.eje)
  const [ux, uy] = [marco.eje[0] / n, marco.eje[1] / n]
  return [marco.x + (a * ux - b * uy) / PLANO.metro, marco.y + (a * uy + b * ux) / PLANO.metro]
}
const vivoEn = (h, epoca) => h.nace <= epoca && !(h.muere && h.muere <= epoca)
const plantaEn = (id, epoca) => hitosConPlanta().filter((h) => h.id === id && vivoEn(h, epoca)).flatMap((h) => h.planta)
const dentro = (id, punto, epoca) => plantaEn(id, epoca).some((p) => puntoEnPoligono(punto, p))
const reservadoEn = (hito, punto, epoca) => zonasDeSupresion([hito])
  .some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}

describe('los conjuntos de #344, #345 y #347 entran a HITOS', () => {
  test('cada uno está una sola vez y pasa la validación', () => {
    for (const h of HITOS_NUEVOS) expect(HITOS.filter((x) => x.id === h.id), h.id).toEqual([h])
    expect(validarHitos(HITOS_NUEVOS, PLANO)).toEqual([])
  })

  test('el Observatorio Cajigal (#346) no tiene hito ni marca: ningún plano calzado deja leer su planta', () => {
    expect(HITOS.some((h) => /observatorio|cajigal|cagigal/i.test(h.id))).toBe(false)
    expect(MARCAS.some((m) => /observatorio|cajigal|cagigal/i.test(m.id))).toBe(false)
  })
})

describe('Academia Militar de La Planicie, de 1911 a 1946 (#345)', () => {
  const px = metrosAPx(M_ACAD)

  test('el marco va girado con el edificio, unos 10° respecto del este del plano', () => {
    expect(Math.hypot(...M_ACAD.eje)).toBeCloseTo(1, 3)
    const grados = (Math.atan2(M_ACAD.eje[1], M_ACAD.eje[0]) * 180) / Math.PI
    expect(grados).toBeGreaterThan(-11)
    expect(grados).toBeLessThan(-9)
  })

  test('la planta sigue el plano de 1936: crujías rayadas dentro, los dos patios abiertos', () => {
    const { patioGrande, patioChico, alaOeste, alaNorte, bloqueFrente } = LECTURAS.academia
    for (const epoca of [4, 5, 6]) {
      expect(dentro('academia-militar', alaOeste, epoca), `ala oeste, época ${epoca}`).toBe(true)
      expect(dentro('academia-militar', alaNorte, epoca), `ala norte, época ${epoca}`).toBe(true)
      expect(dentro('academia-militar', bloqueFrente, epoca), `frente, época ${epoca}`).toBe(true)
      expect(dentro('academia-militar', patioGrande, epoca), `patio grande, época ${epoca}`).toBe(false)
      expect(dentro('academia-militar', patioChico, epoca), `patio chico, época ${epoca}`).toBe(false)
    }
    const [a0, a1, b0, b1] = PATIOS_ACAD.grande
    expect([a1 - a0, b1 - b0]).toEqual([37, 77]) // «un gran patio central» (Guía de Arquitectura y Paisaje de Caracas)
  })

  test('ninguna crujía tapa un patio', () => {
    const centro = ([a0, a1, b0, b1]) => px((a0 + a1) / 2, (b0 + b1) / 2)
    for (const patio of Object.values(PATIOS_ACAD)) expect(dentro('academia-militar', centro(patio), 5)).toBe(false)
    expect(Object.keys(CRUJIAS).length).toBeGreaterThanOrEqual(10)
  })

  test('las dos torres del frente van en las esquinas del bloque este y son más altas que las crujías', () => {
    for (const { a, radio } of TORRES) {
      expect(a + radio).toBeGreaterThan(CRUJIAS.frenteEste[1])
      expect(a - radio).toBeLessThan(CRUJIAS.frenteEste[1])
    }
    expect(Math.max(...alturasEn('academia-militar', 5))).toBeCloseTo(ALTO_TORRE_M, 0)
    // lo que sobresale del bloque también choca a pie: un punto de cada torre, al este del frente
    for (const { a, b, radio } of TORRES) {
      for (const epoca of [4, 5, 6]) expect(dentro('academia-militar', px(a + radio - 2, b), epoca), `torre (${a}, ${b}), época ${epoca}`).toBe(true)
    }
    expect(ALTO_TORRE_M).toBeGreaterThan(ALTO_ACAD)
  })

  test('nace en 1911 y sigue en 1936 y 1946; nada antes', () => {
    expect([academiaMilitar.nace, academiaMilitar.muere]).toEqual([4, 0])
    for (const epoca of [1, 2, 3]) expect(alturasEn('academia-militar', epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [4, 5, 6]) expect(alturasEn('academia-militar', epoca).length, `época ${epoca}`).toBeGreaterThan(0)
  })

  test('el bloque de Razetti cae fuera del edificio, a más que el máximo del calce de 1911: se usa la planta de 1936', () => {
    const [x, y] = LECTURAS.academia.razetti1911
    const [cx, cy] = px(2.5, -1)
    const distancia = Math.hypot(x - cx, y - cy) * PLANO.metro
    expect(distancia).toBeGreaterThan(19.58) // el máximo del calce de 1911 en sus puntos de control
    expect(distancia).toBeLessThan(40)
    expect(academiaMilitar.verificar.join(' ')).toMatch(/37 m/)
  })

  test('OpenStreetMap pone el museo de hoy dentro del recinto', () => {
    expect(reservadoEn(academiaMilitar, LECTURAS.academia.osm, 6)).toBe(true)
  })

  test('la marca toma el lugar del hito y la ficha cuenta el cierre de 1928 y la vuelta de 1945', () => {
    const marca = MARCAS.find((m) => m.id === 'academia-militar')
    expect(marca.hito).toBe('academia-militar')
    const [normalizada] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(normalizada.nace).toBe(4)
    expect(marca.fuente).toMatch(/27/)
    const ficha = FICHAS['academia-militar']
    expect(ficha.textos.map(([e]) => e)).toEqual([4, 5, 6])
    expect(ficha.textos[1][1]).toMatch(/1928/)
    expect(ficha.textos[2][1]).toMatch(/1945/)
  })
})

describe('Seminario de Sabana del Blanco, en 1936 y 1946 (#344)', () => {
  test('la planta sigue el plano de 1936: alas llenas, dos patios y la muesca norte abiertos', () => {
    const { alaOeste, alaNorte, alaSur, patioArriba, patioAbajo, muesca } = LECTURAS.seminario
    for (const epoca of [5, 6]) {
      for (const [nombre, p] of Object.entries({ alaOeste, alaNorte, alaSur })) expect(dentro('seminario-sabana-blanco', p, epoca), `${nombre}, ${epoca}`).toBe(true)
      for (const [nombre, p] of Object.entries({ patioArriba, patioAbajo, muesca })) expect(dentro('seminario-sabana-blanco', p, epoca), `${nombre}, ${epoca}`).toBe(false)
    }
    expect(Object.keys(PATIOS_SEM)).toEqual(['arriba', 'muesca', 'abajo'])
    expect(Object.keys(CUERPOS).length).toBe(7)
  })

  test('no está antes de 1936: el plano de 1911 es anterior a la mudanza de 1921', () => {
    expect([seminarioSabanaBlanco.nace, seminarioSabanaBlanco.muere]).toEqual([5, 0])
    for (const epoca of [1, 2, 3, 4]) expect(alturasEn('seminario-sabana-blanco', epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [5, 6]) expect(alturasEn('seminario-sabana-blanco', epoca).length).toBeGreaterThan(0)
  })

  test('en 1946 la reserva llega 10 m más al norte, donde lo dibuja ese plano', () => {
    const px = metrosAPx(M_SEM)
    const alNorte = px(0, -36.4 - 6)
    expect(reservadoEn(seminarioSabanaBlanco, alNorte, 5)).toBe(false)
    expect(reservadoEn(seminarioSabanaBlanco, alNorte, 6)).toBe(true)
  })

  test('marca y ficha con la mudanza de 1921, distinta del Seminario de Santa Rosa', () => {
    const marca = MARCAS.find((m) => m.id === 'seminario-sabana-blanco')
    expect(marca.hito).toBe('seminario-sabana-blanco')
    expect(marca.nombres.map(([e]) => e)).toEqual([5])
    const ficha = FICHAS['seminario-sabana-blanco']
    expect(ficha.textos[0][1]).toMatch(/1921/)
    expect(ficha.textos[0][1]).toMatch(/Santa Rosa/)
  })
})

describe('Cuartel Central de Bomberos de la plaza López, en 1946 (#347)', () => {
  test('solo en 1946: en marzo de 1936 no estaba inaugurado', () => {
    expect([bomberosPlazaLopez.nace, bomberosPlazaLopez.muere]).toEqual([6, 0])
    for (const epoca of [1, 2, 3, 4, 5]) expect(alturasEn('bomberos-plaza-lopez', epoca), `época ${epoca}`).toEqual([])
    expect(alturasEn('bomberos-plaza-lopez', 6).length).toBeGreaterThan(0)
    expect(reservadoEn(bomberosPlazaLopez, LECTURAS.bomberos.esquinaNoreste, 5)).toBe(false)
  })

  test('el trapecio rayado del plano de 1936 con su patio; deja libres la plaza y la calle', () => {
    expect(dentro('bomberos-plaza-lopez', LECTURAS.bomberos.patio, 6)).toBe(false)
    expect(dentro('bomberos-plaza-lopez', LECTURAS.bomberos.esquinaNoreste, 6)).toBe(true)
    expect(reservadoEn(bomberosPlazaLopez, LECTURAS.bomberos.plaza, 6)).toBe(false)
    expect(reservadoEn(bomberosPlazaLopez, LECTURAS.bomberos.calleNorte, 6)).toBe(false)
    expect(PIEZAS.length).toBe(5)
    expect(BLOQUE.noroeste[0]).toBeGreaterThan(BLOQUE.suroeste[0]) // el lado de la plaza, inclinado
    expect(PATIO.noroeste[1]).toBeLessThan(PATIO.suroeste[1])
    expect(M_BOM.eje).toEqual([1, 0])
  })

  test('marca y ficha: inauguración de 1937, la estatua de Colón y la demolición para la avenida Urdaneta', () => {
    const marca = MARCAS.find((m) => m.id === 'bomberos-plaza-lopez')
    expect(marca.hito).toBe('bomberos-plaza-lopez')
    const [normalizada] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(normalizada.nace).toBe(6)
    const ficha = FICHAS['bomberos-plaza-lopez']
    expect(ficha.textos[0][1]).toMatch(/1937/)
    expect(ficha.textos[0][1]).toMatch(/Colón/)
    expect(ficha.hoy).toMatch(/Urdaneta/)
  })
})
