import { describe, test, expect } from 'vitest'
import { plazaVenezolano, MARCO_VENEZOLANO, CUADRO_VENEZOLANO } from '../../src/hitos/datos/plaza-venezolano.js'
import { sanJacinto, mercadoSanJacinto, solarDelMercado } from '../../src/hitos/datos/san-jacinto.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { validarFichas } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasDeEpoca } from '../../tools/suelo-manzanas-lib.mjs'
import GEO from '../../docs/san-jacinto-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const fmt = (n) => String(n).replace('.', ',')
// la manzana del mapa (hoy V1772-37223-0-0): sus cuatro esquinas en los informes de retiro de las seis épocas
const MANZANA = GEO.manzana_del_mapa.esquinas_px

/** ¿Se cruzan dos polígonos convexos? Separación por ejes. */
function secruzan(p, q) {
  for (const pol of [p, q]) {
    for (let i = 0; i < pol.length; i++) {
      const [a, b] = [pol[i], pol[(i + 1) % pol.length]]
      const n = [b[1] - a[1], a[0] - b[0]]
      const proy = (ps) => ps.map(([x, y]) => x * n[0] + y * n[1])
      const [pp, qq] = [proy(p), proy(q)]
      if (Math.max(...pp) <= Math.min(...qq) || Math.max(...qq) <= Math.min(...pp)) return false
    }
  }
  return true
}

/** Metros hacia el oeste (sobre la calle del norte) desde la esquina noreste de la manzana, como en el dossier. */
function oesteDesdeLaEsquina([x, y]) {
  const { esquina_noreste_px: [ex, ey], oeste: [ox, oy] } = GEO.marco_de_los_hitos
  return ((x - ex) * ox + (y - ey) * oy) * PLANO.metro
}

describe('la Plaza de San Jacinto / El Venezolano es un hito de suelo (#245)', () => {
  test('está en HITOS una vez, al final, y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'plaza-venezolano')).toEqual([plazaVenezolano])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás
    // detrás solo van los trazados de Los Caobos (#265) y de las plazas de La India (#266), que entraron después
    const fin = HITOS.findIndex((h) => h.id === 'tranvia-la-pastora') + 1 // hasta el tranvía de La Pastora (#274): detrás van los que entraron después (#270)
    expect(HITOS.at(fin - 9)).toBe(plazaVenezolano)
    expect(HITOS.slice(fin - 8, fin).map((h) => h.id)).toEqual(['los-caobos', 'plazas-india', 'patio-la-guaira', 'patio-central', 'patio-palo-grande', 'tranvias-1911', 'tranvias-1889', 'tranvia-la-pastora'])
    expect(validarHitos([plazaVenezolano], PLANO)).toEqual([])
  })

  test('vive en las seis épocas, como suelo de tierra que se camina', () => {
    expect([plazaVenezolano.nace, plazaVenezolano.muere]).toEqual([1, 0])
    expect(plazaVenezolano.transitable).toBe(true)
    expect(plazaVenezolano.partes).toEqual([{ tipo: 'terraza', ancho: CUADRO_VENEZOLANO.ancho, fondo: CUADRO_VENEZOLANO.fondo, nace: 1, piso: 'tierra' }])
    const [h] = hitosConPlanta().filter((x) => x.id === 'plaza-venezolano')
    expect(h.transitable).toBe(true)
  })

  test('el cuadro mide 43,5 × 23 m: del mercado (1 m de junta) al borde oeste de la manzana, y tan hondo como el cuerpo norte', () => {
    expect([CUADRO_VENEZOLANO.ancho, CUADRO_VENEZOLANO.fondo]).toEqual([43.5, 23])
    const oestes = plazaVenezolano.planta[0].map(oesteDesdeLaEsquina)
    const oestesMercado = mercadoSanJacinto.planta[0].map(oesteDesdeLaEsquina)
    expect(Math.min(...oestes) - Math.max(...oestesMercado)).toBeCloseTo(1, 1)
    expect(Math.max(...oestes)).toBeCloseTo(107.5, 1)
    // el cuadro cae dentro de las cuatro esquinas de la cuadra del mapa: en el ángulo noroeste que el límite de su
    // manzana deja libre (R13: ninguna manzana, docs/san-jacinto-georreferencia.json), no en la calle
    for (const p of plazaVenezolano.planta[0]) expect(puntoEnPoligono(p, MANZANA), JSON.stringify(p)).toBe(true)
    expect([MARCO_VENEZOLANO.x, MARCO_VENEZOLANO.y]).toEqual(GEO.hitos['plaza-venezolano'].origen_px)
  })

  test('no pisa la planta ni el recinto de ningún otro hito en pie en ninguna época', () => {
    const otros = hitosConPlanta().filter((h) => h.id !== 'plaza-venezolano')
    for (const e of EPOCAS) {
      const pisados = otros.filter((h) => vivo(h, e) && [...h.planta, ...(h.suprime ?? [])].some((pol) => secruzan(pol, plazaVenezolano.planta[0])))
      expect(pisados.map((h) => h.id), `en ${e}`).toEqual([])
    }
    // y queda al oeste del conjunto dominico y del mercado, en el ángulo noroeste de la cuadra
    for (const h of [sanJacinto, solarDelMercado, mercadoSanJacinto]) {
      expect(Math.min(...plazaVenezolano.planta[0].map(oesteDesdeLaEsquina))).toBeGreaterThan(Math.max(...h.suprime.flat().map(oesteDesdeLaEsquina)))
    }
  })

  test('la reserva es el cuadro mismo y no se lleva los árboles', () => {
    expect(plazaVenezolano.suprime).toEqual(plazaVenezolano.planta)
    expect(plazaVenezolano.sinArboles).toBeUndefined()
  })

  test('cita los seis planos y a Landaeta con enlace, y dice qué no se levanta', () => {
    expect(plazaVenezolano.fuente).toMatch(/S ” El Venezolano — E 2\./)
    expect(plazaVenezolano.fuente).toMatch(/” de A\. L\. Guzmán/)
    expect(plazaVenezolano.fuente).toMatch(/«Plaza El Venezolano»/)
    expect(plazaVenezolano.fuente).toMatch(/https:\/\/archive\.org\/details\/estatuasypilasan00land/)
    const verificar = plazaVenezolano.verificar.join(' ')
    expect(verificar).toMatch(`${fmt(CUADRO_VENEZOLANO.ancho)} × ${fmt(CUADRO_VENEZOLANO.fondo)} m`)
    expect(verificar).toMatch(/estatua de Antonio Leocadio Guzmán .*no se dibujan/)
  })
})

