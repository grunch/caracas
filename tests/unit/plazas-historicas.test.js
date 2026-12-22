import { describe, test, expect } from 'vitest'
import {
  plazasHistoricas, plazaPanteon, plazaPastora, plazaCandelaria, BORDE_M,
  MARCO_PANTEON, CUADRO_PANTEON, MARCO_PASTORA, CUADRO_PASTORA, MARCO_CANDELARIA, CUADRO_CANDELARIA,
} from '../../src/hitos/datos/plazas-historicas.js'
import { MARCAS_PLAZAS } from '../../src/plazas-datos.js'
import { FICHAS_PLAZAS } from '../../src/plazas-fichas.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { validarFichas, contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasDeEpoca } from '../../tools/suelo-manzanas-lib.mjs'
import GEO from '../../docs/plazas-historicas-georreferencia.json' with { type: 'json' }
import { plazasCentro } from '../../src/hitos/datos/plazas-centro.js'
import { plazasEstatuas } from '../../src/hitos/datos/plazas-estatuas.js'
import { ocio1889 } from '../../src/hitos/datos/ocio-1889.js'
import { calvarioPaseo } from '../../src/hitos/datos/calvario-paseo.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const IDS = ['plaza-panteon', 'plaza-la-pastora', 'plaza-candelaria']
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const plantasEn = (id, e) => hitosConPlanta().filter((h) => h.id === id && vivo(h, e)).flatMap((h) => h.planta)
const marca = (id) => marcas.find((m) => m.id === id)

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

