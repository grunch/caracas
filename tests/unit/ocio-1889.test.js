import { describe, test, expect } from 'vitest'
import {
  ocio1889, hipodromo1889, circoPuenteNuevo, MARCO_HIPODROMO, MEDIDAS_HIPODROMO, FRANJAS_HIPODROMO,
  MARCO_CIRCO, MEDIDAS_CIRCO, ALTO_HUELLA_M,
} from '../../src/hitos/datos/ocio-1889.js'
import { MARCAS_OCIO_1889 } from '../../src/ocio-1889-datos.js'
import { FICHAS_OCIO_1889 } from '../../src/ocio-1889-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/ocio-1889-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const IDS = ['hipodromo-1889', 'circo-puente-nuevo']
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const fmt = (n) => String(n).replace('.', ',')
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2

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

describe('el Hipódromo (#365) y el Circo de Puente Nuevo (#366) son huellas de 1889', () => {
  test('están en HITOS una vez cada uno, al final, y pasan la validación', () => {
    expect(ocio1889.map((h) => h.id)).toEqual(IDS)
    for (const h of ocio1889) expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás
    const fin = HITOS.findIndex((h) => h.id === 'tranvia-la-pastora') + 1 // hasta el tranvía de La Pastora (#274): detrás van los que entraron después (#270)
    expect(HITOS.slice(fin - 12, fin - 10).map((h) => h.id)).toEqual(IDS) // detrás, el paseo de El Calvario (#436), la plaza de San Jacinto (#245), los trazados de #265 y #266 los patios ferroviarios (#273) y los tranvías de 1911, 1889 y La Pastora (#274)
    expect(validarHitos(ocio1889, PLANO)).toEqual([])
  })

  test('viven solo en 1889: el plano de 1911 ya no los dibuja', () => {
    for (const h of ocio1889) expect(EPOCAS.filter((e) => vivo(h, e)), h.id).toEqual([3])
  })

  test('solo huella: prismas de 15 cm que siguen el terreno, sin volumen', () => {
    for (const h of ocio1889) {
      for (const p of h.partes) {
        expect(p.tipo, h.id).toBe('prismas')
        expect(p.alto, h.id).toBe(ALTO_HUELLA_M)
        expect(p.sobreTerreno, h.id).toBe(true)
      }
    }
    expect(ALTO_HUELLA_M).toBe(0.15)
  })

  test('los ven los pasos de retiro (hitosConPlanta), se caminan y reservan su recinto de casas y árboles', () => {
    for (const id of IDS) {
      const [h] = hitosConPlanta().filter((x) => x.id === id)
      expect(h, id).toBeDefined()
      expect(h.transitable, id).toBe(true)
    }
    for (const h of ocio1889) {
      expect(h.suprime, h.id).toEqual(h.planta)
      expect(h.sinArboles, h.id).toEqual(h.planta)
      expect(h.planta.some((pol) => puntoEnPoligono([h.x, h.y], pol)), h.id).toBe(true)
    }
  })

  test('construyen geometría solo en 1889', () => {
    const coords = crearCoords(PLANO)
    for (const h of ocio1889) {
      const b = construirHitos([h], coords)
      expect(b.indices.length, h.id).toBeGreaterThan(0)
    }
  })

  test('ninguno pisa la planta ni el recinto de otro hito en pie en 1889', () => {
    const otros = hitosConPlanta().filter((h) => !IDS.includes(h.id) && vivo(h, 3))
    for (const h of ocio1889) {
      const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])].some((pol) => h.planta.some((q) => secruzan(pol, q))))
      expect(pisados.map((o) => o.id), h.id).toEqual([])
    }
  })
})

