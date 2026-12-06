import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  cementerioBritanico, cementerioAleman, SOLAR_ALEMAN_PX, RECINTO_BRITANICO_1843_PX, RECINTO_BRITANICO_1911_PX,
  ALTO_MURO_M, ESPESOR_MURO_M, murosDe,
} from '../../src/hitos/datos/cementerios-extranjeros.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { poligonosConVida } from '../../src/hitos/datos/fases-geometricas.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
const dossier = JSON.parse(readFileSync(new URL('../../docs/cementerios-extranjeros-georreferencia.json', import.meta.url), 'utf8'))

// épocas: 1 = 1772, 2 = 1843, 3 = 1889, 4 = 1911, 5 = 1936, 6 = 1946
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivoEn = ({ desde, hasta }, e) => desde <= e && (!hasta || hasta > e)
const reservadoEn = (hito, punto, e) => zonasDeSupresion([hito]).some((z) => vivoEn(z, e) && puntoEnPoligono(punto, z.poligono))
const sueloPropioEn = (hito, punto, e) => poligonosConVida(hito, 'sueloPropio').some((z) => vivoEn(z, e) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (id, punto, e) => hitosConPlanta().some((h) => h.id === id && h.nace <= e && (!h.muere || h.muere > e) && h.planta.some((p) => puntoEnPoligono(punto, p)))
const areaM2 = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [x1, y1] = p[(i + 1) % p.length]; return s + x * y1 - x1 * y }, 0)) / 2 * PLANO.metro ** 2

function verticesEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  let n = 0
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) n++
  }
  return n
}

// Puntos de prueba, en píxeles del mosaico (docs/cementerios-extranjeros-georreferencia.json)
const CENTRO_ALEMAN = [7953, 8988] // el solar libre de 1936, al norte de la Oeste 18
const CENTRO_R_1911 = [7977, 9160] // el r de Razetti, al sur de la Oeste 18
const SOLO_JESURUN = [8040, 9370] // dentro del recinto de 1843, fuera del r de 1911
const CALLE_OESTE_18 = [7950, 9058] // la calzada entre los dos

