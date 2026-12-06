import { describe, test, expect } from 'vitest'
import { oficinaLuzElectrica, ESQUINAS_49_PX, CENTRO_49_PX } from '../../src/hitos/datos/luz-electrica.js'
import { gasometro } from '../../src/hitos/datos/gasometro.js'
import { MARCAS_LUZ_ELECTRICA } from '../../src/luz-electrica-datos.js'
import { FICHAS_LUZ_ELECTRICA } from '../../src/luz-electrica-fichas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { indexarEsquinas, buscarNombre } from '../../src/buscador.js'
import GEO from '../../docs/luz-electrica-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const ID = 'oficina-luz-electrica'
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2
const d = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) * PLANO.metro
const coma = (n, dec = 1) => n.toFixed(dec).replace('.', ',')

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

describe('la Oficina de la Luz Eléctrica de Hoyo a Castán (#602)', () => {
  test('está en HITOS una vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === ID)).toEqual([oficinaLuzElectrica])
    expect(validarHitos([oficinaLuzElectrica], PLANO)).toEqual([])
    expect(construirHitos([oficinaLuzElectrica], crearCoords(PLANO)).indices.length).toBeGreaterThan(0)
  })

  test('vive solo en 1911, y el gasómetro sigue solo en 1889', () => {
    expect(EPOCAS.filter((e) => vivo(oficinaLuzElectrica, e))).toEqual([4])
    expect(EPOCAS.filter((e) => vivo(gasometro, e))).toEqual([3])
  })

  test('la planta es el bloque n.º 49 del dossier, con sus medidas', () => {
    const { noroeste: no, noreste: ne, sureste: se, suroeste: so } = GEO.bloque49.esquinasPx
    expect(ESQUINAS_49_PX.map((p) => [...p])).toEqual([no, ne, se, so])
    expect(oficinaLuzElectrica.suprime).toEqual([[no, ne, se, so]])
    expect(oficinaLuzElectrica.sinArboles).toEqual([[no, ne, se, so]])
    // solar completo: se va toda casa genérica que comparta área con el bloque (puerta del #466)
    expect(oficinaLuzElectrica.solarCompleto).toBe(true)
    expect(CENTRO_49_PX[0]).toBeCloseTo(GEO.bloque49.centroPx[0], 1)
    expect(CENTRO_49_PX[0]).toBeCloseTo((no[0] + ne[0] + se[0] + so[0]) / 4, 1)
    expect(CENTRO_49_PX[1]).toBeCloseTo((no[1] + ne[1] + se[1] + so[1]) / 4, 1)
    expect(Math.abs((d(no, ne) + d(so, se)) / 2 - GEO.bloque49.anchoM)).toBeLessThan(0.5)
    expect(Math.abs((d(no, so) + d(ne, se)) / 2 - GEO.bloque49.fondoM)).toBeLessThan(0.5)
    expect(Math.abs(areaM2(ESQUINAS_49_PX) - GEO.bloque49.areaM2)).toBeLessThan(1)
    const planta = oficinaLuzElectrica.planta.reduce((s, p) => s + areaM2(p), 0)
    expect(Math.abs(planta - GEO.bloque49.areaM2)).toBeLessThan(1)
  })

  test('el bloque rojo relleno, sin el trazo, cabe dentro del contorno y es algo menor', () => {
    const relleno = GEO.bloque49.rellenoPx
    expect(relleno.areaM2).toBe(relleno.pixeles * PLANO.metro ** 2)
    expect(relleno.areaM2 / GEO.bloque49.areaM2).toBeGreaterThan(0.8)
    expect(relleno.areaM2).toBeLessThan(GEO.bloque49.areaM2)
  })

  test('no reutiliza el círculo del gasómetro: otra planta, otra época', () => {
    const [campana] = gasometro.planta
    expect(oficinaLuzElectrica.planta.some((p) => p.length === campana.length)).toBe(false)
    expect(oficinaLuzElectrica.partes.map((p) => p.tipo)).toEqual(['prismas'])
  })

  test('es un volumen genérico: la altura se dice estimada', () => {
    const [prismas] = oficinaLuzElectrica.partes
    expect(prismas.alto).toBe(15)
    expect(oficinaLuzElectrica.verificar[0]).toMatch(/^Volumen genérico: .*la altura no tiene fuente/)
    expect(oficinaLuzElectrica.verificar.join(' ')).toMatch('no está verificado')
  })

  test('no pisa la planta ni el recinto de otro hito en pie en 1911', () => {
    const propios = [...oficinaLuzElectrica.planta, ...oficinaLuzElectrica.suprime]
    const otros = hitosConPlanta().filter((h) => h.id !== ID && vivo(h, 4))
    const pisados = otros.filter((o) => [...o.planta, ...(o.suprime ?? [])].some((pol) => propios.some((q) => secruzan(pol, q))))
    expect(pisados.map((o) => o.id)).toEqual([])
  })

  test('las cifras de R13 del dossier salen de las áreas que dice', () => {
    const r = GEO.r13
    const [manzana, rotunda] = [13270, 3542]
    const recinto = oficinaLuzElectrica.suprime.reduce((s, p) => s + areaM2(p), 0)
    expect(Math.abs(recinto - 2320)).toBeLessThan(1)
    expect(r).toMatch('2.320 m²')
    expect(r).toMatch(`el ${coma((2320 / manzana) * 100)} % de ella`)
    expect(r).toMatch(`${coma(((2320 + rotunda) / manzana) * 100)} % de esa manzana`)
    expect(r).toMatch(`${(2320 + rotunda).toLocaleString('de-DE')} m²`)
    expect((2320 + rotunda) / manzana).toBeLessThan(0.5)
  })
})

