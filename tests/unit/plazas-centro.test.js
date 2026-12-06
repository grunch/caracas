import { describe, test, expect } from 'vitest'
import {
  plazasCentro, plazaCapuchinos, plazaWashington, plazaFalcon,
  MARCO_CAPUCHINOS, CUADRO_CAPUCHINOS, MARCO_WASHINGTON, CUADRO_WASHINGTON, MARCO_FALCON, CUADRO_FALCON,
} from '../../src/hitos/datos/plazas-centro.js'
import { MARCAS_PLAZAS_CENTRO } from '../../src/plazas-centro-datos.js'
import { FICHAS_PLAZAS_CENTRO } from '../../src/plazas-centro-fichas.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { validarFichas, contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasDeEpoca } from '../../tools/suelo-manzanas-lib.mjs'
import GEO from '../../docs/plazas-centro-georreferencia.json' with { type: 'json' }
import { plazasEstatuas } from '../../src/hitos/datos/plazas-estatuas.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const IDS = ['plaza-capuchinos', 'plaza-washington', 'plaza-falcon']
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const marca = (id) => marcas.find((m) => m.id === id)
const unitario = ([x, y]) => [x / Math.hypot(x, y), y / Math.hypot(x, y)]

/** ¿Se cruzan dos polígonos convexos? Separación por ejes (los dos son rectángulos o casi). */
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

/** El cuadro del dossier (origen, eje, rangos s y t en píxeles) pasado a centro y medidas en metros. */
function cuadroDelDossier({ origen, eje, s, t }) {
  const [ux, uy] = unitario(eje)
  const [sc, tc] = [(s[0] + s[1]) / 2, (t[0] + t[1]) / 2]
  return {
    centro: [origen[0] + sc * ux - tc * uy, origen[1] + sc * uy + tc * ux],
    ancho: (s[1] - s[0]) * PLANO.metro, fondo: (t[1] - t[0]) * PLANO.metro,
  }
}

/** Área de un polígono en m² (fórmula del cordón). */
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2

