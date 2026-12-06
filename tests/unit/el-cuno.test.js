import { describe, test, expect } from 'vitest'
import { casaDeMoneda, cuartelDelCuno, elCuno, PIEZAS_20_PX, CONTORNO_37_PX, PISOS_EL_CUNO } from '../../src/hitos/datos/el-cuno.js'
import { MARCAS_EL_CUNO, PUNTO_ESCUELA_PX } from '../../src/el-cuno-datos.js'
import { FICHAS_EL_CUNO } from '../../src/el-cuno-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { indexarEsquinas, buscarNombre } from '../../src/buscador.js'
import ESQUINAS from '../../tools/geo/esquinas/1936-esquinas.json' with { type: 'json' }
import GEO from '../../docs/el-cuno-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2
const coma = (n, dec = 1) => n.toFixed(dec).replace('.', ',')
const esConvexo = (p) => {
  const giros = p.map((_, i) => {
    const [[a0, b0], [a1, b1], [a2, b2]] = [0, 1, 2].map((k) => p[(i + k) % p.length])
    return Math.sign((a1 - a0) * (b2 - b1) - (b1 - b0) * (a2 - a1))
  }).filter(Boolean)
  return giros.every((g) => g === giros[0])
}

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

describe('El Cuño frente a Caja de Agua (#604): un hito por plano', () => {
  test('los dos hitos están en HITOS una vez y pasan la validación', () => {
    for (const h of elCuno) {
      expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
      expect(construirHitos([h], crearCoords(PLANO)).indices.length).toBeGreaterThan(0)
    }
    expect(validarHitos(elCuno, PLANO)).toEqual([])
  })

  test('cada fase vive solo en su plano: Casa de Moneda en 1889, Cuartel del Cuño en 1911', () => {
    expect(EPOCAS.filter((e) => vivo(casaDeMoneda, e))).toEqual([3])
    expect(EPOCAS.filter((e) => vivo(cuartelDelCuno, e))).toEqual([4])
  })

  test('la planta de 1889 es el bloque n.º 20 del dossier, en dos piezas convexas', () => {
    const E = GEO.bloque20.esquinasPx
    expect(PIEZAS_20_PX.map((p) => p.map((v) => [...v]))).toEqual([
      [E.noroeste, E.escalonNorte, E.escalonInterior, GEO.bloque20.corte, E.suroeste],
      [E.escalonInterior, E.este, E.sureste, GEO.bloque20.corte],
    ])
    for (const p of PIEZAS_20_PX) expect(esConvexo(p)).toBe(true)
    // el corte cae sobre el lado sur
    const [so, se, c] = [E.suroeste, E.sureste, GEO.bloque20.corte]
    const cruz = (se[0] - so[0]) * (c[1] - so[1]) - (se[1] - so[1]) * (c[0] - so[0])
    expect(Math.abs(cruz) / Math.hypot(se[0] - so[0], se[1] - so[1])).toBeLessThan(0.5)
    expect(Math.round(PIEZAS_20_PX.reduce((s, p) => s + areaM2(p), 0))).toBe(GEO.bloque20.areaM2)
    expect(casaDeMoneda.planta).toEqual(PIEZAS_20_PX.map((p) => p.map((v) => [...v])))
    // solar completo en las dos fases: se va toda casa genérica que comparta área con la planta (puerta del #466)
    for (const h of elCuno) expect(h.solarCompleto, h.id).toBe(true)
  })

  test('la planta de 1911 es el bloque n.º 37 del dossier, sin forzar la de 1889', () => {
    const E = GEO.bloque37.esquinasPx
    expect(CONTORNO_37_PX.map((v) => [...v])).toEqual([E.noroeste, E.norte, E.noreste, E.sureste, E.suroeste])
    expect(Math.round(areaM2(CONTORNO_37_PX))).toBe(GEO.bloque37.areaM2)
    expect(cuartelDelCuno.suprime).toEqual([CONTORNO_37_PX.map((v) => [...v])])
    expect(GEO.bloque37.rellenoM2).toBeLessThan(GEO.bloque37.areaM2)
    expect(GEO.bloque37.areaM2 / GEO.bloque20.areaM2).toBeLessThan(0.75)
  })

  test('los dos bloques están al noreste de la esquina de Caja de Agua', () => {
    const [esquina] = ESQUINAS.filter((e) => e.nombre === 'Caja de Agua')
    for (const p of [...PIEZAS_20_PX.flat(), ...CONTORNO_37_PX]) {
      expect(p[0]).toBeGreaterThan(esquina.px[0])
      expect(p[1]).toBeLessThan(esquina.px[1])
    }
  })

  test('volúmenes genéricos de dos pisos de 5 m en las dos épocas, con la altura dicha estimada', () => {
    for (const h of elCuno) {
      expect(h.partes).toHaveLength(1)
      expect(h.partes[0].tipo).toBe('prismas')
      expect(h.partes[0].alto).toBe(PISOS_EL_CUNO * 5)
      expect(h.verificar[0]).toMatch(/^Volumen genérico: .*la altura no tiene fuente/)
    }
    // las piezas de 1889 en metros del marco son las mismas en píxeles
    const [x, y] = [casaDeMoneda.x, casaDeMoneda.y]
    expect(casaDeMoneda.partes[0].poligonos).toEqual(PIEZAS_20_PX.map((p) => p.map(([px, py]) => [(px - x) * 0.5, (py - y) * 0.5])))
  })

  test('no pisan la planta ni el recinto de otro hito en pie en su época', () => {
    for (const h of elCuno) {
      const propios = [...h.planta, ...h.suprime]
      const epoca = h.nace
      const otros = hitosConPlanta().filter((o) => o.id !== h.id && vivo(o, epoca))
      const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])].some((pol) => propios.some((q) => secruzan(pol, q))))
      expect(pisados.map((o) => o.id), h.id).toEqual([])
    }
  })

  test('las cifras de R13 del dossier salen de las áreas que dice', () => {
    const r = GEO.r13
    const manzana = 10879
    const dentro = 0.828268701482667 * GEO.bloque20.areaM2
    expect(r).toMatch(`${coma((dentro / manzana) * 100)} % de ella`)
    expect(r).toMatch(`(${Math.round(dentro).toLocaleString('de-DE')} m², el 82,8 %)`)
    expect(r).toMatch(`(${Math.round(GEO.bloque20.areaM2 - dentro)} m²)`)
    expect(r).toMatch(`el ${coma((GEO.bloque37.areaM2 / manzana) * 100)} % de ella`)
  })
})

