import { describe, test, expect } from 'vitest'
import { calvarioPaseo, paseoCalvario, ETAPAS_PASEO, ALTO_SUELO_M, MARCO_PASEO } from '../../src/hitos/datos/calvario-paseo.js'
import { PASEO_1889, PASEO_1911, PASEO_1936, PASEO_1946 } from '../../src/hitos/datos/calvario-paseo-trazado.js'
import { LADO_MAXIMO_M } from '../../src/hitos/datos/trazado-suelo.js'
import { capillaLourdes, arcoFederacion } from '../../src/hitos/datos/calvario.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/calvario-paseo-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const area = (pol) => Math.abs(pol.reduce((s, [a, b], i) => {
  const [a1, b1] = pol[(i + 1) % pol.length]
  return s + a * b1 - a1 * b
}, 0)) / 2
const pares = (plano) => Array.from({ length: plano.length / 2 }, (_, i) => [plano[2 * i], plano[2 * i + 1]])
/** Área (m²) de un polígono [contorno, ...huecos] en anillos planos de píxeles. */
const areaPoligono = ([c, ...hs]) => (area(pares(c)) - hs.reduce((s, h) => s + area(pares(h)), 0)) * PLANO.metro ** 2
const lados = (t) => [0, 1, 2].map((i) => Math.hypot(t[(i + 1) % 3][0] - t[i][0], t[(i + 1) % 3][1] - t[i][1]))
/** De metros del marco a píxeles del mosaico (eje al este: a hacia el este, b hacia el sur). */
const aPx = ([a, b]) => [MARCO_PASEO.x + a / PLANO.metro, MARCO_PASEO.y + b / PLANO.metro]
const centro = (t) => aPx([0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3))
const TRAZADOS = { 1889: PASEO_1889, 1911: PASEO_1911, 1936: PASEO_1936, 1946: PASEO_1946 }
const EPOCA_DE = { 1889: 3, 1911: 4, 1936: 5, 1946: 6 }
const CAPAS = ['caminos', 'jardines', 'escalinata']
const partesEn = (e) => paseoCalvario.partes.filter((p) => vivo({ nace: p.nace, muere: p.muere }, e))