describe('marca y ficha de la Oficina de la Luz Eléctrica', () => {
  test('la marca vive solo en 1911, sobre el hito, y abre su ficha', () => {
    expect(MARCAS_LUZ_ELECTRICA.map((m) => m.id)).toEqual([ID])
    const m = marcas.find((x) => x.id === ID)
    expect(m.hito).toBe(ID)
    expect(EPOCAS.filter((e) => vivaEn(m, e))).toEqual([4])
    expect(nombreEn(m, 4).nombre).toBe('Oficina de la Luz Eléctrica')
    expect(FICHAS[ID]).toBe(FICHAS_LUZ_ELECTRICA[ID])
  })

  test('el buscador lo encuentra por su nombre, con su vida de 1911', () => {
    const indice = indexarEsquinas([], { metro: PLANO.metro, plaza: PLANO.plaza, lugares: lugaresDe(HITOS) })
    const r = buscarNombre(indice, 'Oficina de la Luz Eléctrica')
    expect(r?.entradas.map((e) => e.id)).toContain(ID)
    const [lugar] = r.entradas.filter((e) => e.id === ID)
    expect([lugar.nace, lugar.muere]).toEqual([4, 5])
  })

  test('la ficha separa lo documentado de lo estimado y cita sus fuentes', () => {
    const ficha = FICHAS_LUZ_ELECTRICA[ID]
    const [[desde, texto]] = ficha.textos
    expect(desde).toBe(4)
    expect(texto).toMatch('«Oficina de la Luz Eléctrica» (n.º 49)')
    expect(texto).toMatch(`unos ${Math.round(GEO.bloque49.anchoM)} por ${GEO.bloque49.fondoM} metros`)
    expect(texto).toMatch('«la de la Empresa del Gas y de la Luz Eléctrica»')
    expect(ficha.dudas).toMatch('los 15 metros')
    expect(ficha.dudas).toMatch('no está verificado')
    // no afirma que el gas desapareciera de golpe
    expect(ficha.dudas).toMatch('El gas no desapareció de golpe')
    for (const url of ['maps.princeton.edu/catalog/princeton-05741v14j', 'camaradecaracas.com', 'bibliofep.fundacionempresaspolar.org/media/1280380']) {
      expect(oficinaLuzElectrica.fuente).toMatch(url)
    }
    expect(MARCAS_LUZ_ELECTRICA[0].fuente).toMatch('maps.princeton.edu')
  })
})