describe('marcas y fichas de El Cuño', () => {
  test('cada marca vive solo en su fase y abre su ficha', () => {
    const vida = Object.fromEntries(MARCAS_EL_CUNO.map((m) => [m.id, EPOCAS.filter((e) => vivaEn(marcas.find((x) => x.id === m.id), e))]))
    expect(vida).toEqual({ 'casa-de-moneda-cuno': [3], 'cuartel-del-cuno': [4], 'escuela-artes-plasticas-cuno': [5, 6] })
    for (const m of MARCAS_EL_CUNO) expect(FICHAS[m.id]).toBe(FICHAS_EL_CUNO[m.id])
    expect(nombreEn(marcas.find((x) => x.id === 'cuartel-del-cuno'), 4).nombre).toBe('Cuartel del Cuño')
  })

  test('la escuela no lleva hito y su punto es el centro del cuartel de 1911', () => {
    const escuela = MARCAS_EL_CUNO.find((m) => m.id === 'escuela-artes-plasticas-cuno')
    expect(escuela.hito).toBeUndefined()
    expect(puntoEnPoligono(PUNTO_ESCUELA_PX, CONTORNO_37_PX)).toBe(true)
    expect([cuartelDelCuno.x, cuartelDelCuno.y]).toEqual([...PUNTO_ESCUELA_PX])
  })

  test('el buscador encuentra los dos edificios con su época', () => {
    const indice = indexarEsquinas([], { metro: PLANO.metro, plaza: PLANO.plaza, lugares: lugaresDe(HITOS) })
    for (const [texto, id, nace] of [['Casa de Moneda', 'casa-de-moneda-cuno', 3], ['Cuartel del Cuño', 'cuartel-del-cuno', 4]]) {
      const r = buscarNombre(indice, texto)
      const [lugar] = (r?.entradas ?? []).filter((e) => e.id === id)
      expect(lugar?.nace, texto).toBe(nace)
    }
  })

  test('las fichas separan lo documentado de lo estimado y no confunden las dos Casas de Moneda', () => {
    expect(FICHAS_EL_CUNO['casa-de-moneda-cuno'].textos[0][1]).toMatch('«en octubre de 1886 empezó á funcionar la Casa de Moneda»')
    expect(FICHAS_EL_CUNO['casa-de-moneda-cuno'].textos[0][1]).toMatch('12 de junio de 1889')
    expect(FICHAS_EL_CUNO['cuartel-del-cuno'].textos[0][1]).toMatch('«37 Cuartel del Cuño.—N. 4.—Caja de Agua»')
    for (const id of ['casa-de-moneda-cuno', 'cuartel-del-cuno']) {
      expect(FICHAS_EL_CUNO[id].dudas).toMatch('los 10 metros')
      expect(FICHAS_EL_CUNO[id].dudas).toMatch('esquina de Jesuitas')
    }
    expect(FICHAS_EL_CUNO['escuela-artes-plasticas-cuno'].dudas).toMatch('una sola fuente')
    expect(casaDeMoneda.fuente).toMatch('cidep.online')
    expect(cuartelDelCuno.fuente).toMatch('maps.princeton.edu')
    expect(MARCAS_EL_CUNO.find((m) => m.id === 'escuela-artes-plasticas-cuno').fuente).toMatch('moma.org')
  })
})
