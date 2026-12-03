import { describe, test, expect } from 'vitest'
import {
  colegioTarbes, liceoFerminToro, palacioEducacion, EDUCACION,
  MARCO_TARBES, MARCO_TARBES_1911, BLOQUE_TARBES_1911, CUERPO_TARBES, PATIO_TARBES, PLANTAS_TARBES, ALTO_PLANTA_TARBES_M,
  MARCO_FERMIN_TORO, PIEZAS_FERMIN_TORO, PISOS_AULAS, PISOS_COMPLEMENTARIOS, ALTO_PISO_FT_M,
  CONTORNO_PALACIO_PX, PISOS_PALACIO, ALTO_PISO_PALACIO_M,
} from '../../src/hitos/datos/educacion.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import ESQUINAS from '../../tools/geo/esquinas/1936-esquinas.json' with { type: 'json' }
import LIMITES_1936 from '../../specs/reglas/limites-1936.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)

/** Un punto (a, b) en metros del marco de un hito, en píxeles del mosaico. */
const aPixeles = ({ x, y, eje }, a, b) => {
  const n = Math.hypot(...eje)
  const [ux, uy] = [eje[0] / n, eje[1] / n]
  return [x + (a * ux - b * uy) / PLANO.metro, y + (a * uy + b * ux) / PLANO.metro]
}
const esquina = (nombre) => ESQUINAS.esquinas?.find((e) => e.nombre === nombre)?.px ?? ESQUINAS.find?.((e) => e.nombre === nombre)?.px
const plantaEn = (id, epoca) => hitosConPlanta().filter((h) => h.id === id && h.nace <= epoca && !(h.muere && h.muere <= epoca)).flatMap((h) => h.planta)
const dentro = (id, punto, epoca) => plantaEn(id, epoca).some((p) => puntoEnPoligono(punto, p))
const reservadoEn = (hito, punto, epoca) => zonasDeSupresion([hito])
  .some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const area = (pol) => Math.abs(pol.reduce((s, [x, y], i) => {
  const [x1, y1] = pol[(i + 1) % pol.length]
  return s + x * y1 - x1 * y
}, 0) / 2)

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}

describe('tres edificios de la educación (#356, #360, #375)', () => {
  test('están en HITOS una vez cada uno y pasan la validación', () => {
    for (const h of EDUCACION) expect(HITOS.filter((x) => x.id === h.id), h.id).toEqual([h])
    expect(validarHitos(EDUCACION, PLANO)).toEqual([])
  })

  test('cada uno vive desde la época del plano que lo dibuja, y no antes', () => {
    expect([colegioTarbes.nace, colegioTarbes.muere]).toEqual([4, 0])
    expect([liceoFerminToro.nace, liceoFerminToro.muere]).toEqual([6, 0])
    expect([palacioEducacion.nace, palacioEducacion.muere]).toEqual([6, 0])
    for (const [h, primera] of [[colegioTarbes, 4], [liceoFerminToro, 6], [palacioEducacion, 6]]) {
      for (let e = 1; e < primera; e++) expect(alturasEn(h.id, e), `${h.id}, época ${e}`).toEqual([])
      for (let e = primera; e <= 6; e++) expect(alturasEn(h.id, e).length, `${h.id}, época ${e}`).toBeGreaterThan(0)
    }
  })
})

