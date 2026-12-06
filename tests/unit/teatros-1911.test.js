import { describe, test, expect } from 'vitest'
import { olimpia1911, teatros1911, MARCO_OLIMPIA, ESQUINAS_OLIMPIA, RUEDO_OLIMPIA, ALTO_HUELLA_M } from '../../src/hitos/datos/teatros-1911.js'
import { MARCAS_TEATROS_1911 } from '../../src/teatros-1911-datos.js'
import { FICHAS_TEATROS_1911 } from '../../src/teatros-1911-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { cocherasTranvia } from '../../src/hitos/datos/cocheras-tranvia.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import GEO from '../../docs/teatros-1911-georreferencia.json' with { type: 'json' }
import LIMITES_1911 from '../../specs/reglas/limites-1911.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const IDS = ['teatro-calcano', 'circo-teatro-olimpia', 'salon-apolo']
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const areaPx = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2
const dist = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0)
/** Distancia de un punto al segmento a–b. */
function aSegmento(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
  return dist(p, [a[0] + t * dx, a[1] + t * dy])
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

describe('el Circo Teatro Olimpia de 1911 (#571) es la huella del recuadro de Razetti, sin techo', () => {
  test('está en HITOS una vez, al final, y pasa la validación', () => {
    expect(teatros1911).toEqual([olimpia1911])
    expect(HITOS.filter((h) => h.id === olimpia1911.id)).toEqual([olimpia1911])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás; detrás solo van las
    // cocheras de tranvía (#570), que entraron después
    const i = HITOS.indexOf(olimpia1911)
    // (lo que entró después de las cocheras va detrás y no se lista: solo se fija que nada se meta antes)
    expect(HITOS.slice(i + 1, i + 1 + cocherasTranvia.length).map((h) => h.id)).toEqual(cocherasTranvia.map((h) => h.id))
    expect(validarHitos(teatros1911, PLANO)).toEqual([])
  })

  test('vive solo en 1911: el plano de 1889 no lo dibuja y el DCN de 1936 tampoco', () => {
    expect(EPOCAS.filter((e) => vivo(olimpia1911, e))).toEqual([4])
  })

  test('la planta es el recuadro rojo leído, con las esquinas del dossier', () => {
    const g = GEO.lugares['circo-teatro-olimpia']
    expect(olimpia1911.planta).toHaveLength(1)
    const [recinto] = olimpia1911.planta
    const leidas = ['noroeste', 'noreste', 'sureste', 'suroeste'].map((k) => g.esquinasPx[k])
    expect(ESQUINAS_OLIMPIA.map((p) => [...p])).toEqual(leidas)
    for (const [i, p] of leidas.entries()) expect(dist(recinto[i], p)).toBeLessThan(1e-6)
    // el centro del marco es el de las cuatro esquinas, y el eje sigue el lado norte
    expect(MARCO_OLIMPIA.x).toBeCloseTo(leidas.reduce((s, p) => s + p[0], 0) / 4, 1)
    expect(MARCO_OLIMPIA.y).toBeCloseTo(leidas.reduce((s, p) => s + p[1], 0) / 4, 1)
    expect([MARCO_OLIMPIA.x, MARCO_OLIMPIA.y]).toEqual(g.centroPx)
    const [no, ne] = leidas
    const norte = [(ne[0] - no[0]) / dist(no, ne), (ne[1] - no[1]) / dist(no, ne)]
    expect(MARCO_OLIMPIA.eje[0] * norte[0] + MARCO_OLIMPIA.eje[1] * norte[1]).toBeGreaterThan(0.9999)
    // las medidas que dice el dossier salen de las esquinas
    const [so, se] = [leidas[3], leidas[2]]
    const largo = ((dist(no, ne) + dist(so, se)) / 2) * PLANO.metro
    const ancho = ((dist(no, so) + dist(ne, se)) / 2) * PLANO.metro
    expect(largo).toBeCloseTo(g.largoM, 0)
    expect(ancho).toBeCloseTo(g.anchoM, 0)
    expect(areaPx(recinto) * PLANO.metro ** 2).toBeCloseTo(g.areaM2, -1)
  })

  test('solo huella: prismas de 15 cm sobre el terreno, el recinto de losa y el ruedo de tierra, sin hueco ni encimado', () => {
    for (const p of olimpia1911.partes) {
      expect(p.tipo).toBe('prismas')
      expect(p.alto).toBe(ALTO_HUELLA_M)
      expect(p.sobreTerreno).toBe(true)
    }
    expect(ALTO_HUELLA_M).toBe(0.15)
    const [losa, ruedo] = olimpia1911.partes
    expect(ruedo.poligonos).toHaveLength(1)
    const areaM = (pol) => areaPx(pol) // en metros del marco: el área sale en m²
    const total = [...losa.poligonos, ...ruedo.poligonos].reduce((s, pol) => s + areaM(pol), 0)
    const recinto = areaPx(olimpia1911.planta[0]) * PLANO.metro ** 2
    expect(total / recinto).toBeGreaterThan(0.995)
    expect(total / recinto).toBeLessThan(1.005)
    const circulo = Math.PI * (RUEDO_OLIMPIA.diametroM / 2) ** 2
    expect(areaM(ruedo.poligonos[0]) / circulo).toBeGreaterThan(0.98)
    expect(areaM(ruedo.poligonos[0]) / circulo).toBeLessThanOrEqual(1)
  })

  test('el ruedo es el círculo que dibuja el plano, dentro del recinto', () => {
    const g = GEO.lugares['circo-teatro-olimpia'].circulo
    expect([RUEDO_OLIMPIA.x, RUEDO_OLIMPIA.y]).toEqual(g.centroPx)
    expect(RUEDO_OLIMPIA.diametroM).toBe(g.diametroM)
    expect(puntoEnPoligono([RUEDO_OLIMPIA.x, RUEDO_OLIMPIA.y], olimpia1911.planta[0])).toBe(true)
  })

  test('lo ven los pasos de retiro, se camina y reserva su recinto de casas y árboles', () => {
    const [h] = hitosConPlanta().filter((x) => x.id === olimpia1911.id)
    expect(h).toBeDefined()
    expect(olimpia1911.transitable).toBe(true)
    expect(olimpia1911.suprime).toEqual(olimpia1911.planta)
    expect(olimpia1911.sinArboles).toEqual(olimpia1911.planta)
    expect(puntoEnPoligono([olimpia1911.x, olimpia1911.y], olimpia1911.planta[0])).toBe(true)
  })

  test('las cifras de R13 del dossier salen de las áreas que dice: chico, va dentro de su manzana', () => {
    const r = GEO.lugares['circo-teatro-olimpia'].r13
    expect(r).toMatch(/1\.700,6 m²/)
    expect(r).toMatch(/21\.475 m²/)
    expect((1700.6 / 21475 * 100).toFixed(1).replace('.', ',')).toBe('7,9')
    expect(r).toMatch(/7,9 %/)
    expect(r).toMatch(/«chico»/)
    expect(GEO.lugares['circo-teatro-olimpia'].areaM2).toBe(1700.6)
  })

  test('construye geometría', () => {
    expect(construirHitos([olimpia1911], crearCoords(PLANO)).indices.length).toBeGreaterThan(0)
  })

  test('no pisa la planta ni el recinto de otro hito en pie en 1911', () => {
    const otros = hitosConPlanta().filter((h) => h.id !== olimpia1911.id && vivo(h, 4))
    const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])].some((pol) => secruzan(pol, olimpia1911.planta[0])))
    expect(pisados.map((o) => o.id)).toEqual([])
  })
})