describe('el hipódromo es el rectángulo del dossier', () => {
  const g = GEO.hitos['hipodromo-1889']
  test('centro, eje y medidas coinciden con las esquinas leídas', () => {
    const es = Object.values(g.esquinasPx)
    const centro = [es.reduce((s, p) => s + p[0], 0) / 4, es.reduce((s, p) => s + p[1], 0) / 4]
    expect(MARCO_HIPODROMO.x).toBeCloseTo(centro[0], 0)
    expect(MARCO_HIPODROMO.y).toBeCloseTo(centro[1], 0)
    expect([MARCO_HIPODROMO.x, MARCO_HIPODROMO.y]).toEqual(g.centroPx)
    expect([...MARCO_HIPODROMO.eje]).toEqual(g.eje)
    expect(Math.hypot(...MARCO_HIPODROMO.eje)).toBeCloseTo(1, 3)
    const { norte, este, sur, oeste } = g.esquinasPx
    const largo = (Math.hypot(oeste[0] - norte[0], oeste[1] - norte[1]) + Math.hypot(sur[0] - este[0], sur[1] - este[1])) / 2 * PLANO.metro
    const ancho = (Math.hypot(este[0] - norte[0], este[1] - norte[1]) + Math.hypot(sur[0] - oeste[0], sur[1] - oeste[1])) / 2 * PLANO.metro
    expect(MEDIDAS_HIPODROMO.largo).toBeCloseTo(largo, 0)
    expect(MEDIDAS_HIPODROMO.ancho).toBeCloseTo(ancho, 0)
    expect([MEDIDAS_HIPODROMO.largo, MEDIDAS_HIPODROMO.ancho]).toEqual([g.largoM, g.anchoM])
    expect([MEDIDAS_HIPODROMO.cuerpoNoreste, MEDIDAS_HIPODROMO.cuerpoSuroeste]).toEqual([g.cuerpos.noreste.fondoM, g.cuerpos.suroeste.fondoM])
  })

  test('las esquinas leídas caen a menos de 2 m de las del recinto', () => {
    const recinto = hipodromo1889.planta[0]
    for (const p of Object.values(g.esquinasPx)) {
      const d = Math.min(...recinto.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))) * PLANO.metro
      expect(d, JSON.stringify(p)).toBeLessThan(2)
    }
  })

  test('las tres franjas cubren el largo sin huecos: cuerpo, pista, cuerpo', () => {
    const { suroeste, pista, noreste } = FRANJAS_HIPODROMO
    expect(suroeste[0]).toBe(-MEDIDAS_HIPODROMO.largo / 2)
    expect(suroeste[1]).toBe(pista[0])
    expect(pista[1]).toBe(noreste[0])
    expect(noreste[1]).toBe(MEDIDAS_HIPODROMO.largo / 2)
    // los tramos de la huella suman el área del rectángulo
    const area = hipodromo1889.partes.flatMap((p) => p.poligonos).reduce((s, pol) => s + areaM2(pol) / PLANO.metro ** 2, 0)
    expect(area).toBeCloseTo(MEDIDAS_HIPODROMO.largo * MEDIDAS_HIPODROMO.ancho, 0)
    // ningún cuadro pasa de 10 m de lado: cada vértice toma su cota en una cuesta de unos 19 m con lomo a lo ancho
    for (const pol of hipodromo1889.partes.flatMap((p) => p.poligonos)) {
      expect(Math.abs(pol[1][0] - pol[0][0])).toBeLessThanOrEqual(10 + 1e-9)
      expect(Math.abs(pol[2][1] - pol[1][1])).toBeLessThanOrEqual(10 + 1e-9)
    }
  })
})

describe('el circo es el anillo del dossier', () => {
  const g = GEO.hitos['circo-puente-nuevo']
  test('centro, eje, radios y cuerpo del norte coinciden con el dossier', () => {
    expect([MARCO_CIRCO.x, MARCO_CIRCO.y]).toEqual(g.centroPx)
    expect([...MARCO_CIRCO.eje]).toEqual(g.eje)
    expect(Math.hypot(...MARCO_CIRCO.eje)).toBeCloseTo(1, 2)
    expect([MEDIDAS_CIRCO.radio, MEDIDAS_CIRCO.ruedo, MEDIDAS_CIRCO.cuerpo.ancho]).toEqual([g.radioM, g.ruedoM, g.cuerpoNorte.anchoM])
    // el frente leído del cuerpo del norte va con el eje y su ancho es el del cuerpo, a menos de 0,5 m
    const [[x0, y0], [x1, y1]] = g.cuerpoNorte.frentePx
    const largo = Math.hypot(x1 - x0, y1 - y0)
    expect(largo * PLANO.metro).toBeCloseTo(MEDIDAS_CIRCO.cuerpo.ancho, 0)
    expect(((x1 - x0) / largo) * MARCO_CIRCO.eje[0] + ((y1 - y0) / largo) * MARCO_CIRCO.eje[1]).toBeGreaterThan(0.999)
  })

  test('el cuerpo del norte queda al norte del anillo y lo toca', () => {
    const [cuerpo] = circoPuenteNuevo.planta.slice(1)
    for (const [, y] of cuerpo) expect(y).toBeLessThan(MARCO_CIRCO.y)
    const frente = Math.min(...cuerpo.map(([, y]) => y))
    expect((MARCO_CIRCO.y - frente) * PLANO.metro).toBeGreaterThan(MEDIDAS_CIRCO.radio)
    expect(secruzan(cuerpo, circoPuenteNuevo.planta[0])).toBe(true)
  })

  test('el anillo es de losa y el ruedo de tierra, sin hueco ni encimado', () => {
    const [anillo, ruedo] = circoPuenteNuevo.partes
    expect(ruedo.poligonos).toHaveLength(1)
    const exterior = Math.PI * MEDIDAS_CIRCO.radio ** 2
    const areaAnillo = anillo.poligonos.slice(0, -1).reduce((s, pol) => s + areaM2(pol) / PLANO.metro ** 2, 0)
    const areaRuedo = areaM2(ruedo.poligonos[0]) / PLANO.metro ** 2
    expect((areaAnillo + areaRuedo) / exterior).toBeGreaterThan(0.98)
    expect((areaAnillo + areaRuedo) / exterior).toBeLessThan(1)
  })
})

