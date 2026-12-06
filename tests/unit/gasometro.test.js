import { describe, test, expect } from 'vitest'
import { gasometro, MARCO_GASOMETRO, MEDIDAS_GASOMETRO, RESGUARDO_M } from '../../src/hitos/datos/gasometro.js'
import { MARCAS_GASOMETRO } from '../../src/gasometro-datos.js'
import { FICHAS_GASOMETRO } from '../../src/gasometro-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/gasometro-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2
/** Un punto del mosaico en metros del marco del hito: [a, b]. */
const enMarco = ([x, y]) => {
  const [ux, uy] = MARCO_GASOMETRO.eje
  const [dx, dy] = [(x - MARCO_GASOMETRO.x) * PLANO.metro, (y - MARCO_GASOMETRO.y) * PLANO.metro]
  return [dx * ux + dy * uy, -dx * uy + dy * ux]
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

describe('el gasómetro de la Compañía del Gas (#567)', () => {
  test('está en HITOS una vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'gasometro')).toEqual([gasometro])
    expect(validarHitos([gasometro], PLANO)).toEqual([])
  })

  test('vive solo en 1889: el plano de 1911 ya no dibuja el círculo, ni el de 1936', () => {
    expect(EPOCAS.filter((e) => vivo(gasometro, e))).toEqual([3])
  })

  test('construye geometría', () => {
    expect(construirHitos([gasometro], crearCoords(PLANO)).indices.length).toBeGreaterThan(0)
  })

  test('el marco es el centro del círculo leído y las medidas son las del dossier', () => {
    expect([MARCO_GASOMETRO.x, MARCO_GASOMETRO.y]).toEqual(GEO.circulo.centroPx)
    expect([...MARCO_GASOMETRO.eje]).toEqual(GEO.solar.eje)
    expect(Math.hypot(...MARCO_GASOMETRO.eje)).toBeCloseTo(1, 3)
    expect(MEDIDAS_GASOMETRO.diametro).toBe(GEO.circulo.diametroM)
    expect(Math.abs(2 * GEO.circulo.radioPx * PLANO.metro - MEDIDAS_GASOMETRO.diametro)).toBeLessThan(0.5)
    const { solar: S, cuerpo: C } = MEDIDAS_GASOMETRO
    expect([S.ancho, S.fondo, C.ancho, C.fondo]).toEqual([GEO.solar.anchoM, GEO.solar.fondoM, GEO.cuerpo.anchoM, GEO.cuerpo.fondoM])
    expect([S.a, S.b]).toEqual([GEO.enElMarco.solar.a, GEO.enElMarco.solar.b])
    expect([C.a, C.b]).toEqual([GEO.enElMarco.cuerpo.a, GEO.enElMarco.cuerpo.b])
    // los desplazamientos salen de los centros leídos, a menos de 0,1 m
    for (const [medida, centro] of [[S, GEO.solar.centroPx], [C, GEO.cuerpo.centroPx]]) {
      const [a, b] = enMarco(centro)
      expect(Math.abs(a - medida.a)).toBeLessThan(0.1)
      expect(Math.abs(b - medida.b)).toBeLessThan(0.1)
    }
  })

  test('el centro del solar es el promedio de sus esquinas y las medidas, sus lados', () => {
    for (const forma of [GEO.solar, GEO.cuerpo]) {
      const es = Object.values(forma.esquinasPx)
      expect(es.reduce((s, p) => s + p[0], 0) / 4).toBeCloseTo(forma.centroPx[0], 1)
      expect(es.reduce((s, p) => s + p[1], 0) / 4).toBeCloseTo(forma.centroPx[1], 1)
      const { noroeste: no, noreste: ne, sureste: se, suroeste: so } = forma.esquinasPx
      const d = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) * PLANO.metro
      expect(Math.abs((d(no, ne) + d(so, se)) / 2 - forma.anchoM)).toBeLessThan(1.5)
      expect(Math.abs((d(no, so) + d(ne, se)) / 2 - forma.fondoM)).toBeLessThan(1.5)
    }
  })

  test('la campana es el círculo, y la campana y el cuerpo caen dentro del solar', () => {
    const [campana, cuerpo] = gasometro.planta
    const [solar] = gasometro.sinArboles
    const area = Math.PI * (MEDIDAS_GASOMETRO.diametro / 2) ** 2
    expect(areaM2(campana) / area).toBeGreaterThan(0.98)
    expect(areaM2(campana) / area).toBeLessThan(1)
    for (const p of [...campana, ...cuerpo]) expect(puntoEnPoligono(p, solar), JSON.stringify(p)).toBe(true)
    expect(areaM2(solar)).toBeCloseTo(MEDIDAS_GASOMETRO.solar.ancho * MEDIDAS_GASOMETRO.solar.fondo, 0)
    expect(secruzan(campana, cuerpo)).toBe(false)
  })

  test('quita los árboles de todo el solar y las casas solo de la campana (con su resguardo) y del cuerpo', () => {
    const [campana, cuerpo] = gasometro.planta
    const [zona, cuerpoReservado] = gasometro.suprime
    expect(gasometro.sinArboles).toHaveLength(1)
    expect(areaM2(gasometro.sinArboles[0])).toBeCloseTo(MEDIDAS_GASOMETRO.solar.ancho * MEDIDAS_GASOMETRO.solar.fondo, 0)
    expect(cuerpoReservado).toEqual(cuerpo)
    expect(areaM2(zona) / (Math.PI * (MEDIDAS_GASOMETRO.diametro / 2 + RESGUARDO_M) ** 2)).toBeGreaterThan(0.98)
    for (const p of campana) expect(puntoEnPoligono(p, zona)).toBe(true)
    expect(gasometro.solarCompleto).toBe(true)
    const [h] = hitosConPlanta().filter((x) => x.id === 'gasometro')
    expect(h.suprime).toEqual(gasometro.suprime)
  })

  test('R13: el recinto deja la manzana doble de 1889 por debajo de la mitad ocupada, para que no se retire', () => {
    // U1843-0264-A0 mide 13.270 m²; La Rotunda y el Hospital Civil ya ocupan 5.502 m² (el 41,5 %). Retirarla en 1889 la
    // devolvería sin casas en 1911, 1936 y 1946 (CodeRabbit en #584).
    const recinto = gasometro.suprime.reduce((s, pol) => s + areaM2(pol), 0)
    expect(5502 + recinto).toBeLessThan(0.5 * 13270)
  })

  test('no pisa la planta ni el recinto de otro hito en pie en 1889 (La Rotunda, el Hospital Civil)', () => {
    const otros = hitosConPlanta().filter((h) => h.id !== 'gasometro' && vivo(h, 3))
    const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])]
      .some((pol) => [...gasometro.planta, ...gasometro.suprime].some((q) => secruzan(pol, q))))
    expect(pisados.map((o) => o.id)).toEqual([])
  })

  test('la campana va primero, con su centro en el origen del marco', () => {
    const [primera] = gasometro.partes
    expect(primera.tipo).toBe('tronco')
    expect(primera.a ?? 0).toBe(0)
    expect(primera.b ?? 0).toBe(0)
    expect(primera.radio).toBe(MEDIDAS_GASOMETRO.diametro / 2)
    expect(primera.alto).toBe(MEDIDAS_GASOMETRO.alto)
  })
})