describe('las plazas de Capuchinos, Washington y Falcón son hitos de suelo (#389, #390, #391)', () => {
  test('están en HITOS una vez cada una, al final, y pasan la validación', () => {
    expect(plazasCentro.map((h) => h.id)).toEqual(IDS)
    for (const h of plazasCentro) expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás; detrás solo van las
    // plazas de #392–#394, las huellas de 1889 de #365 y #366 y la plaza de San Jacinto (#245), que entraron después
    const i = HITOS.findIndex((h) => h.id === IDS[0])
    expect(HITOS.slice(i, HITOS.findIndex((h) => h.id === 'tranvia-la-pastora') + 1).map((h) => h.id)).toEqual([...IDS, ...plazasEstatuas.map((h) => h.id), 'hipodromo-1889', 'circo-puente-nuevo', 'calvario-paseo', 'plaza-venezolano', 'los-caobos', 'plazas-india', 'patio-la-guaira', 'patio-central', 'patio-palo-grande', 'tranvias-1911', 'tranvias-1889', 'tranvia-la-pastora'])
    expect(validarHitos(plazasCentro, PLANO)).toEqual([])
  })

  test('los ven los pasos de retiro (hitosConPlanta) y se caminan', () => {
    for (const id of IDS) {
      const [h] = hitosConPlanta().filter((x) => x.id === id)
      expect(h, id).toBeDefined()
      expect(h.transitable, id).toBe(true)
    }
  })

  test('nacen con el primer plano que las dibuja como plaza: Capuchinos en 1843, Washington y Falcón en 1889; ninguna muere', () => {
    expect(plazasCentro.map((h) => [h.id, h.nace, h.muere])).toEqual([
      ['plaza-capuchinos', 2, 0], ['plaza-washington', 3, 0], ['plaza-falcon', 3, 0],
    ])
  })

  test('son solo suelo: Capuchinos de tierra en 1843, Washington jardín, Falcón de tierra hasta 1936', () => {
    for (const h of plazasCentro) {
      expect(h.partes.every((p) => p.tipo === 'terraza'), h.id).toBe(true)
      expect(h.terraza, h.id).toBeUndefined() // no toma una de las terrazas del relieve
    }
    const piso = (h) => (e) => h.partes.filter((p) => p.nace <= e && (!p.muere || e < p.muere)).map((p) => p.piso)
    expect(EPOCAS.map(piso(plazaCapuchinos))).toEqual([[], ['tierra'], ['jardin'], ['jardin'], ['jardin'], ['jardin']])
    expect(EPOCAS.map(piso(plazaWashington))).toEqual([[], [], ['jardin'], ['jardin'], ['jardin'], ['jardin']])
    expect(EPOCAS.map(piso(plazaFalcon))).toEqual([[], [], ['tierra'], ['tierra'], ['tierra'], ['jardin']])
    expect(plazaWashington.partes).toEqual([{ tipo: 'terraza', ...CUADRO_WASHINGTON, nace: 3, piso: 'jardin' }])
  })

  test('cada cuadro es el del dossier: mismo centro, eje y medidas', () => {
    const pares = [
      ['plaza-capuchinos', MARCO_CAPUCHINOS, CUADRO_CAPUCHINOS],
      ['plaza-washington', MARCO_WASHINGTON, CUADRO_WASHINGTON],
      ['plaza-falcon', MARCO_FALCON, CUADRO_FALCON],
    ]
    for (const [id, marco, cuadro] of pares) {
      const g = GEO.plazas[id].cuadro
      const d = cuadroDelDossier(g)
      expect(marco.x, id).toBeCloseTo(d.centro[0], 0)
      expect(marco.y, id).toBeCloseTo(d.centro[1], 0)
      expect([...marco.eje], id).toEqual(g.eje)
      expect(cuadro.ancho, id).toBeCloseTo(d.ancho, 1)
      expect(cuadro.fondo, id).toBeCloseTo(d.fondo, 1)
      expect([marco.x, marco.y], id).toEqual(g.centro)
      expect([cuadro.ancho, cuadro.fondo], id).toEqual([g.anchoM, g.fondoM])
    }
  })

  test('el cuadro de Capuchinos es el mayor rectángulo apoyado en el borde sur que cabe en el trapecio: el 60 %', () => {
    const { borde1936 } = GEO.plazas['plaza-capuchinos']
    const trapecio = borde1936.vertices
    expect(areaM2(trapecio)).toBeCloseTo(borde1936.areaM2, -1)
    // las cuatro esquinas del cuadro caen dentro del trapecio (o sobre su borde, a menos de 1 px)
    const { x, y } = MARCO_CAPUCHINOS
    const hacia = ([px, py]) => { const d = Math.hypot(x - px, y - py); return [px + (x - px) / d, py + (y - py) / d] }
    for (const p of plazaCapuchinos.planta[0]) expect(puntoEnPoligono(hacia(p), trapecio), JSON.stringify(p)).toBe(true)
    const fraccion = (CUADRO_CAPUCHINOS.ancho * CUADRO_CAPUCHINOS.fondo) / areaM2(trapecio)
    expect(fraccion).toBeGreaterThan(0.59)
    expect(fraccion).toBeLessThan(0.61)
    // el máximo de h (156,3 − 0,7735 h) en h ≤ 52,8 px está en el tope: subir el cuadro lo achicaría
    const area = (h) => h * (156.3 - 0.7735 * h)
    expect(area(52.8)).toBeGreaterThan(area(50))
    expect(GEO.plazas['plaza-capuchinos'].cuadro.areaM2).toBeCloseTo(CUADRO_CAPUCHINOS.ancho * CUADRO_CAPUCHINOS.fondo, -1)
  })

  test('el monumento de Falcón de 1936 y el redondel de Capuchinos caen dentro de sus cuadros', () => {
    expect(puntoEnPoligono(GEO.plazas['plaza-falcon'].borde1936.monumento, plazaFalcon.planta[0])).toBe(true)
    expect(puntoEnPoligono(GEO.plazas['plaza-capuchinos'].borde1936.redondel, plazaCapuchinos.planta[0])).toBe(true)
  })

  // R13 y R2: una plaza no puede montarse sobre el edificio que tiene al lado ni sobre ningún otro hito en pie
  test('ningún cuadro pisa la planta ni el recinto de otro hito en pie en la misma época', () => {
    const otros = hitosConPlanta().filter((h) => !IDS.includes(h.id))
    for (const plaza of plazasCentro) {
      for (const e of EPOCAS.filter((e) => vivo(plaza, e))) {
        const pisados = otros.filter((h) => vivo(h, e) && [...h.planta, ...(h.suprime ?? [])].some((pol) => secruzan(pol, plaza.planta[0])))
        expect(pisados.map((h) => h.id), `${plaza.id} en ${e}`).toEqual([])
      }
    }
  })

  test('Washington queda entre Santa Teresa y el Teatro Nacional, y Falcón al este de Las Mercedes, sin tocarlos', () => {
    const hito = (id) => HITOS.find((h) => h.id === id)
    for (const id of ['santa-teresa', 'teatro-nacional']) {
      for (const pol of [...hito(id).planta, ...(hito(id).suprime ?? [])]) expect(secruzan(pol, plazaWashington.planta[0]), id).toBe(false)
    }
    const merced = hito('las-mercedes')
    for (const pol of [...merced.planta, ...merced.suprime]) expect(secruzan(pol, plazaFalcon.planta[0])).toBe(false)
    // el teatro está al sur del cuadro, a menos de 1 m de su borde, y la iglesia al norte, a menos de 2 m
    const [ux, uy] = MARCO_WASHINGTON.eje
    const b = (p) => ((p[0] - MARCO_WASHINGTON.x) * -uy + (p[1] - MARCO_WASHINGTON.y) * ux) * PLANO.metro
    const norteTeatro = Math.min(...hito('teatro-nacional').planta[0].map(b))
    const surIglesia = Math.max(...hito('santa-teresa').planta[0].map(b))
    expect(norteTeatro - CUADRO_WASHINGTON.fondo / 2).toBeGreaterThan(0)
    expect(norteTeatro - CUADRO_WASHINGTON.fondo / 2).toBeLessThan(1)
    expect(-CUADRO_WASHINGTON.fondo / 2 - surIglesia).toBeGreaterThan(0)
    expect(-CUADRO_WASHINGTON.fondo / 2 - surIglesia).toBeLessThan(2)
  })

  test('la reserva es el cuadro mismo y no se lleva los árboles', () => {
    for (const h of plazasCentro) {
      expect(h.suprime, h.id).toEqual(h.planta)
      expect(h.sinArboles, h.id).toBeUndefined()
      expect(puntoEnPoligono([h.x, h.y], h.planta[0]), h.id).toBe(true)
    }
  })

  test('cada hito cita sus planos y fuentes con enlace y deja escrito por qué no levanta las estatuas', () => {
    expect(plazaCapuchinos.fuente).toMatch(/H ” 27 de Abril/)
    expect(plazaCapuchinos.fuente).toMatch(/R ” Abril — S 8/)
    expect(plazaCapuchinos.fuente).toMatch(/sin empedrado/)
    expect(plazaCapuchinos.fuente).toMatch(/https:\/\/archive\.org\/details\/estatuasypilasan00land/)
    expect(plazaWashington.fuente).toMatch(/G ” Washington/)
    expect(plazaWashington.fuente).toMatch(/O ” Washington — Av\. S\./)
    expect(plazaWashington.fuente).toMatch(/Plaza Henry Clay/)
    expect(plazaWashington.fuente).toMatch(/https:\/\/es\.wikipedia\.org\/wiki\/Plaza_Washington_\(Caracas\)/)
    expect(plazaFalcon.fuente).toMatch(/M ” Falcón/)
    expect(plazaFalcon.fuente).toMatch(/P ” Falcón — O\. 5\./)
    expect(plazaFalcon.fuente).toMatch(/plaza de las Mercedes ó Falcón/)
    expect(plazaFalcon.fuente).toMatch(/https:\/\/archive\.org\/details\/laiglesiayplazad00land/)
    expect(plazaCapuchinos.verificar.join(' ')).toMatch(/estatua de Zamora \(1881\).*no se dibujan/)
    expect(plazaWashington.verificar.join(' ')).toMatch(/estatua de Washington \(1883–1921\) no se dibuja/)
    expect(plazaFalcon.verificar.join(' ')).toMatch(/estatua de Falcón \(1881\) no se dibuja/)
  })
})

