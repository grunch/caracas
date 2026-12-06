import { describe, test, expect } from 'vitest'
import { escuelaPolitecnica, MARCO_POLITECNICA, VERTICES_POLITECNICA, PIEZAS_POLITECNICA, ALTO_POLITECNICA_M } from '../../src/hitos/datos/escuela-politecnica.js'
import { MARCAS_POLITECNICA } from '../../src/escuela-politecnica-datos.js'
import { FICHAS_POLITECNICA } from '../../src/escuela-politecnica-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/escuela-politecnica-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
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

/** Distancia (en píxeles) de un punto al polígono, 0 si está dentro. */
function fuera(p, pol) {
  if (puntoEnPoligono(p, pol)) return 0
  let d = Infinity
  for (let i = 0; i < pol.length; i++) {
    const [a, b] = [pol[i], pol[(i + 1) % pol.length]]
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    d = Math.min(d, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy))
  }
  return d
}

describe('la Escuela Politécnica en El Mamey (#597)', () => {
  test('está en HITOS una vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'escuela-politecnica')).toEqual([escuelaPolitecnica])
    expect(validarHitos([escuelaPolitecnica], PLANO)).toEqual([])
  })

  test('vive solo en 1889: no se proyecta a 1843 (La Viñeta) ni a 1911 (Cuartel de Artillería)', () => {
    expect(EPOCAS.filter((e) => vivo(escuelaPolitecnica, e))).toEqual([3])
  })

  test('construye geometría', () => {
    expect(construirHitos([escuelaPolitecnica], crearCoords(PLANO)).indices.length).toBeGreaterThan(0)
  })

  test('el marco es la esquina noroeste de la manzana del modelo y los vértices, los del dossier', () => {
    const { manzanaDelModelo: M, enElMarco: E } = GEO
    expect([MARCO_POLITECNICA.x, MARCO_POLITECNICA.y]).toEqual(M.poligonoPx[1])
    expect([...MARCO_POLITECNICA.eje]).toEqual(M.eje)
    expect(Math.hypot(...MARCO_POLITECNICA.eje)).toBeCloseTo(1, 3)
    // los vértices de Mestre en el marco, salvo el suroeste, que se apoya en el lado oeste de la manzana
    const v = Object.values(VERTICES_POLITECNICA)
    expect(v).toHaveLength(E.verticesM.length)
    v.slice(0, 5).forEach(([a, b], i) => {
      expect(Math.abs(a - E.verticesM[i][0])).toBeLessThan(0.5)
      expect(Math.abs(b - E.verticesM[i][1])).toBeLessThan(0.5)
    })
    expect(VERTICES_POLITECNICA.suroeste).toEqual([-0.4, 50])
  })

  test('las medidas del dossier salen de los píxeles leídos en Mestre', () => {
    const px = GEO.bloque1889.verticesPx
    expect(Math.abs(areaM2(px) - GEO.bloque1889.areaM2)).toBeLessThan(1)
    const [o, ne] = px
    const largo = Math.hypot(ne[0] - o[0], ne[1] - o[1])
    const u = [(ne[0] - o[0]) / largo, (ne[1] - o[1]) / largo]
    expect(u[0]).toBeCloseTo(GEO.enElMarco.ejeMestre[0], 3)
    expect(u[1]).toBeCloseTo(GEO.enElMarco.ejeMestre[1], 3)
    px.forEach(([x, y], i) => {
      const [dx, dy] = [(x - o[0]) * PLANO.metro, (y - o[1]) * PLANO.metro]
      expect(Math.abs(dx * u[0] + dy * u[1] - GEO.enElMarco.verticesM[i][0])).toBeLessThan(0.1)
      expect(Math.abs(-dx * u[1] + dy * u[0] - GEO.enElMarco.verticesM[i][1])).toBeLessThan(0.1)
    })
    // el desfase local del calce: de la esquina de Mestre a la del modelo
    const d = Math.hypot(o[0] - MARCO_POLITECNICA.x, o[1] - MARCO_POLITECNICA.y) * PLANO.metro
    expect(d).toBeCloseTo(GEO.calce.desfaseLocalM, 1)
  })

  test('la planta son dos piezas convexas que cubren el bloque, dentro de su manzana y sin pisar la calle', () => {
    const manzana = GEO.manzanaDelModelo.poligonoPx
    expect(escuelaPolitecnica.planta).toHaveLength(2)
    expect(secruzan(...escuelaPolitecnica.planta)).toBe(false)
    const area = escuelaPolitecnica.planta.reduce((s, p) => s + areaM2(p), 0)
    expect(Math.abs(area - GEO.bloque1889.areaM2) / GEO.bloque1889.areaM2).toBeLessThan(0.02)
    for (const p of escuelaPolitecnica.planta.flat()) expect(fuera(p, manzana), JSON.stringify(p)).toBeLessThan(0.05)
    expect(escuelaPolitecnica.suprime).toEqual(escuelaPolitecnica.planta)
    expect(escuelaPolitecnica.sinArboles).toEqual(escuelaPolitecnica.planta)
    expect(PIEZAS_POLITECNICA).toHaveLength(2)
  })

  test('R13: el bloque es chico en su manzana (menos de la mitad) y la manzana se conserva', () => {
    const area = escuelaPolitecnica.planta.reduce((s, p) => s + areaM2(p), 0)
    expect(area / areaM2(GEO.manzanaDelModelo.poligonoPx)).toBeLessThan(0.5)
  })

  test('no pisa la planta ni el recinto de otro hito en pie en 1889', () => {
    const otros = hitosConPlanta().filter((h) => h.id !== 'escuela-politecnica' && vivo(h, 3))
    const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])]
      .some((pol) => escuelaPolitecnica.planta.some((q) => secruzan(pol, q))))
    expect(pisados.map((o) => o.id)).toEqual([])
  })

  test('el buscador la encuentra en 1889 y no en otras épocas', () => {
    const [lugar] = lugaresDe(HITOS).filter((l) => l.id === 'escuela-politecnica')
    expect(lugar.nombre).toBe('Escuela Politécnica')
    expect([lugar.nace, lugar.muere]).toEqual([3, 4])
  })

  test('el alto es estimado y lo dice verificar', () => {
    expect(escuelaPolitecnica.partes).toEqual([{ tipo: 'prismas', poligonos: PIEZAS_POLITECNICA, alto: ALTO_POLITECNICA_M }])
    expect(escuelaPolitecnica.verificar.join(' ')).toMatch(`${String(ALTO_POLITECNICA_M).replace('.', ',')} m`)
    expect(escuelaPolitecnica.verificar.join(' ')).toMatch('estimad')
  })
})