describe('las marcas de los tres locales de 1911', () => {
  test('están en MARCAS, viven solo en 1911 y tienen su ficha', () => {
    expect(MARCAS_TEATROS_1911.map((m) => m.id)).toEqual(IDS)
    for (const id of IDS) {
      const m = marcas.find((x) => x.id === id)
      expect(m, id).toBeDefined()
      expect(EPOCAS.filter((e) => vivaEn(m, e)), id).toEqual([4])
      expect(FICHAS[id], id).toBe(FICHAS_TEATROS_1911[id])
    }
    expect(nombreEn(marcas.find((x) => x.id === 'teatro-calcano'), 4).nombre).toBe('Teatro Calcaño')
    expect(nombreEn(marcas.find((x) => x.id === 'circo-teatro-olimpia'), 4).nombre).toBe('Circo Teatro Olimpia')
    expect(nombreEn(marcas.find((x) => x.id === 'salon-apolo'), 4).nombre).toBe('Salón Apolo')
  })

  test('el Olimpia rotula su hito; el Calcaño y el Apolo van en el punto del dossier', () => {
    expect(MARCAS_TEATROS_1911.find((m) => m.id === 'circo-teatro-olimpia').hito).toBe(olimpia1911.id)
    for (const id of ['teatro-calcano', 'salon-apolo']) {
      const m = MARCAS_TEATROS_1911.find((x) => x.id === id)
      expect(m.hito, id).toBeUndefined()
      expect([m.x, m.y], id).toEqual(GEO.lugares[id].marcaPx)
    }
  })

  test('el punto del Calcaño y del Apolo cae dentro del recuadro rojo que dibuja el plano, o a menos de 8 m', () => {
    for (const id of ['teatro-calcano', 'salon-apolo']) {
      const g = GEO.lugares[id]
      const m = MARCAS_TEATROS_1911.find((x) => x.id === id)
      const r = g.recuadroVisiblePx
      const dentro = puntoEnPoligono([m.x, m.y], r)
      const cerca = Math.min(...r.map((p, i) => aSegmento([m.x, m.y], p, r[(i + 1) % r.length]))) * PLANO.metro
      expect(dentro || cerca < 8, id).toBe(true)
    }
  })

  test('la leyenda se cita literal, con su dirección', () => {
    expect(GEO.leyenda['teatro-calcano']).toBe('Teatro Calcaño.—E. 6.—Camejo á Colón.')
    expect(GEO.leyenda['salon-apolo']).toBe('Salón Apolo.—S. 4.—Mercaderes á San Pablo.')
    expect(GEO.leyenda['circo-teatro-olimpia']).toBe('Teatro Circo Olimpia.—S. 4.—Reducto á Glorieta.')
    for (const m of MARCAS_TEATROS_1911) expect(m.fuente, m.id).toMatch(GEO.leyenda[m.id].split('.—')[1])
  })

  test('cada fuente lleva enlace, y el Olimpia dice por qué no tiene techo ni graderío', () => {
    for (const m of MARCAS_TEATROS_1911) expect(m.fuente, m.id).toMatch(/https:\/\//)
    expect(olimpia1911.fuente).toMatch(/barracón sin techo con asientos de madera/)
    expect(olimpia1911.fuente).toMatch(/https:\/\/www\.tribunadelinvestigador\.com\/ediciones\/2014\/1-2\/art-11/)
    expect(olimpia1911.verificar.join(' ')).toMatch(/No se levanta el graderío/)
  })

  test('el Calcaño y el Apolo, sin hito, llevan su límite R9 de 1911', () => {
    for (const id of ['teatro-calcano', 'salon-apolo']) {
      const l = LIMITES_1911.marcas.filter((x) => x.elemento === id)
      expect(l, id).toHaveLength(1)
      expect(l[0].regla).toBe('R9')
      expect(l[0].tipo).toBe('hito pendiente')
      expect(l[0].issue).toBe('https://github.com/grunch/caracas/issues/571')
    }
    expect(LIMITES_1911.marcas.some((x) => x.elemento === 'circo-teatro-olimpia')).toBe(false)
  })
})

describe('las fichas', () => {
  test('cada una habla solo de 1911 y dice lo que no se sabe', () => {
    for (const id of IDS) {
      const f = FICHAS_TEATROS_1911[id]
      expect(f.textos.map(([e]) => e), id).toEqual([4])
      expect(f.dudas.length, id).toBeGreaterThan(80)
    }
  })

  test('el texto del Olimpia dice las medidas que dibuja el código', () => {
    const g = GEO.lugares['circo-teatro-olimpia']
    const texto = FICHAS_TEATROS_1911['circo-teatro-olimpia'].textos[0][1]
    const fmt = (n) => String(n).replace('.', ',')
    expect(texto).toMatch(`${fmt(g.largoM)} por ${fmt(g.anchoM)} metros`)
    expect(texto).toMatch(`${fmt(RUEDO_OLIMPIA.diametroM)} metros`)
  })
})