describe('el paseo de El Calvario, por plano, es suelo (#436)', () => {
  test('está en HITOS una vez, al final, y pasa la validación', () => {
    expect(calvarioPaseo).toEqual([paseoCalvario])
    expect(HITOS.filter((h) => h.id === 'calvario-paseo')).toEqual([paseoCalvario])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás; detrás van los hitos de
    // suelo y de vías que entraron después (#245, #265, #273)
    const fin = HITOS.findIndex((h) => h.id === 'tranvia-la-pastora') + 1 // hasta el tranvía de La Pastora (#274): detrás van los que entraron después (#270)
    expect(HITOS.at(fin - 10)).toBe(paseoCalvario)
    expect(HITOS.slice(fin - 9, fin - 3).map((h) => h.id)).toEqual(['plaza-venezolano', 'los-caobos', 'plazas-india', 'patio-la-guaira', 'patio-central', 'patio-palo-grande']) // detrás, las líneas de tranvía de 1911 y de 1889 y el tranvía de La Pastora (#274)
    expect(validarHitos(calvarioPaseo, PLANO)).toEqual([])
  })

  test('nace en 1889 y sigue en todas las épocas siguientes, cada una con el trazado de su plano', () => {
    expect(EPOCAS.filter((e) => vivo(paseoCalvario, e))).toEqual([3, 4, 5, 6])
    expect(ETAPAS_PASEO.map(([nace, muere]) => [nace, muere])).toEqual([[3, 4], [4, 5], [5, 6], [6, 0]])
    // en cada época viven solo las capas de su plano, y nunca dos trazados a la vez
    expect(partesEn(3).map((p) => p.capa)).toEqual(['caminos', 'jardines', 'escalinata'])
    expect(partesEn(4).map((p) => p.capa)).toEqual(['caminos', 'escalinata'])
    expect(partesEn(5).map((p) => p.capa)).toEqual(['jardines', 'escalinata'])
    expect(partesEn(6).map((p) => p.capa)).toEqual(['caminos', 'escalinata'])
    for (const e of [1, 2]) expect(partesEn(e)).toEqual([])
  })

  test('en 1936 no hay caminos: el plano no los distingue de los taludes', () => {
    expect(PASEO_1936.caminos).toEqual([])
    expect(PASEO_1911.jardines).toEqual([])
    expect(PASEO_1946.jardines).toEqual([])
  })

  test('es solo suelo: losas de 15 cm que siguen el terreno; se camina y no reserva nada', () => {
    expect(new Set(paseoCalvario.partes.map((p) => p.tipo))).toEqual(new Set(['suelo']))
    for (const p of paseoCalvario.partes) expect(p.alto).toBe(ALTO_SUELO_M)
    expect(ALTO_SUELO_M).toBe(0.15)
    expect(paseoCalvario.transitable).toBe(true)
    expect(paseoCalvario.planta).toEqual([])
    for (const campo of ['suprime', 'sinArboles']) expect(paseoCalvario[campo], campo).toBeUndefined()
    // sin planta, los pasos de retiro (R13) no lo ven: no retira manzanas
    expect(hitosConPlanta().some((h) => h.id === 'calvario-paseo')).toBe(false)
  })

  test('caminos de tierra, jardines de césped liso (material de jardín sin canteros) y escalinata de piedra', () => {
    for (const p of paseoCalvario.partes) {
      if (p.capa === 'caminos') expect(p.color).toBe(0xb39a72)
      if (p.capa === 'jardines') expect([p.mat, p.color]).toEqual([3, [0, 0, -1]])
      if (p.capa === 'escalinata') expect(p.color).toBe(0x8a8378)
    }
  })

  test('construye su geometría', () => {
    const b = construirHitos([paseoCalvario], crearCoords(PLANO))
    expect(b.indices.length).toBeGreaterThan(0)
  })
})

describe('los triángulos del suelo', () => {
  test(`ningún lado pasa de ${LADO_MAXIMO_M} m, y cada capa de cada plano suma el área de sus polígonos`, () => {
    for (const p of paseoCalvario.partes) for (const t of p.triangulos) expect(Math.max(...lados(t))).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-9)
    for (const [anio, trazado] of Object.entries(TRAZADOS)) {
      for (const capa of CAPAS) {
        const parte = paseoCalvario.partes.find((p) => p.capa === capa && p.nace === EPOCA_DE[anio])
        const esperada = trazado[capa].reduce((s, p) => s + areaPoligono(p), 0)
        const dibujada = parte ? parte.triangulos.reduce((s, t) => s + area(t), 0) : 0
        expect(Math.abs(dibujada - esperada), `${anio} ${capa}`).toBeLessThan(0.01)
      }
    }
  })

  test('las áreas y los conteos son los del dossier', () => {
    for (const [anio, trazado] of Object.entries(TRAZADOS)) {
      const { areasM2, poligonos } = GEO.generado[anio]
      for (const capa of CAPAS) {
        // el dossier redondea el área de shapely al metro: hasta 1 m² de diferencia
        expect(Math.abs(trazado[capa].reduce((s, p) => s + areaPoligono(p), 0) - areasM2[capa]), `${anio} ${capa}`).toBeLessThanOrEqual(1)
        expect(trazado[capa].length, `${anio} ${capa}`).toBe(poligonos[capa])
      }
    }
  })
})