describe('las plazas del Panteón, La Pastora y La Candelaria son hitos de suelo (#386, #387, #388)', () => {
  test('están en HITOS una vez cada una, al final, y pasan la validación', () => {
    expect(plazasHistoricas.map((h) => h.id)).toEqual(IDS)
    for (const h of plazasHistoricas) expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
    // la semilla de cada hito es su lugar en HITOS: al final, para no correr la de los demás; detrás solo van las
    // plazas de #389–#391 y #392–#394 las huellas de 1889 de #365 y #366 y la plaza de San Jacinto (#245), que entraron después
    const i = HITOS.findIndex((h) => h.id === IDS[0])
    expect(HITOS.slice(i, HITOS.findIndex((h) => h.id === 'tranvias-1889') + 1).map((h) => h.id)).toEqual([...IDS, ...[...plazasCentro, ...plazasEstatuas, ...ocio1889, ...calvarioPaseo].map((h) => h.id), 'plaza-venezolano', 'los-caobos', 'plazas-india', 'patio-la-guaira', 'patio-central', 'patio-palo-grande', 'tranvias-1911', 'tranvias-1889'])
    expect(validarHitos(plazasHistoricas, PLANO)).toEqual([])
  })

  test('los ven los pasos de retiro (hitosConPlanta) y se caminan', () => {
    for (const id of IDS) {
      const [h] = hitosConPlanta().filter((x) => x.id === id)
      expect(h, id).toBeDefined()
      expect(h.transitable, id).toBe(true)
    }
  })

  test('nacen cuando un plano las dibuja: el Panteón y La Pastora en 1889, La Candelaria en 1772; ninguna muere', () => {
    expect(plazasHistoricas.map((h) => [h.id, h.nace, h.muere])).toEqual([
      ['plaza-panteon', 3, 0], ['plaza-la-pastora', 3, 0], ['plaza-candelaria', 1, 0],
    ])
  })

  test('son solo suelo: terrazas de jardín, y la Candelaria de tierra, a ras, hasta la obra de 1877', () => {
    for (const h of plazasHistoricas) {
      expect(h.partes.every((p) => p.tipo === 'terraza' || p.tipo === 'suelo'), h.id).toBe(true)
      expect(h.terraza, h.id).toBeUndefined() // no toma una de las terrazas del relieve
    }
    expect(plazaPanteon.partes).toEqual([{ tipo: 'terraza', ...CUADRO_PANTEON, nace: 3, piso: 'jardin' }])
    expect(plazaPastora.partes).toEqual([{ tipo: 'terraza', ...CUADRO_PASTORA, nace: 3, piso: 'jardin' }])
    const piso = (e) => plazaCandelaria.partes.filter((p) => p.nace <= e && (!p.muere || e < p.muere)).map((p) => p.piso ?? p.tipo)
    expect(EPOCAS.map(piso)).toEqual([['suelo'], ['suelo'], ['jardin'], ['jardin'], ['jardin'], ['jardin']])
  })

  test('cada cuadro es el verde de 1936 más la vuelta, como dice el dossier', () => {
    {
      const { verde1936: v, cuadro } = GEO.plazas['plaza-la-pastora']
      expect([MARCO_PASTORA.x, MARCO_PASTORA.y]).toEqual(v.centro)
      expect([...MARCO_PASTORA.eje]).toEqual(v.eje)
      expect(CUADRO_PASTORA.ancho).toBeCloseTo(v.anchoM + 2 * BORDE_M, 1)
      expect(CUADRO_PASTORA.fondo).toBeCloseTo(v.fondoM + 2 * BORDE_M, 1)
      expect([CUADRO_PASTORA.ancho, CUADRO_PASTORA.fondo]).toEqual([cuadro.anchoM, cuadro.fondoM])
    }
    {
      // el Panteón: en el damero del Panteón, sin vuelta por el norte (la escalinata del Panteón está ahí)
      const { verde1936: v, cuadro } = GEO.plazas['plaza-panteon']
      expect([...MARCO_PANTEON.eje]).toEqual(v.eje)
      expect(CUADRO_PANTEON.ancho).toBeCloseTo(v.anchoM + 2 * BORDE_M, 1)
      expect(CUADRO_PANTEON.fondo).toBeCloseTo(v.fondoM + BORDE_M, 1)
      const sur = BORDE_M / 2 / PLANO.metro // el centro baja media vuelta hacia el sur
      expect(MARCO_PANTEON.x).toBeCloseTo(v.centro[0] - sur * v.eje[1], 0)
      expect(MARCO_PANTEON.y).toBeCloseTo(v.centro[1] + sur * v.eje[0], 0)
      expect([CUADRO_PANTEON.ancho, CUADRO_PANTEON.fondo]).toEqual([cuadro.anchoM, cuadro.fondoM])
    }
    // La Candelaria: el verde sin el ensanche del sureste (de −37,69 − 3 a 10,43 + 3 m a lo largo del eje)
    const { verde1936: v, cuadro } = GEO.plazas['plaza-candelaria']
    expect(CUADRO_CANDELARIA.ancho).toBeCloseTo(37.69 + 10.43 + 2 * BORDE_M, 1)
    expect(CUADRO_CANDELARIA.fondo).toBeCloseTo(v.fondoM + 2 * BORDE_M, 1)
    const corrimiento = (-37.69 - BORDE_M + 10.43 + BORDE_M) / 2 / PLANO.metro
    expect(MARCO_CANDELARIA.x).toBeCloseTo(v.centro[0] + corrimiento * v.eje[0], 0)
    expect(MARCO_CANDELARIA.y).toBeCloseTo(v.centro[1] + corrimiento * v.eje[1], 0)
    expect([CUADRO_CANDELARIA.ancho, CUADRO_CANDELARIA.fondo]).toEqual([cuadro.anchoM, cuadro.fondoM])
  })

  // R13 y R2: una plaza no puede montarse sobre el edificio que tiene al lado ni sobre ningún otro hito en pie
  test('ningún cuadro pisa la planta de otro hito en pie en la misma época', () => {
    const otros = hitosConPlanta().filter((h) => !IDS.includes(h.id))
    for (const plaza of plazasHistoricas) {
      for (const e of EPOCAS.filter((e) => vivo(plaza, e))) {
        const pisados = otros.filter((h) => vivo(h, e) && h.planta.some((pol) => plantasEn(plaza.id, e).some((q) => secruzan(pol, q))))
        expect(pisados.map((h) => h.id), `${plaza.id} en ${e}`).toEqual([])
      }
    }
  })

  test('el cuadro de La Candelaria queda delante de la fachada de la iglesia, sin tocarla', () => {
    const iglesia = HITOS.find((h) => h.id === 'candelaria')
    for (const e of EPOCAS) {
      for (const pol of [...iglesia.planta, ...iglesia.suprime]) {
        for (const q of plantasEn('plaza-candelaria', e)) expect(secruzan(pol, q), `en ${e}`).toBe(false)
      }
    }
    // el pie de la fachada (el marco de la iglesia) está a menos de 20 m del borde este del cuadro
    const [ux, uy] = MARCO_CANDELARIA.eje
    const a = ((iglesia.x - MARCO_CANDELARIA.x) * ux + (iglesia.y - MARCO_CANDELARIA.y) * uy) * PLANO.metro
    expect(a - CUADRO_CANDELARIA.ancho / 2).toBeGreaterThan(0)
    expect(a - CUADRO_CANDELARIA.ancho / 2).toBeLessThan(20)
  })

  test('la reserva es el cuadro mismo y no se lleva los árboles', () => {
    for (const h of plazasHistoricas) {
      expect(h.sinArboles, h.id).toBeUndefined()
      for (const etapa of hitosConPlanta().filter((x) => x.id === h.id)) expect(etapa.suprime, h.id).toEqual(etapa.planta)
      for (const e of EPOCAS.filter((e) => vivo(h, e))) {
        expect(plantasEn(h.id, e).some((p) => puntoEnPoligono([h.x, h.y], p)), `${h.id} en ${e}`).toBe(true)
      }
    }
  })

  test('cada hito cita sus planos con enlace y deja escrito por qué no levanta las estatuas', () => {
    expect(plazaPanteon.fuente).toMatch(/K ” Panteón y Parque Miranda/)
    expect(plazaPanteon.fuente).toMatch(/23 de julio de 1883/)
    expect(plazaPanteon.fuente).toMatch(/https:\/\/iamvenezuela\.org\/2017\/09\/monumento-al-generalisimo-francisco-de-miranda\//)
    expect(plazaPastora.fuente).toMatch(/T ” Ribas — N 10/)
    expect(plazaPastora.fuente).toMatch(/https:\/\/es\.wikipedia\.org\/wiki\/Plaza_La_Pastora/)
    expect(plazaCandelaria.fuente).toMatch(/grandes pilastras de ladrillo por los cuatro costados/)
    expect(plazaCandelaria.fuente).toMatch(/28 de octubre de 1881/)
    expect(plazaCandelaria.fuente).toMatch(/https:\/\/archive\.org\/details\/laiglesiayplazad00land/)
    expect(plazaPanteon.verificar.join(' ')).toMatch(/estatua de Miranda no se dibuja/)
    expect(plazaPastora.verificar.join(' ')).toMatch(/busto de José Félix Ribas no se dibuja/)
    expect(plazaCandelaria.verificar.join(' ')).toMatch(/José Gregorio Monagas \(1881\) no se dibuja/)
    expect(plazaCandelaria.verificar.join(' ')).toMatch(/sin pilastras/)
  })
})

describe('las marcas y las fichas de las tres plazas', () => {
  test('están en MARCAS y FICHAS, y validan', () => {
    for (const m of MARCAS_PLAZAS) expect(MARCAS.filter((x) => x.id === m.id)).toEqual([m])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    for (const id of IDS) expect(FICHAS[id]).toBe(FICHAS_PLAZAS[id])
    expect(validarFichas(FICHAS, MARCAS, HITOS)).toEqual([])
  })

  test('son espacios (no edificios, R9) y van atadas a su hito', () => {
    for (const id of IDS) expect(MARCAS.find((m) => m.id === id), id).toMatchObject({ clase: 'espacio', hito: id })
  })

  test('viven lo mismo que su hito y llevan el nombre de cada plano', () => {
    const vivas = (id) => EPOCAS.filter((e) => vivaEn(marca(id), e))
    expect(vivas('plaza-panteon')).toEqual([3, 4, 5, 6])
    expect(vivas('plaza-la-pastora')).toEqual([3, 4, 5, 6])
    expect(vivas('plaza-candelaria')).toEqual(EPOCAS)
    expect(nombreEn(marca('plaza-panteon'), 3).nombre).toBe('Plaza del Panteón')
    expect(nombreEn(marca('plaza-panteon'), 4).nombre).toBe('Plaza Panteón y Parque Miranda')
    expect(nombreEn(marca('plaza-panteon'), 5).nombre).toBe('Plaza del Panteón')
    expect(nombreEn(marca('plaza-la-pastora'), 4).nombre).toBe('Plaza de La Pastora')
    expect(nombreEn(marca('plaza-la-pastora'), 6).nombre).toBe('Plaza La Pastora')
    expect(nombreEn(marca('plaza-candelaria'), 1).nombre).toBe('Plaza de La Candelaria')
    expect(nombreEn(marca('plaza-candelaria'), 3).nombre).toBe('Plaza de Candelaria')
  })

  test('cuentan como plazas para el suelo generado en las épocas en que viven', () => {
    const esPlaza = (id) => EPOCAS.map((e) => plazasDeEpoca(MARCAS, HITOS, e).some((p) => p.id === id))
    expect(esPlaza('plaza-panteon')).toEqual([false, false, true, true, true, true])
    expect(esPlaza('plaza-la-pastora')).toEqual([false, false, true, true, true, true])
    expect(esPlaza('plaza-candelaria')).toEqual([true, true, true, true, true, true])
  })

  test('cada ficha tiene un párrafo por época que vive, con lo que dibuja cada plano', () => {
    const desde = (id) => FICHAS_PLAZAS[id].textos.map(([e]) => e)
    expect(desde('plaza-panteon')).toEqual([3, 4, 5, 6])
    expect(desde('plaza-la-pastora')).toEqual([3, 4, 5, 6])
    expect(desde('plaza-candelaria')).toEqual(EPOCAS)
    const texto = (id, e) => contenidoDeFicha({ marca: marca(id), ficha: FICHAS_PLAZAS[id], epoca: e }).parrafos[0].texto
    expect(texto('plaza-panteon', 4)).toMatch(/«K Panteón y Parque Miranda»/)
    expect(texto('plaza-la-pastora', 4)).toMatch(/3 de junio de 1911/)
    expect(texto('plaza-candelaria', 1)).toMatch(/pilastras de ladrillo/)
    expect(texto('plaza-candelaria', 3)).toMatch(/6 de septiembre de 1877/)
    expect(texto('plaza-candelaria', 4)).toMatch(/En 1906 se pavimentó/)
  })

  test('las dudas dicen lo que no se dibuja y lo que las fuentes no fechan', () => {
    expect(FICHAS_PLAZAS['plaza-panteon'].dudas).toMatch(/cuándo se llevó a la Plaza Miranda/)
    expect(FICHAS_PLAZAS['plaza-la-pastora'].dudas).toMatch(/1928/)
    expect(FICHAS_PLAZAS['plaza-candelaria'].dudas).toMatch(/poco después de 1895/)
    expect(FICHAS_PLAZAS['plaza-candelaria'].dudas).toMatch(/no es el del Parque Carabobo/)
  })
})