describe('marcas y fichas', () => {
  test('cada hito tiene su marca viva solo en 1889, con el nombre del plano, y su ficha', () => {
    expect(MARCAS_OCIO_1889.map((m) => m.id)).toEqual(IDS)
    for (const id of IDS) {
      const m = marcas.find((x) => x.id === id)
      expect(m.hito, id).toBe(id)
      expect(EPOCAS.filter((e) => vivaEn(m, e)), id).toEqual([3])
      expect(FICHAS[id], id).toBe(FICHAS_OCIO_1889[id])
    }
    expect(nombreEn(marcas.find((x) => x.id === 'hipodromo-1889'), 3).nombre).toBe('Hipódromo')
    expect(nombreEn(marcas.find((x) => x.id === 'circo-puente-nuevo'), 3).nombre).toBe('Circo de Puente Nuevo')
  })

  test('el texto dice las medidas que dibuja el código', () => {
    const textoH = FICHAS_OCIO_1889['hipodromo-1889'].textos[0][1]
    expect(textoH).toMatch(`${fmt(MEDIDAS_HIPODROMO.largo)} por ${fmt(MEDIDAS_HIPODROMO.ancho)} metros`)
    expect(hipodromo1889.fuente).toMatch(`${fmt(MEDIDAS_HIPODROMO.largo)} × ${fmt(MEDIDAS_HIPODROMO.ancho)} m`)
    expect(hipodromo1889.verificar.join(' ')).toMatch(`${fmt(MEDIDAS_HIPODROMO.cuerpoSuroeste)} m en el suroeste y de ${MEDIDAS_HIPODROMO.cuerpoNoreste} m en el noreste`)
    const textoC = FICHAS_OCIO_1889['circo-puente-nuevo'].textos[0][1]
    expect(textoC).toMatch(`${2 * MEDIDAS_CIRCO.radio} metros de diámetro, con el ruedo de ${2 * MEDIDAS_CIRCO.ruedo} metros`)
    expect(circoPuenteNuevo.verificar.join(' ')).toMatch(`${2 * MEDIDAS_CIRCO.radio} m de diámetro exterior y ${2 * MEDIDAS_CIRCO.ruedo} m de ruedo; el cuerpo del norte, de ${fmt(MEDIDAS_CIRCO.cuerpo.ancho)} m`)
  })

  test('las cifras de R13 del dossier salen de las áreas que dice', () => {
    const r = GEO.hitos['circo-puente-nuevo'].r13
    expect(r).toMatch(/1\.587 m²/)
    expect(r).toMatch(/7\.412 m²/)
    // el 74,8 % del recinto en la manzana es el 16,0 % de ella
    expect((0.748 * 1587 / 7412 * 100).toFixed(1).replace('.', ',')).toBe('16,0')
    expect(r).toMatch(/74,8 %/)
    expect(r).toMatch(/16,0 %/)
  })

  test('las fuentes llevan enlace y dicen por qué no se levantan tribunas ni graderío', () => {
    expect(hipodromo1889.fuente).toMatch(/41 «Hipódromo»/)
    expect(hipodromo1889.fuente).toMatch(/https:\/\/igvsb\.gob\.ve\/adminigvsb\/pdf\/pdf_1671731115\.pdf/)
    expect(hipodromo1889.fuente).toMatch(/Hipódromo de Sarría, el cual contó con gradas para el público/)
    expect(circoPuenteNuevo.fuente).toMatch(/28 «Circo»/)
    expect(circoPuenteNuevo.fuente).toMatch(/https:\/\/elestimulo\.com\/el-viejo-nuevo-circo-de-caracas\//)
    expect(circoPuenteNuevo.fuente).toMatch(/inaugurado el 19 de diciembre de 1880/)
    expect(hipodromo1889.verificar.join(' ')).toMatch(/No se levantan las tribunas/)
    expect(circoPuenteNuevo.verificar.join(' ')).toMatch(/No se levanta el graderío/)
  })
})