describe('el texto dice lo que dibuja el código', () => {
  test('las medidas de los cuadros aparecen igual en el hito, la ficha y el dossier', () => {
    const fmt = (n) => String(n).replace('.', ',')
    expect(FICHAS_PLAZAS_CENTRO['plaza-capuchinos'].textos.find(([e]) => e === 5)[1]).toMatch(`${fmt(CUADRO_CAPUCHINOS.ancho)} por ${fmt(CUADRO_CAPUCHINOS.fondo)} metros`)
    expect(FICHAS_PLAZAS_CENTRO['plaza-henry-clay'].textos.find(([e]) => e === 5)[1]).toMatch(`${fmt(CUADRO_WASHINGTON.ancho)} por ${fmt(CUADRO_WASHINGTON.fondo)} metros`)
    expect(FICHAS_PLAZAS_CENTRO['plaza-falcon'].textos.find(([e]) => e === 5)[1]).toMatch(`${fmt(CUADRO_FALCON.ancho)} por ${fmt(CUADRO_FALCON.fondo)} metros`)
  })

  test('las fracciones de R13 del dossier salen de las áreas que dice', () => {
    const r = GEO.plazas['plaza-washington'].r13
    expect(r).toMatch(/2\.662 m²/)
    expect((2662 / 12910 * 100).toFixed(1).replace('.', ',')).toBe('20,6')
    expect(r).toMatch(/el 20,6 %/)
    expect(GEO.plazas['plaza-falcon'].r13).toMatch(/a caballo/)
    expect(GEO.plazas['plaza-capuchinos'].r13).toMatch(/ninguna manzana/)
  })
})