describe('los cementerios Británico y Alemán de Quinta Crespo (#568)', () => {
  test('entran una vez cada uno en el catálogo de hitos y son válidos', () => {
    expect(HITOS.filter((h) => h.id === 'cementerio-britanico')).toEqual([cementerioBritanico])
    expect(HITOS.filter((h) => h.id === 'cementerio-aleman')).toEqual([cementerioAleman])
    expect(validarHitos([cementerioBritanico, cementerioAleman], PLANO)).toEqual([])
  })

  test('el británico vive de 1843 a 1911 y el alemán de 1889 a 1936: ni antes, ni en 1946', () => {
    expect([cementerioBritanico.nace, cementerioBritanico.muere]).toEqual([2, 5])
    expect([cementerioAleman.nace, cementerioAleman.muere]).toEqual([3, 6])
    for (const e of EPOCAS) {
      expect(verticesEn('cementerio-britanico', e) > 0, `británico en ${e}`).toBe(e >= 2 && e <= 4)
      expect(verticesEn('cementerio-aleman', e) > 0, `alemán en ${e}`).toBe(e >= 3 && e <= 5)
    }
  })

  test('el británico reserva el recinto de Jesurún en 1843 y el r de Razetti en 1889 y 1911', () => {
    expect(reservadoEn(cementerioBritanico, SOLO_JESURUN, 2)).toBe(true)
    for (const e of [3, 4]) expect(reservadoEn(cementerioBritanico, SOLO_JESURUN, e), `época ${e}`).toBe(false)
    for (const e of [2, 3, 4]) expect(reservadoEn(cementerioBritanico, CENTRO_R_1911, e), `época ${e}`).toBe(true)
    for (const e of [1, 5, 6]) expect(reservadoEn(cementerioBritanico, CENTRO_R_1911, e), `época ${e}`).toBe(false)
    for (const e of [2, 3, 4]) expect(sueloPropioEn(cementerioBritanico, CENTRO_R_1911, e), `suelo en ${e}`).toBe(true)
    expect(sueloPropioEn(cementerioBritanico, SOLO_JESURUN, 3)).toBe(false)
  })

  test('el alemán reserva el solar de 1936 de 1889 a 1936, con su suelo', () => {
    for (const e of EPOCAS) {
      expect(reservadoEn(cementerioAleman, CENTRO_ALEMAN, e), `época ${e}`).toBe(e >= 3 && e <= 5)
      expect(sueloPropioEn(cementerioAleman, CENTRO_ALEMAN, e), `suelo en ${e}`).toBe(e >= 3 && e <= 5)
    }
  })

  test('ninguno toca la calzada de la Oeste 18', () => {
    for (const e of EPOCAS) {
      expect(reservadoEn(cementerioAleman, CALLE_OESTE_18, e)).toBe(false)
      expect(reservadoEn(cementerioBritanico, CALLE_OESTE_18, e)).toBe(false)
    }
  })

  test('las huellas son las del dossier, con sus áreas recalculadas', () => {
    const { lecturas } = dossier
    expect(SOLAR_ALEMAN_PX).toEqual(lecturas['1936'].solar_norte)
    expect(RECINTO_BRITANICO_1843_PX).toEqual(lecturas['1843'].britanico.recinto)
    expect(RECINTO_BRITANICO_1911_PX).toEqual(lecturas['1911'].r)
    const areas = [
      [lecturas['1936'].solar_norte, lecturas['1936'].solar_norte_area_m2],
      [lecturas['1843'].britanico.recinto, lecturas['1843'].britanico.area_m2],
      [lecturas['1843'].britanico.cuerpo_rayado, lecturas['1843'].britanico.cuerpo_area_m2],
      [lecturas['1889'].b_aleman, lecturas['1889'].b_area_m2],
      [lecturas['1889'].c_britanico, lecturas['1889'].c_area_m2],
      [lecturas['1911'].q, lecturas['1911'].q_area_m2],
      [lecturas['1911'].r, lecturas['1911'].r_area_m2],
    ]
    for (const [poligono, area] of areas) expect(Math.round(areaM2(poligono))).toBe(area)
  })

  test('el muro es la única colisión: va por dentro del recinto, de espesor y alto estimados', () => {
    expect(ESPESOR_MURO_M).toBeGreaterThan(0)
    expect(ALTO_MURO_M).toBeGreaterThanOrEqual(2)
    expect(ALTO_MURO_M).toBeLessThanOrEqual(2.5)
    // un cuadrilátero por lado del recinto
    expect(murosDe(SOLAR_ALEMAN_PX)).toHaveLength(SOLAR_ALEMAN_PX.length)
    // el centro no choca; un punto a 0,1 m por dentro del muro oeste, sí
    expect(chocaEn('cementerio-aleman', CENTRO_ALEMAN, 4)).toBe(false)
    const [[x0, y0], , , , , , , , , [x1, y1]] = SOLAR_ALEMAN_PX
    const medio = [(x0 + x1) / 2 + 0.4, (y0 + y1) / 2]
    expect(chocaEn('cementerio-aleman', medio, 4)).toBe(true)
    // cada muro cae dentro del recinto (con medio milímetro de holgura)
    for (const muro of murosDe(RECINTO_BRITANICO_1911_PX)) {
      for (const [x, y] of muro) {
        const adentro = [[0, 0], [0.001, 0], [-0.001, 0], [0, 0.001], [0, -0.001]].some(([dx, dy]) => puntoEnPoligono([x + dx, y + dy], RECINTO_BRITANICO_1911_PX))
        expect(adentro).toBe(true)
      }
    }
    for (const h of [cementerioAleman, cementerioBritanico]) expect(h.verificar.join(' ')).toMatch(/estimad/)
  })

  test('las marcas: el británico de 1843 a 1911 sobre su hito, el alemán de 1889 a 1936', () => {
    const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    const brit = MARCAS.find((m) => m.id === 'cementerio-britanico')
    const alem = MARCAS.filter((m) => m.id === 'cementerio-aleman')
    expect(alem).toHaveLength(1)
    expect(brit.hito).toBe('cementerio-britanico')
    expect(alem[0].hito).toBe('cementerio-aleman')
    const de = (id) => marcas.find((m) => m.id === id)
    for (const e of EPOCAS) {
      expect(vivaEn(de('cementerio-britanico'), e), `británico ${e}`).toBe(e >= 2 && e <= 4)
      expect(vivaEn(de('cementerio-aleman'), e), `alemán ${e}`).toBe(e >= 3 && e <= 5)
    }
    expect(nombreEn(de('cementerio-aleman'), 3).nombre).toBe('Cementerio Alemán')
    expect(nombreEn(de('cementerio-britanico'), 4).nombre).toBe('Cementerio Británico')
    // los dos son espacios (R9 no les pide hito), y su punto cae dentro de su propio recinto en cada época
    for (const id of ['cementerio-britanico', 'cementerio-aleman']) {
      const m = de(id)
      expect(MARCAS.find((f) => f.id === id).clase).toBe('espacio')
      const hito = HITOS.find((h) => h.id === id)
      for (const e of EPOCAS.filter((e) => vivaEn(m, e))) expect(reservadoEn(hito, [m.px, m.py], e), `${id} ${e}`).toBe(true)
    }
  })

  test('las fichas cuentan por qué existían, el decreto de 1876 y la demolición de 1941, con fuente', () => {
    const brit = FICHAS['cementerio-britanico']
    const alem = FICHAS['cementerio-aleman']
    expect(brit && alem).toBeTruthy()
    const todo = (f) => [...f.textos.map(([, t]) => t), f.hoy, f.dudas].join(' ')
    expect(todo(brit)).toMatch(/1834/)
    expect(todo(brit)).toMatch(/no católicos|protestantes/)
    expect(todo(alem)).toMatch(/1853/)
    expect(todo(alem)).toMatch(/1941/)
    for (const f of [brit, alem]) expect(todo(f)).toMatch(/1876/)
    // el cruce de letras de Razetti queda dicho
    expect(brit.dudas).toMatch(/Razetti/)
    expect(alem.dudas).toMatch(/Razetti/)
    // los textos no pasan la vida de la marca
    expect(brit.textos.map(([e]) => e).every((e) => e >= 2)).toBe(true)
    expect(alem.textos.map(([e]) => e).every((e) => e >= 3)).toBe(true)
  })
})