describe('dónde cae', () => {
  test('en ninguna época pisa la capilla, el arco ni la planta de otro hito en pie', () => {
    for (const e of [3, 4, 5, 6]) {
      const otros = hitosConPlanta().filter((h) => h.id !== 'calvario-paseo' && vivo(h, e))
      const zonas = otros.flatMap((h) => [...h.planta, ...(h.suprime ?? [])].map((pol) => ({ id: h.id, pol })))
      const pisados = new Set()
      for (const p of partesEn(e)) {
        for (const t of p.triangulos) {
          const c = centro(t)
          for (const z of zonas) if (puntoEnPoligono(c, z.pol)) pisados.add(z.id)
        }
      }
      expect([...pisados], `época ${e}`).toEqual([])
      expect(otros.some((h) => h.id === capillaLourdes.id), `época ${e}`).toBe(true)
      expect(otros.some((h) => h.id === arcoFederacion.id), `época ${e}`).toBe(e >= 4)
    }
  })

  test('el calce local de 1889 deja cada control a menos de 5 m, y sin él se corrían de 15 a 63 m', () => {
    const { residuosM, sinCorregirM, dejandoUnoFueraM } = GEO.generado['1889'].calceLocal
    expect(Object.keys(residuosM)).toEqual(Object.keys(GEO.calceLocal.controles))
    for (const r of Object.values(residuosM)) expect(r).toBeLessThan(5)
    expect(Math.min(...Object.values(sinCorregirM))).toBeGreaterThan(15)
    expect(Math.max(...Object.values(dejandoUnoFueraM))).toBeLessThan(16)
  })

  test('el calce local de 1911 (afín) deja cada control a menos de 7 m; la semejanza los dejaba a más de 9', () => {
    const { residuosM, sinCorregirM, semejanzaResiduosM, dejandoUnoFueraM } = GEO.generado['1911'].calceLocal
    // dejando uno fuera, la afín es inestable en los extremos: el texto del hito da esas cifras
    expect(Object.keys(dejandoUnoFueraM)).toEqual(Object.keys(residuosM))
    expect(paseoCalvario.verificar.join(' ')).toMatch(new RegExp(`${Math.round(dejandoUnoFueraM.escalinata)} m en la escalinata`))
    expect(Object.keys(residuosM)).toEqual(Object.keys(GEO.calceLocal1911.controles))
    for (const r of Object.values(residuosM)) expect(r).toBeLessThan(7)
    expect(Math.min(...Object.values(semejanzaResiduosM))).toBeGreaterThan(9)
    expect(Math.max(...Object.values(sinCorregirM))).toBeGreaterThan(24)
  })
})

describe('los textos dicen lo que dibuja el código', () => {
  test('la marca y la ficha de El Calvario dicen qué se dibuja en cada época', () => {
    const marca = MARCAS.find((m) => m.id === 'calvario')
    expect(marca.dudas).toMatch(/En 1889, 1911 y 1946 se dibujan los caminos y la escalinata de cada plano/)
    expect(marca.dudas).toMatch(/en 1936, solo los jardines y las escalinatas/)
    expect(marca.dudas).not.toMatch(/el trazado de 1911 en adelante/)
    const t = new Map(FICHAS.calvario.textos)
    expect(t.get(3)).toMatch(/en 1889, los caminos y la explanada son de tierra, los jardines de césped y la escalinata de piedra/)
    expect(t.get(3)).toMatch(/las estatuas, las balaustradas y los muros de las terrazas no se modelan/)
    expect(t.get(4)).toMatch(/el mapa dibuja sus caminos, la explanada de la cima y el abanico del este/)
    expect(t.get(4)).not.toMatch(/el mapa no los modela/)
    expect(t.get(5)).toMatch(/el mapa dibuja los jardines y las escalinatas; los caminos no/)
    expect(t.get(6)).toMatch(/los caminos blancos del plano de 1946 y el abanico del este/)
    expect(FICHAS.calvario.dudas).toMatch(/cada época dibuja el trazado de su plano/)
    expect(FICHAS.calvario.dudas).not.toMatch(/solo se dibuja el de 1889/)
  })

  test('las fuentes llevan enlace y lo no medido queda en verificar', () => {
    for (const plano of ['1889-bnf-mestre', '1911-princeton', 'WCWdb_18053', 'WCWdb_18051']) expect(paseoCalvario.fuente).toMatch(plano)
    expect(paseoCalvario.fuente).toMatch(/https:\/\/elarchivo\.org\//)
    const v = paseoCalvario.verificar.join(' ')
    expect(v).toMatch(/estatuas/)
    expect(v).toMatch(/calce local/)
    expect(v).toMatch(/En 1936 no se dibujan caminos/)
  })
})
