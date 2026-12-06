import { describe, test, expect } from 'vitest'
import {
  plazasEstatuas, plazaAclamacion, plazaGuzmanBlanco, plazaMacuro, plazaEspana,
  MARCO_ACLAMACION, CUADRO_ACLAMACION, MARCO_GUZMAN, CUADRO_GUZMAN, MARCO_MACURO, CUADRO_MACURO, MARCO_ESPANA, CUADRO_ESPANA,
} from '../../src/hitos/datos/plazas-estatuas.js'
import { MARCAS_PLAZAS_ESTATUAS } from '../../src/plazas-estatuas-datos.js'
import { FICHAS_PLAZAS_ESTATUAS } from '../../src/plazas-estatuas-fichas.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { validarFichas, contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasDeEpoca } from '../../tools/suelo-manzanas-lib.mjs'
import GEO from '../../docs/plazas-estatuas-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const IDS = ['plaza-aclamacion', 'plaza-guzman-blanco', 'plaza-macuro', 'plaza-espana']
const PARES = [
  ['plaza-aclamacion', plazaAclamacion, MARCO_ACLAMACION, CUADRO_ACLAMACION],
  ['plaza-guzman-blanco', plazaGuzmanBlanco, MARCO_GUZMAN, CUADRO_GUZMAN],
  ['plaza-macuro', plazaMacuro, MARCO_MACURO, CUADRO_MACURO],
  ['plaza-espana', plazaEspana, MARCO_ESPANA, CUADRO_ESPANA],
]
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const marca = (id) => marcas.find((m) => m.id === id)
const hito = (id) => HITOS.find((h) => h.id === id)
const fmt = (n) => String(n).replace('.', ',')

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