describe('las marcas y las fichas de las tres plazas', () => {
  test('están en MARCAS y FICHAS, y validan', () => {
    for (const m of MARCAS_PLAZAS_CENTRO) expect(MARCAS.filter((x) => x.id === m.id)).toEqual([m])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    for (const id of [...IDS, 'plaza-henry-clay']) expect(FICHAS[id]).toBe(FICHAS_PLAZAS_CENTRO[id])
    expect(validarFichas(FICHAS, MARCAS, HITOS)).toEqual([])
  })

  test('son espacios (no edificios, R9) y van atadas a su hito', () => {
    for (const id of IDS) expect(MARCAS.find((m) => m.id === id), id).toMatchObject({ clase: 'espacio', hito: id })
  })

  test('viven lo mismo que su hito y llevan el nombre de cada plano; Washington pasa a la marca de 1936', () => {
    const vivas = (id) => EPOCAS.filter((e) => vivaEn(marca(id), e))
    expect(vivas('plaza-capuchinos')).toEqual([2, 3, 4, 5, 6])
    // la Plaza Washington se nombra hasta 1911; desde 1936 la nombra la marca del rótulo de ese plano, que ya estaba
    expect(vivas('plaza-washington')).toEqual([3, 4])
    expect(vivas('plaza-henry-clay')).toEqual([5, 6])
    expect(puntoEnPoligono([marca('plaza-henry-clay').px, marca('plaza-henry-clay').py], plazaWashington.planta[0])).toBe(true)
    expect(vivas('plaza-falcon')).toEqual([3, 4, 5, 6])
    const nombres = (id) => EPOCAS.filter((e) => vivaEn(marca(id), e)).map((e) => nombreEn(marca(id), e).nombre)
    expect(nombres('plaza-capuchinos')).toEqual(['Plaza de San Juan', 'Plaza 27 de Abril', 'Plaza Abril', 'Plaza de Capuchinos', 'Plaza de Capuchinos'])
    expect(nombres('plaza-washington')).toEqual(['Plaza Washington', 'Plaza Washington'])
    expect(nombres('plaza-henry-clay')).toEqual(['Plaza Henry Clay', 'Plaza Henry Clay'])
    expect(nombres('plaza-falcon')).toEqual(['Plaza Falcón', 'Plaza Falcón', 'Plaza Falcón', 'Plaza Falcón'])
  })

  test('cuentan como plazas para el suelo generado en las épocas en que viven', () => {
    const esPlaza = (id) => EPOCAS.map((e) => plazasDeEpoca(MARCAS, HITOS, e).some((p) => p.id === id))
    expect(esPlaza('plaza-capuchinos')).toEqual([false, true, true, true, true, true])
    expect(esPlaza('plaza-washington')).toEqual([false, false, true, true, false, false])
    expect(esPlaza('plaza-henry-clay')).toEqual([false, false, false, false, true, true])
    expect(esPlaza('plaza-falcon')).toEqual([false, false, true, true, true, true])
  })

  test('cada ficha tiene un párrafo por época que vive, con lo que dibuja cada plano', () => {
    const desde = (id) => FICHAS_PLAZAS_CENTRO[id].textos.map(([e]) => e)
    expect(desde('plaza-capuchinos')).toEqual([2, 3, 4, 5, 6])
    expect(desde('plaza-washington')).toEqual([3, 4])
    expect(desde('plaza-henry-clay')).toEqual([5, 6])
    expect(desde('plaza-falcon')).toEqual([3, 4, 5, 6])
    const texto = (id, e) => contenidoDeFicha({ marca: marca(id), ficha: FICHAS_PLAZAS_CENTRO[id], epoca: e }).parrafos[0].texto
    expect(texto('plaza-capuchinos', 2)).toMatch(/sin empedrado/)
    expect(texto('plaza-capuchinos', 3)).toMatch(/28 de octubre de 1881/)
    expect(texto('plaza-washington', 3)).toMatch(/1888/)
    expect(contenidoDeFicha({ marca: marca('plaza-henry-clay'), ficha: FICHAS_PLAZAS_CENTRO['plaza-henry-clay'], epoca: 5 }).parrafos[0].texto).toMatch(/19 de abril de 1921/)
    expect(texto('plaza-falcon', 3)).toMatch(/14 de octubre de 1880/)
    expect(texto('plaza-falcon', 6)).toMatch(/canteros verdes/)
  })

  test('las dudas dicen lo que no se dibuja y lo que las fuentes no concuerdan', () => {
    expect(FICHAS_PLAZAS_CENTRO['plaza-capuchinos'].dudas).toMatch(/punta norte y la cuña del este/)
    expect(FICHAS_PLAZAS_CENTRO['plaza-capuchinos'].dudas).toMatch(/1776/)
    expect(FICHAS_PLAZAS_CENTRO['plaza-henry-clay'].dudas).toMatch(/no se halló cuándo ni por qué/)
    expect(FICHAS_PLAZAS_CENTRO['plaza-falcon'].dudas).toMatch(/brazo corto/)
  })
})