describe('marca y ficha del gasómetro', () => {
  test('la marca vive solo en 1889, sobre el hito, y abre su ficha', () => {
    expect(MARCAS_GASOMETRO.map((m) => m.id)).toEqual(['gasometro'])
    const m = marcas.find((x) => x.id === 'gasometro')
    expect(m.hito).toBe('gasometro')
    expect(EPOCAS.filter((e) => vivaEn(m, e))).toEqual([3])
    expect(nombreEn(m, 3).nombre).toBe('Gasómetro')
    expect(FICHAS.gasometro).toBe(FICHAS_GASOMETRO.gasometro)
  })

  test('el texto dice las medidas que dibuja el código y cita sus fuentes', () => {
    const { diametro, alto, solar: S, cuerpo: C } = MEDIDAS_GASOMETRO
    const ficha = FICHAS_GASOMETRO.gasometro
    const [[desde, texto]] = ficha.textos
    expect(desde).toBe(3)
    expect(texto).toMatch(`un círculo de unos ${diametro} metros de diámetro en un solar de ${S.ancho} por ${S.fondo} metros`)
    expect(texto).toMatch(`un cuerpo de ${C.ancho} por ${C.fondo} metros`)
    expect(texto).toMatch('«unos 1.200 puntos de luz»')
    expect(texto).toMatch('«apenas instalado entre las esquinas del Hoyo y Castán»')
    expect(ficha.dudas).toMatch(`un cilindro de ${alto} metros`)
    expect(gasometro.fuente).toMatch('ve.scielo.org')
    expect(gasometro.fuente).toMatch('bibliofep.fundacionempresaspolar.org/dhv/entradas/a/alumbrado-publico')
    expect(gasometro.verificar.join(' ')).toMatch(`${diametro} m de diámetro y el solar, ${S.ancho} × ${S.fondo} m`)
    expect(gasometro.verificar.join(' ')).toMatch(`La altura de la campana (${alto} m) es estimada`)
    // lo estimado del cuerpo de la esquina también lo dicen la ficha y la marca (CodeRabbit en #584)
    expect(ficha.dudas).toMatch(`su altura (${C.alto} metros) y su tejado son estimados`)
    expect(MARCAS_GASOMETRO[0].dudas).toMatch(`La altura del cuerpo de la esquina (${C.alto} m) y su tejado también son estimados`)
  })

  test('las cifras de R13 del dossier salen de las áreas que dice', () => {
    const r = GEO.r13
    expect(r).toMatch(/699 m²/)
    expect(r).toMatch(/13\.270 m²/)
    expect(r).toMatch(`el ${(699 / 13270 * 100).toFixed(1).replace('.', ',')} % de ella`)
    expect(r).toMatch(`${((5502 + 699) / 13270 * 100).toFixed(1).replace('.', ',')} %`)
    const recinto = gasometro.suprime.reduce((s, pol) => s + areaM2(pol), 0)
    expect(Math.abs(recinto - 699)).toBeLessThan(2)
  })
})