describe('marca y ficha de la Escuela Politécnica', () => {
  test('la marca vive solo en 1889, sobre el hito, y abre su ficha', () => {
    expect(MARCAS_POLITECNICA.map((m) => m.id)).toEqual(['escuela-politecnica'])
    const m = marcas.find((x) => x.id === 'escuela-politecnica')
    expect(m.hito).toBe('escuela-politecnica')
    expect(EPOCAS.filter((e) => vivaEn(m, e))).toEqual([3])
    expect(nombreEn(m, 3).nombre).toBe('Escuela Politécnica')
    expect(FICHAS['escuela-politecnica']).toBe(FICHAS_POLITECNICA['escuela-politecnica'])
  })

  test('la ficha y la fuente citan el decreto, a Landaeta y a la Fundación Arquitectura y Ciudad, y separan el cuartel de 1911', () => {
    const ficha = FICHAS_POLITECNICA['escuela-politecnica']
    const texto = ficha.textos.map(([, t]) => t).join(' ')
    expect(ficha.textos.map(([e]) => e)).toEqual([3])
    expect(texto).toMatch('14 de marzo de 1884')
    expect(texto).toMatch('La Viñeta')
    expect(ficha.dudas).toMatch('Cuartel de Artillería')
    expect(ficha.dudas).toMatch(`${ALTO_POLITECNICA_M} metros`)
    const fuente = escuelaPolitecnica.fuente
    expect(fuente).toMatch('cidep.online/files/recopilacion/tomo-11-1884.pdf#page=62')
    expect(fuente).toMatch('La_antigua_Calle_del_Comercio_de_Caracas')
    expect(fuente).toMatch('fundaayc.com/2024/08/25/sabia-usted-121')
    expect(MARCAS_POLITECNICA[0].fuente).toMatch('44 «Escuela Politécnica»')
  })
})
