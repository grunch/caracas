import { describe, test, expect } from 'vitest'
import { conventoDominicas, MARCO as M_DOM, CUERPO } from '../../src/hitos/datos/dominicas.js'
import { sanLazaro, CASONA, NUEVO, PATIOS, ALTO_CASONA_M, ALTO_NUEVO_M } from '../../src/hitos/datos/san-lazaro.js'
import { santuarioExpiatorio, NAVES, CABECERA } from '../../src/hitos/datos/santuario-expiatorio.js'
import { casaBeneficencia } from '../../src/hitos/datos/asistencia.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import limites1936 from '../../specs/reglas/limites-1936.json'
import limites1946 from '../../specs/reglas/limites-1946.json'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const HITOS_NUEVOS = [conventoDominicas, sanLazaro, santuarioExpiatorio]
const datos = construirHitos(HITOS_NUEVOS, coords)

// Lo leído en los planos (docs/religiosos-georreferencia.json), en píxeles del mosaico de 1936.
const LECTURAS = {
  dominicas: {
    cuerpo: [8877.1, 5870.6], // el blanco bajo la D del plano de 1843
    calle: [8874.4, 5890.4], // la calle del frente, 4 m al sur
    fondo: [8880.9, 5842.9], // el rayado de la manzana, 20 m al norte
  },
  sanLazaro: {
    oeste: [10295.1, 7875.9], // rayado del cuerpo del oeste
    norte: [10362.7, 7817], // rayado del ala norte, junto al patio
    sur: [10395.8, 7936.9], // rayado del ala sur
    este: [10444.4, 7892.8], // rayado del ala este (el edificio nuevo)
    noreste: [10435.5, 7830.2], // rayado del ala del noreste (el edificio nuevo)
    apendice: [10343.4, 7945.6], // el cuerpo pegado al sur del patio
    patioChico: [10296.3, 7833.4], // blanco dentro del cuerpo del oeste
    patioGrande: [10385.4, 7882.1], // blanco con árboles
    boca: [10396.1, 7823.1], // blanco entre el ala norte y la del noreste, abierto a la calle
    calleNorte: [10369.8, 7800], // la calle, 4 m al norte del conjunto
    plazaOeste: [10235.7, 7844.7], // al otro lado de la calle del oeste, hacia la plaza Aclamación
  },
  santuario: {
    naves: [8461.4, 8368.1], // dentro del contorno en cruz de 1936
    frente: [8469.1, 8334.9], // el cuerpo angosto del frente
    cabecera: [8453.7, 8401.2], // la cabecera escalonada
    calle: [8472.3, 8321.3], // la calle Oeste 12, al norte
    osm: [[8446.1, 8320.6], [8491.8, 8330.2], [8475.2, 8407.9], [8429.5, 8398.2]], // way 399819055, con tools/geo/geo1936.py
  },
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
const marcaDe = (id) => MARCAS.find((m) => m.id === id)

describe('los hitos de #333, #334 y #339 entran a HITOS', () => {
  test('cada uno está una sola vez y pasa la validación', () => {
    for (const h of HITOS_NUEVOS) expect(HITOS.filter((x) => x.id === h.id), h.id).toEqual([h])
    expect(validarHitos(HITOS_NUEVOS, PLANO)).toEqual([])
  })

  test('cada marca toma el lugar de su hito y tiene ficha', () => {
    for (const h of HITOS_NUEVOS) {
      const marca = marcaDe(h.id)
      expect(marca?.hito, h.id).toBe(h.id)
      const [n] = normalizarMarcas([marca], { hitos: HITOS, coords })
      expect(n.nace, h.id).toBe(h.nace)
      expect(FICHAS[h.id], h.id).toBeDefined()
    }
  })
})

describe('Convento de Dominicas, solo en 1843 (#333)', () => {
  test('vive solo en la época de 1843, la del único plano que lo nombra', () => {
    expect([conventoDominicas.nace, conventoDominicas.muere]).toEqual([2, 3])
    for (const epoca of [1, 3, 4, 5, 6]) expect(alturasEn('convento-dominicas', epoca), `época ${epoca}`).toEqual([])
    expect(alturasEn('convento-dominicas', 2).length).toBeGreaterThan(0)
    expect(marcaDe('convento-dominicas').muere).toBe(3)
  })

  test('el cuerpo en blanco bajo la D, con el frente sobre la calle y sin pisarla', () => {
    const { cuerpo, calle, fondo } = LECTURAS.dominicas
    expect(dentro('convento-dominicas', cuerpo, 2)).toBe(true)
    expect(reservadoEn(conventoDominicas, calle, 2)).toBe(false)
    expect(reservadoEn(conventoDominicas, fondo, 2)).toBe(false)
    expect([CUERPO.largo, CUERPO.fondo]).toEqual([22.5, 12])
    expect(Math.hypot(...M_DOM.eje)).toBeCloseTo(1, 2)
  })

  test('cae en la esquina de la Casa de Beneficencia, que nace en 1889: no conviven', () => {
    expect(reservadoEn(casaBeneficencia, LECTURAS.dominicas.cuerpo, 3)).toBe(true)
    expect(conventoDominicas.muere).toBeLessThanOrEqual(casaBeneficencia.nace)
  })

  test('la fuente cita la letra D de la leyenda y la fundación de 1810', () => {
    expect(conventoDominicas.fuente).toMatch(/Jesurún de 1843 \(D «Conv\. de Domínicas»\)/)
    expect(conventoDominicas.fuente).toMatch(/19 de julio de 1810/)
    expect(FICHAS['convento-dominicas'].textos.map(([e]) => e)).toEqual([2])
  })
})

describe('Casona de San Lázaro, de 1843 a 1946 (#334)', () => {
  const L = LECTURAS.sanLazaro

  test('nace en 1843 y sigue hasta 1946; en 1772 no se dibuja', () => {
    expect([sanLazaro.nace, sanLazaro.muere]).toEqual([2, 0])
    expect(alturasEn('san-lazaro', 1)).toEqual([])
    for (const epoca of [2, 3, 4, 5, 6]) expect(alturasEn('san-lazaro', epoca).length, `época ${epoca}`).toBeGreaterThan(0)
  })

  test('la casona sigue el plano de 1936: rayado dentro, los patios abiertos, en todas sus épocas', () => {
    for (const epoca of [2, 3, 4, 5, 6]) {
      for (const k of ['oeste', 'norte', 'sur']) expect(dentro('san-lazaro', L[k], epoca), `${k}, época ${epoca}`).toBe(true)
      for (const k of ['patioChico', 'patioGrande', 'boca']) expect(dentro('san-lazaro', L[k], epoca), `${k}, época ${epoca}`).toBe(false)
    }
  })

  test('el edificio nuevo del este y el cuerpo del sur solo desde 1936', () => {
    for (const k of ['este', 'noreste', 'apendice']) {
      for (const epoca of [2, 3, 4]) expect(dentro('san-lazaro', L[k], epoca), `${k}, época ${epoca}`).toBe(false)
      for (const epoca of [5, 6]) expect(dentro('san-lazaro', L[k], epoca), `${k}, época ${epoca}`).toBe(true)
    }
    // el bloque rojo de Razetti (1911) llega a unos 87 m del borde oeste: el ala este empieza después
    expect(NUEVO.este[0]).toBeGreaterThan(87)
    expect(CASONA.sur[1]).toBeLessThanOrEqual(NUEVO.este[0])
  })

  test('el edificio nuevo es más alto que la casona, por las fotos de Granier-Doyeux', () => {
    expect(ALTO_NUEVO_M).toBeGreaterThan(ALTO_CASONA_M)
    expect(Math.max(...alturasEn('san-lazaro', 4))).toBeCloseTo(ALTO_CASONA_M, 0)
    expect(Math.max(...alturasEn('san-lazaro', 5))).toBeCloseTo(ALTO_NUEVO_M, 0)
  })

  test('ninguna pieza tapa un patio; la reserva no pisa la calle del norte ni la plaza del oeste', () => {
    const rect = Object.values({ ...CASONA, ...NUEVO })
    for (const [a0, a1, b0, b1] of Object.values(PATIOS)) {
      for (const [c0, c1, d0, d1] of rect) expect(a0 < c1 && c0 < a1 && b0 < d1 && d0 < b1).toBe(false)
    }
    for (const epoca of [2, 5]) {
      expect(reservadoEn(sanLazaro, L.calleNorte, epoca)).toBe(false)
      expect(reservadoEn(sanLazaro, L.plazaOeste, epoca)).toBe(false)
    }
  })

  test('la marca de San Lázaro reemplaza a la de «liceo-andres-bello», y sus límites R9 se retiran', () => {
    expect(marcaDe('liceo-andres-bello')).toBeUndefined()
    const marca = marcaDe('san-lazaro')
    expect(marca.nombres.map(([e]) => e)).toEqual([2, 3, 5, 6])
    expect(marca.nombres[2][1]).toBe('Liceo Andrés Bello')
    for (const limites of [limites1936, limites1946]) expect(limites.marcas.some((l) => l.elemento === 'liceo-andres-bello')).toBe(false)
  })

  test('la ficha cuenta el hospital, la escuela, el liceo, el Instituto y la demolición', () => {
    const ficha = FICHAS['san-lazaro']
    expect(ficha.textos.map(([e]) => e)).toEqual([2, 3, 4, 5, 6])
    expect(ficha.textos[0][1]).toMatch(/1757/)
    expect(ficha.textos[3][1]).toMatch(/1932/)
    expect(ficha.textos[4][1]).toMatch(/Medicina Experimental/)
    expect(ficha.hoy).toMatch(/avenida Bolívar/)
  })
})

describe('Santuario Nacional Expiatorio, en 1946 (#339)', () => {
  const L = LECTURAS.santuario

  test('solo en 1946: en 1936 la obra estaba parada y el plano la raya en rojo', () => {
    expect([santuarioExpiatorio.nace, santuarioExpiatorio.muere]).toEqual([6, 0])
    for (const epoca of [1, 2, 3, 4, 5]) expect(alturasEn('santuario-expiatorio', epoca), `época ${epoca}`).toEqual([])
    expect(alturasEn('santuario-expiatorio', 6).length).toBeGreaterThan(0)
  })

  test('la planta en cruz del plano de 1936, con el frente a la calle y sin pisarla', () => {
    for (const k of ['naves', 'frente', 'cabecera']) expect(dentro('santuario-expiatorio', L[k], 6), k).toBe(true)
    expect(reservadoEn(santuarioExpiatorio, L.calle, 6)).toBe(false)
    expect(NAVES.ancho).toBeGreaterThan(20)
  })

  test('coincide con el edificio de hoy en OpenStreetMap: el centro del recinto cae dentro', () => {
    const [cx, cy] = L.osm.reduce(([x, y], [px, py]) => [x + px / 4, y + py / 4], [0, 0])
    expect(dentro('santuario-expiatorio', [cx, cy], 6)).toBe(true)
    const largoOsm = Math.hypot(L.osm[0][0] - L.osm[3][0], L.osm[0][1] - L.osm[3][1]) * PLANO.metro
    expect(Math.abs(largoOsm - (CABECERA.a + CABECERA.radio))).toBeLessThan(3)
  })

  test('sin torre ni cimborrio: ninguna fuente da sus alturas', () => {
    expect(santuarioExpiatorio.partes.some((p) => p.tipo === 'torre' || p.torres || p.cupula)).toBe(false)
    expect(santuarioExpiatorio.verificar.join(' ')).toMatch(/torre/)
  })
})