describe('Colegio San José de Tarbes, desde 1911 (#356)', () => {
  // Lecturas del plano de 1936 (docs/educacion-georreferencia.json), en píxeles del mosaico.
  const PATIO_1936 = [6294, 10495] // el medio del patio
  const CRUJIA_NORTE_1936 = [6303, 10471]
  const ALA_OESTE_1936 = [6218, 10500] // el ala angosta suelta al oeste: no es del hito
  const MASA_1911 = [6436.6, 10398.3] // el centro de la masa roja n.º 35 de Razetti, con el calce de 1911

  test('la planta es un cuerpo con patio: el patio queda abierto y reservado, sin casas', () => {
    expect(dentro('colegio-tarbes', PATIO_1936, 5)).toBe(false)
    expect(reservadoEn(colegioTarbes, PATIO_1936, 5)).toBe(true)
    expect(dentro('colegio-tarbes', CRUJIA_NORTE_1936, 5)).toBe(true)
    const [a, b] = [(PATIO_TARBES.a0 + PATIO_TARBES.a1) / 2, (PATIO_TARBES.b0 + PATIO_TARBES.b1) / 2]
    const centro = aPixeles(MARCO_TARBES, a, b)
    expect(Math.hypot(centro[0] - PATIO_1936[0], centro[1] - PATIO_1936[1])).toBeLessThan(6) // 3 m
  })

  test('mide lo que dice el texto: unos 63 × 37 m con un patio de 15 × 13,5 m, dos plantas', () => {
    expect(CUERPO_TARBES.a1 - CUERPO_TARBES.a0).toBe(63)
    expect(CUERPO_TARBES.b1 - CUERPO_TARBES.b0).toBe(37)
    expect(PATIO_TARBES.a1 - PATIO_TARBES.a0).toBe(15)
    expect(PATIO_TARBES.b1 - PATIO_TARBES.b0).toBe(13.5)
    expect(Math.max(...alturasEn('colegio-tarbes', 5))).toBeCloseTo(PLANTAS_TARBES * ALTO_PLANTA_TARBES_M, 1)
  })

  test('en 1911 va la masa roja de Razetti donde la deja su calce, y desde 1936 el cuerpo del DCN', () => {
    expect(dentro('colegio-tarbes', MASA_1911, 4)).toBe(true)
    expect(dentro('colegio-tarbes', MASA_1911, 5)).toBe(false)
    expect(dentro('colegio-tarbes', CRUJIA_NORTE_1936, 4)).toBe(false)
    for (const e of [5, 6]) {
      expect(dentro('colegio-tarbes', CRUJIA_NORTE_1936, e), `época ${e}`).toBe(true)
      expect(reservadoEn(colegioTarbes, ALA_OESTE_1936, e), `ala, época ${e}`).toBe(false)
      expect(reservadoEn(colegioTarbes, MASA_1911, e), `masa de 1911, época ${e}`).toBe(false)
    }
    // la masa de 1911 queda a unos 86 m del cuerpo de 1936: es el calce, y el texto lo dice
    const d = Math.hypot(MASA_1911[0] - PATIO_1936[0], MASA_1911[1] - PATIO_1936[1]) * PLANO.metro
    expect(Math.round(d)).toBe(86)
    // la cruz: un cuerpo de 60 × 27,5 m y un resalto de 21 m a cada lado
    const { cuerpo, norte, sur } = BLOQUE_TARBES_1911
    expect([cuerpo.a1 - cuerpo.a0, cuerpo.b1 - cuerpo.b0]).toEqual([60, 27.5])
    expect([norte.a1 - norte.a0, sur.a1 - sur.a0]).toEqual([21, 21])
    expect(dentro('colegio-tarbes', aPixeles(MARCO_TARBES_1911, -1, -18), 4)).toBe(true)
    expect(dentro('colegio-tarbes', aPixeles(MARCO_TARBES_1911, 25, -18), 4)).toBe(false) // fuera de la cruz
  })
})

describe('Liceo Fermín Toro, en 1946 (#360)', () => {
  const p = (a, b) => aPixeles(MARCO_FERMIN_TORO, a, b)

  test('el cuerpo longitudinal con tres alas al oeste y patios abiertos entre ellas', () => {
    const { ala1, ala2, ala3, longitudinal } = PIEZAS_FERMIN_TORO
    for (const ala of [ala1, ala2, ala3]) expect(dentro('liceo-fermin-toro', p(-60, (ala.b0 + ala.b1) / 2), 6)).toBe(true)
    for (const b of [(ala1.b1 + ala2.b0) / 2, (ala2.b1 + ala3.b0) / 2]) {
      expect(dentro('liceo-fermin-toro', p(-60, b), 6), `patio en b=${b}`).toBe(false)
      expect(reservadoEn(liceoFerminToro, p(-60, b), 6), `patio reservado en b=${b}`).toBe(true)
    }
    expect(dentro('liceo-fermin-toro', p((longitudinal.a0 + longitudinal.a1) / 2, 30), 6)).toBe(true)
  })

  test('tres pisos en las aulas y dos en el cuerpo del sur', () => {
    const altos = new Set(alturasEn('liceo-fermin-toro', 6).map((y) => Math.round(y * 10) / 10))
    expect(Math.max(...altos)).toBeCloseTo(PISOS_AULAS * ALTO_PISO_FT_M, 1)
    expect(altos.has(PISOS_COMPLEMENTARIOS * ALTO_PISO_FT_M)).toBe(true)
  })

  test('queda entre Marcos Parra y Solís, y la reserva no llega a las esquinas', () => {
    for (const nombre of ['Marcos Parra', 'Solís']) {
      const px = esquina(nombre)
      expect(px, nombre).toBeDefined()
      expect(reservadoEn(liceoFerminToro, px, 6), nombre).toBe(false)
    }
    const centro = p(-37, 46)
    expect(centro[1]).toBeGreaterThan(esquina('Solís')[1])
    expect(centro[1]).toBeLessThan(esquina('Marcos Parra')[1])
  })
})