/** Área de un polígono en m² (fórmula del cordón). */
const areaM2 = (pol) => Math.abs(pol.reduce((a, [x, y], i) => {
  const [x2, y2] = pol[(i + 1) % pol.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * PLANO.metro ** 2

/** Lleva cada esquina 1 px hacia el centro: las que caen sobre el borde del contorno cuentan como dentro. */
const haciaDentro = ({ x, y }) => ([px, py]) => { const d = Math.hypot(x - px, y - py); return [px + (x - px) / d, py + (y - py) / d] }

describe('las plazas Aclamación, Guzmán Blanco, Macuro y España son hitos de suelo (#392, #393, #394)', () => {
  test('están en HITOS una vez cada una, al final, y pasan la validación', () => {
    expect(plazasEstatuas.map((h) => h.id)).toEqual(IDS)
    for (const h of plazasEstatuas) expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás; detrás solo van las
    // huellas de 1889 de #365 y #366 y el paseo de El Calvario (#436) y la plaza de San Jacinto (#245), que entraron después
    const i = HITOS.findIndex((h) => h.id === IDS[0])
    expect(HITOS.slice(i, HITOS.findIndex((h) => h.id === 'tranvia-la-pastora') + 1).map((h) => h.id)).toEqual([...IDS, 'hipodromo-1889', 'circo-puente-nuevo', 'calvario-paseo', 'plaza-venezolano', 'los-caobos', 'plazas-india', 'patio-la-guaira', 'patio-central', 'patio-palo-grande', 'tranvias-1911', 'tranvias-1889', 'tranvia-la-pastora'])
    expect(validarHitos(plazasEstatuas, PLANO)).toEqual([])
  })

  test('los ven los pasos de retiro (hitosConPlanta) y se caminan', () => {
    for (const id of IDS) {
      const [h] = hitosConPlanta().filter((x) => x.id === id)
      expect(h, id).toBeDefined()
      expect(h.transitable, id).toBe(true)
    }
  })

  test('nacen con el primer plano que las dibuja: Aclamación y Guzmán Blanco en 1889, Macuro y Santa Ana en 1911; Guzmán Blanco muere en 1936', () => {
    expect(plazasEstatuas.map((h) => [h.id, h.nace, h.muere])).toEqual([
      ['plaza-aclamacion', 3, 0], ['plaza-guzman-blanco', 3, 5], ['plaza-macuro', 4, 0], ['plaza-espana', 4, 0],
    ])
  })

  test('son solo suelo: jardín, salvo Santa Ana, que es de tierra en 1911', () => {
    for (const h of plazasEstatuas) {
      expect(h.partes.every((p) => p.tipo === 'terraza'), h.id).toBe(true)
      expect(h.terraza, h.id).toBeUndefined()
    }
    const piso = (h) => (e) => h.partes.filter((p) => p.nace <= e && (!p.muere || e < p.muere) && vivo(h, e)).map((p) => p.piso)
    expect(EPOCAS.map(piso(plazaAclamacion))).toEqual([[], [], ['jardin'], ['jardin'], ['jardin'], ['jardin']])
    expect(EPOCAS.map(piso(plazaGuzmanBlanco))).toEqual([[], [], ['jardin'], ['jardin'], [], []])
    expect(EPOCAS.map(piso(plazaMacuro))).toEqual([[], [], [], ['jardin'], ['jardin'], ['jardin']])
    expect(EPOCAS.map(piso(plazaEspana))).toEqual([[], [], [], ['tierra'], ['jardin'], ['jardin']])
  })

  test('cada cuadro es el del dossier: mismo centro, eje y medidas, y cabe en su contorno', () => {
    for (const [id, h, m, c] of PARES) {
      const g = GEO.plazas[id].cuadro
      expect([m.x, m.y], id).toEqual(g.centro)
      expect([...m.eje], id).toEqual(g.eje)
      expect([c.ancho, c.fondo], id).toEqual([g.anchoM, g.fondoM])
      expect(g.areaM2, id).toBeCloseTo(c.ancho * c.fondo, -1)
      const contorno = GEO.plazas[id].contorno.vertices
      expect(areaM2(contorno), id).toBeCloseTo(GEO.plazas[id].contorno.areaM2, -1)
      for (const p of h.planta[0]) expect(puntoEnPoligono(haciaDentro(m)(p), contorno), `${id} ${JSON.stringify(p)}`).toBe(true)
      // el cuadro es casi todo el contorno: no se queda corto
      expect(c.ancho * c.fondo / areaM2(contorno), id).toBeGreaterThan(0.6)
    }
  })

  test('ningún cuadro pisa la planta ni el recinto de otro hito en pie en la misma época', () => {
    const otros = hitosConPlanta().filter((h) => !IDS.includes(h.id))
    for (const plaza of plazasEstatuas) {
      for (const e of EPOCAS.filter((e) => vivo(plaza, e))) {
        const pisados = otros.filter((h) => vivo(h, e) && [...h.planta, ...(h.suprime ?? [])].some((pol) => secruzan(pol, plaza.planta[0])))
        expect(pisados.map((h) => h.id), `${plaza.id} en ${e}`).toEqual([])
      }
    }
  })

  test('Guzmán Blanco queda entre el Capitolio y la Universidad, y Macuro al sur del Cuartel de Bomberos, sin tocarlos', () => {
    const pols = (id) => [...hito(id).planta, ...(hito(id).suprime ?? [])]
    for (const id of ['capitolio', 'universidad']) {
      for (const pol of pols(id)) expect(secruzan(pol, plazaGuzmanBlanco.planta[0]), id).toBe(false)
    }
    for (const pol of pols('bomberos-plaza-lopez')) expect(secruzan(pol, plazaMacuro.planta[0])).toBe(false)
    // el Capitolio al norte, a 4 m o poco más (su escalinata sur baja a la acera); la Universidad al sur, a 1 m o poco más
    const [ux, uy] = MARCO_GUZMAN.eje
    const b = (p) => ((p[0] - MARCO_GUZMAN.x) * -uy + (p[1] - MARCO_GUZMAN.y) * ux) * PLANO.metro
    const surCapitolio = Math.max(...hito('capitolio').planta[0].map(b))
    const norteUniversidad = Math.min(...hito('universidad').planta.flat().map(b))
    expect(-CUADRO_GUZMAN.fondo / 2 - surCapitolio).toBeGreaterThan(2)
    expect(norteUniversidad - CUADRO_GUZMAN.fondo / 2).toBeGreaterThan(0)
  })

  test('la reserva es el cuadro mismo y no se lleva los árboles', () => {
    for (const h of plazasEstatuas) {
      expect(h.suprime, h.id).toEqual(h.planta)
      expect(h.sinArboles, h.id).toBeUndefined()
      expect(puntoEnPoligono([h.x, h.y], h.planta[0]), h.id).toBe(true)
    }
  })

  test('el rectángulo del monumento de 1936 en Aclamación cae dentro de su cuadro', () => {
    expect(puntoEnPoligono(GEO.plazas['plaza-aclamacion'].contorno.monumento, plazaAclamacion.planta[0])).toBe(true)
  })

  test('cada hito cita sus planos y fuentes con enlace y dice por qué no levanta las estatuas', () => {
    expect(plazaAclamacion.fuente).toMatch(/F ” Aclamación/)
    expect(plazaAclamacion.fuente).toMatch(/N ” Aclamación — E 6\./)
    expect(plazaAclamacion.fuente).toMatch(/de Girardot y Ricaurte/)
    expect(plazaGuzmanBlanco.fuente).toMatch(/J Plaza 5 de Julio — O 4\./)
    expect(plazaGuzmanBlanco.fuente).toMatch(/https:\/\/archive\.org\/details\/laantiguacallede00land/)
    expect(plazaMacuro.fuente).toMatch(/F1 ” Macuro — N 7\./)
    expect(plazaMacuro.fuente).toMatch(/https:\/\/fundaayc\.com\/2026\/05\/25\/971\//)
    expect(plazaEspana.fuente).toMatch(/D1 ” Santa Ana — E 1\./)
    for (const h of plazasEstatuas) expect(h.fuente, h.id).toMatch(/camaradecaracas\.com/)
    expect(plazaAclamacion.verificar.join(' ')).toMatch(/grupo de Girardot y Ricaurte no se dibuja/)
    expect(plazaGuzmanBlanco.verificar.join(' ')).toMatch(/estatua ecuestre de Guzmán Blanco .*no se dibujan/)
    expect(plazaMacuro.verificar.join(' ')).toMatch(/monumento a Colón .*no se dibuja/)
    expect(plazaEspana.verificar.join(' ')).toMatch(/busto de Cervantes no se dibuja/)
  })
})

describe('el texto dice lo que dibuja el código', () => {
  test('las medidas de los cuadros aparecen igual en el hito, la ficha y el dossier', () => {
    const ficha = (id, e) => FICHAS_PLAZAS_ESTATUAS[id].textos.find(([x]) => x === e)[1]
    expect(ficha('plaza-aclamacion', 5)).toMatch(`${fmt(CUADRO_ACLAMACION.ancho)} por ${fmt(CUADRO_ACLAMACION.fondo)} metros`)
    expect(ficha('plaza-guzman-blanco', 3)).toMatch(`${fmt(CUADRO_GUZMAN.ancho)} por ${fmt(CUADRO_GUZMAN.fondo)} metros`)
    expect(ficha('plaza-macuro', 5)).toMatch(`${fmt(CUADRO_MACURO.ancho)} por ${fmt(CUADRO_MACURO.fondo)} metros`)
    expect(ficha('plaza-espana', 5)).toMatch(`${fmt(CUADRO_ESPANA.ancho)} por ${fmt(CUADRO_ESPANA.fondo)} metros`)
    for (const [id, h, , c] of PARES) expect(h.verificar.join(' '), id).toMatch(`${fmt(c.ancho)} × ${fmt(c.fondo)} m`)
  })

  test('la clase R13 del dossier es la de la tabla del plan', () => {
    expect(GEO.plazas['plaza-aclamacion'].r13).toMatch(/ninguna manzana/)
    expect(GEO.plazas['plaza-guzman-blanco'].r13).toMatch(/chico/)
    expect(GEO.plazas['plaza-macuro'].r13).toMatch(/grande/)
    expect(GEO.plazas['plaza-espana'].r13).toMatch(/a caballo/)
  })
})

describe('las marcas y las fichas de las cuatro plazas', () => {
  test('están en MARCAS y FICHAS, y validan', () => {
    for (const m of MARCAS_PLAZAS_ESTATUAS) expect(MARCAS.filter((x) => x.id === m.id)).toEqual([m])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    for (const id of IDS) expect(FICHAS[id]).toBe(FICHAS_PLAZAS_ESTATUAS[id])
    expect(validarFichas(FICHAS, MARCAS, HITOS)).toEqual([])
  })

  test('son espacios atados a su hito', () => {
    for (const id of IDS) expect(MARCAS.find((m) => m.id === id), id).toMatchObject({ clase: 'espacio', hito: id })
  })

  test('viven lo mismo que su hito y llevan el nombre de cada plano', () => {
    const vivas = (id) => EPOCAS.filter((e) => vivaEn(marca(id), e))
    for (const h of plazasEstatuas) expect(vivas(h.id), h.id).toEqual(EPOCAS.filter((e) => vivo(h, e)))
    const nombres = (id) => vivas(id).map((e) => nombreEn(marca(id), e).nombre)
    expect(nombres('plaza-aclamacion')).toEqual(['Plaza Aclamación', 'Plaza Aclamación', 'Plaza Aclamación', 'Plaza Aclamación'])
    expect(nombres('plaza-guzman-blanco')).toEqual(['Plaza Guzmán Blanco', 'Plaza 5 de Julio'])
    expect(nombres('plaza-macuro')).toEqual(['Plaza Macuro', 'Plaza López', 'Plaza López'])
    expect(nombres('plaza-espana')).toEqual(['Plaza Santa Ana', 'Plaza España', 'Plaza España'])
  })

  test('cuentan como plazas para el suelo generado en las épocas en que viven', () => {
    for (const h of plazasEstatuas) {
      expect(EPOCAS.map((e) => plazasDeEpoca(MARCAS, HITOS, e).some((p) => p.id === h.id)), h.id).toEqual(EPOCAS.map((e) => vivo(h, e)))
    }
  })

  test('cada ficha tiene un párrafo por época que vive', () => {
    for (const h of plazasEstatuas) {
      expect(FICHAS_PLAZAS_ESTATUAS[h.id].textos.map(([e]) => e), h.id).toEqual(EPOCAS.filter((e) => vivo(h, e)))
    }
    const texto = (id, e) => contenidoDeFicha({ marca: marca(id), ficha: FICHAS_PLAZAS_ESTATUAS[id], epoca: e }).parrafos[0].texto
    expect(texto('plaza-aclamacion', 4)).toMatch(/pedestal de mármol blanco/)
    expect(texto('plaza-guzman-blanco', 3)).toMatch(/después de la Ley/)
    expect(texto('plaza-macuro', 4)).toMatch(/28 de octubre de 1904/)
    expect(texto('plaza-macuro', 5)).toMatch(/1934/)
    expect(texto('plaza-espana', 5)).toMatch(/busto de Cervantes/)
  })
})