describe('la marca y la ficha de la plaza', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
  const marca = marcas.find((m) => m.id === 'plaza-venezolano')

  test('la marca es un espacio atado al hito, cae dentro del cuadro y valida', () => {
    expect(MARCAS.find((m) => m.id === 'plaza-venezolano')).toMatchObject({ clase: 'espacio', hito: 'plaza-venezolano' })
    expect(puntoEnPoligono([marca.px, marca.py], plazaVenezolano.planta[0])).toBe(true)
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(validarFichas(FICHAS, MARCAS, HITOS)).toEqual([])
  })

  test('vive las seis épocas con el nombre de cada plano y cuenta como plaza para el suelo generado', () => {
    expect(EPOCAS.filter((e) => vivaEn(marca, e))).toEqual(EPOCAS)
    expect(EPOCAS.map((e) => nombreEn(marca, e).nombre)).toEqual([
      'Plaza de San Jacinto', 'Plaza de San Jacinto', 'Plaza El Venezolano', 'Plaza El Venezolano', 'Plaza El Venezolano', 'Plaza El Venezolano',
    ])
    for (const e of EPOCAS) expect(plazasDeEpoca(MARCAS, HITOS, e).some((p) => p.id === 'plaza-venezolano'), `en ${e}`).toBe(true)
  })

  test('la ficha dice lo que se dibuja: el cuadro de tierra con sus medidas, y que la pila y la estatua no están', () => {
    const { dudas } = FICHAS['plaza-venezolano']
    expect(dudas).toMatch(`${fmt(CUADRO_VENEZOLANO.ancho)} por ${fmt(CUADRO_VENEZOLANO.fondo)} metros`)
    expect(dudas).toMatch(/de tierra/)
    expect(dudas).toMatch(/no se dibujan/)
  })
})