describe('Palacio de Educación Nacional, esquina del Conde (#375)', () => {
  test('la planta es el rectángulo rayado de 1936: 843 m² y lados de unos 30 m', () => {
    expect(area(CONTORNO_PALACIO_PX) * PLANO.metro ** 2).toBeCloseTo(843, 0)
    const lados = CONTORNO_PALACIO_PX.map(([x, y], i) => {
      const [x1, y1] = CONTORNO_PALACIO_PX[(i + 1) % 4]
      return Math.round(Math.hypot(x1 - x, y1 - y) * PLANO.metro * 10) / 10
    })
    expect(lados).toEqual([30.6, 30.6, 25.1, 30.5])
    expect(Math.max(...alturasEn('palacio-educacion', 6))).toBeCloseTo(PISOS_PALACIO * ALTO_PISO_PALACIO_M, 1)
  })

  test('va en el ángulo noreste de la esquina del Conde, sin pisar la calle', () => {
    const conde = esquina('El Conde')
    expect(conde).toEqual([8626.0, 6668.5])
    expect(reservadoEn(palacioEducacion, conde, 6)).toBe(false)
    expect(palacioEducacion.x).toBeGreaterThan(conde[0])
    expect(palacioEducacion.y).toBeLessThan(conde[1])
  })

  test('la marca nace en 1936 con el rótulo del plano y el límite R9 de ese año, y en 1946 toma el hito', () => {
    const marca = MARCAS.find((m) => m.id === 'palacio-educacion')
    expect(marca.hito).toBe('palacio-educacion')
    expect(marca.nace).toBe(5)
    expect(marca.nombres.map(([e]) => e)).toEqual([5, 6])
    expect(marca.fuente).toMatch(/MIN\. DE EDUCACION/)
    const limite = LIMITES_1936.marcas.find((l) => l.regla === 'R9' && l.elemento === 'palacio-educacion')
    expect(limite?.tipo).toBe('hito pendiente')
  })
})

describe('marcas y fichas (#356, #360, #375)', () => {
  test('cada hito tiene su marca y su ficha, con los años de sus textos dentro de la vida de la marca', () => {
    const normalizadas = normalizarMarcas(MARCAS.filter((m) => EDUCACION.some((h) => h.id === m.id)), { hitos: HITOS, coords })
    expect(normalizadas.map((m) => m.id).sort()).toEqual(['colegio-tarbes', 'liceo-fermin-toro', 'palacio-educacion'])
    // Tarbes lleva además la fila de 1911, sobre la masa de Razetti
    const de1911 = MARCAS.find((m) => m.id === 'colegio-tarbes-1911')
    expect([de1911.hito, de1911.nace, de1911.muere]).toEqual(['colegio-tarbes', 4, 5])
    expect(FICHAS['colegio-tarbes-1911'].textos.map(([e]) => e)).toEqual([4])
    for (const m of normalizadas) {
      const ficha = FICHAS[m.id]
      expect(ficha, m.id).toBeDefined()
      for (const [e] of ficha.textos) expect(e, m.id).toBeGreaterThanOrEqual(m.nace)
      expect(ficha.dudas.length, m.id).toBeGreaterThan(0)
    }
  })

  test('cada marca cae sobre la planta de su hito en cada época en que los dos están (R9)', () => {
    for (const m of MARCAS.filter((f) => EDUCACION.some((h) => h.id === f.hito))) {
      const h = EDUCACION.find((x) => x.id === m.hito)
      const punto = [m.x ?? h.x, m.y ?? h.y]
      for (let e = Math.max(m.nace, h.nace); e < (m.muere || 7); e++) expect(dentro(h.id, punto, e), `${m.id}, época ${e}`).toBe(true)
    }
  })

  test('las fuentes enlazan las páginas que se citan', () => {
    const fuente = (id) => MARCAS.find((m) => m.id === id).fuente
    expect(fuente('colegio-tarbes')).toMatch(/guiaccs\.com\/obras\/colegio-san-jose-de-tarbes/)
    expect(fuente('colegio-tarbes-1911')).toMatch(/Razetti/)
    expect(fuente('liceo-fermin-toro')).toMatch(/fundaayc\.com\/2019\/05\/27/)
    expect(fuente('palacio-educacion')).toMatch(/fundaayc\.com\/2016\/10\/07/)
  })
})
