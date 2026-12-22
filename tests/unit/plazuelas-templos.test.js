import { describe, test, expect } from 'vitest'
import {
  plazuelasTemplos, plazaAltagracia, plazaSantaRosalia, marcoEn, JUNTA_M,
  IGLESIA_ALTAGRACIA, LADOS_ALTAGRACIA, CUADRO_ALTAGRACIA, IGLESIA_ROSALIA, LADOS_ROSALIA, CUADRO_ROSALIA,
} from '../../src/hitos/datos/plazuelas-templos.js'
import { MARCAS_PLAZUELAS_TEMPLOS } from '../../src/plazuelas-templos-datos.js'
import { FICHAS_PLAZUELAS_TEMPLOS } from '../../src/plazuelas-templos-fichas.js'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { teatros1911 } from '../../src/hitos/datos/teatros-1911.js'
import { cocherasTranvia } from '../../src/hitos/datos/cocheras-tranvia.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { epocasEnPie } from '../../src/vida.js'
import { puntoEnPoligono, suprimirTechos, zonasDeSupresion } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { validarFichas, contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasDeEpoca } from '../../tools/suelo-manzanas-lib.mjs'
import GEO from '../../docs/plazuelas-templos-georreferencia.json' with { type: 'json' }

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const IDS = ['plaza-altagracia', 'plaza-santa-rosalia']
const vivo = (h, e) => h.nace <= e && (!h.muere || e < h.muere)
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })
const marca = (id) => marcas.find((m) => m.id === id)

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

/** Las coordenadas (a, b) de un punto en el marco de una iglesia, en metros. */
function enMarco({ x, y, eje }, [px, py]) {
  const n = Math.hypot(eje[0], eje[1])
  const [ux, uy] = [eje[0] / n, eje[1] / n]
  const [dx, dy] = [(px - x) * PLANO.metro, (py - y) * PLANO.metro]
  return [dx * ux + dy * uy, -dx * uy + dy * ux]
}

describe('las plazuelas de Altagracia y Santa Rosalía son hitos de suelo (#569)', () => {
  test('están en HITOS una vez cada una, al final, y pasan la validación', () => {
    expect(plazuelasTemplos.map((h) => h.id)).toEqual(IDS)
    for (const h of plazuelasTemplos) expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
    // la semilla de cada hito es su lugar en HITOS: van al final, para no correr la de los demás; detrás solo va la
    // huella del Circo Teatro Olimpia (#571), las cocheras de tranvía (#570) y lo que entró después
    const i = HITOS.findIndex((h) => h.id === IDS[0])
    const detras = [...IDS, ...teatros1911.map((h) => h.id), ...cocherasTranvia.map((h) => h.id)]
    expect(HITOS.slice(i, i + detras.length).map((h) => h.id)).toEqual(detras)
    expect(validarHitos(plazuelasTemplos, PLANO)).toEqual([])
  })

  test('los ven los pasos de retiro (hitosConPlanta) y se caminan', () => {
    for (const id of IDS) {
      const [h] = hitosConPlanta().filter((x) => x.id === id)
      expect(h, id).toBeDefined()
      expect(h.transitable, id).toBe(true)
    }
  })

  test('nacen en 1911, el primer plano que las cuenta entre sus plazas, y no mueren', () => {
    expect(plazuelasTemplos.map((h) => [h.id, h.nace, h.muere])).toEqual([
      ['plaza-altagracia', 4, 0], ['plaza-santa-rosalia', 4, 0],
    ])
  })

  test('son solo suelo: de tierra hasta que un plano las pinta de verde', () => {
    for (const h of plazuelasTemplos) {
      expect(h.partes.every((p) => p.tipo === 'terraza'), h.id).toBe(true)
      expect(h.terraza, h.id).toBeUndefined()
    }
    const piso = (h, e) => h.partes.filter((p) => vivo(p, e)).map((p) => p.piso)
    expect([4, 5, 6].map((e) => piso(plazaAltagracia, e))).toEqual([['tierra'], ['jardin'], ['jardin']])
    expect([4, 5, 6].map((e) => piso(plazaSantaRosalia, e))).toEqual([['tierra'], ['tierra'], ['jardin']])
  })

  test('las iglesias de los marcos son los hitos de cada templo', () => {
    for (const [id, m] of [['altagracia', IGLESIA_ALTAGRACIA], ['santa-rosalia', IGLESIA_ROSALIA]]) {
      const h = HITOS.find((x) => x.id === id)
      expect([h.x, h.y, ...h.eje], id).toEqual([m.x, m.y, ...m.eje])
    }
  })

  test('cada cuadro tiene los lados del dossier en el marco de su iglesia', () => {
    for (const [h, iglesia, lados, clave] of [
      [plazaAltagracia, IGLESIA_ALTAGRACIA, LADOS_ALTAGRACIA, 'plaza-altagracia'],
      [plazaSantaRosalia, IGLESIA_ROSALIA, LADOS_ROSALIA, 'plaza-santa-rosalia'],
    ]) {
      const esquinas = h.planta[0].map((p) => enMarco(iglesia, p))
      const as = esquinas.map(([a]) => a)
      const bs = esquinas.map(([, b]) => b)
      expect(Math.min(...as)).toBeCloseTo(lados.oeste, 6)
      expect(Math.max(...as)).toBeCloseTo(lados.este, 6)
      expect(Math.min(...bs)).toBeCloseTo(lados.norte, 6)
      expect(Math.max(...bs)).toBeCloseTo(lados.sur, 6)
      expect(GEO.plazas[clave].lados).toEqual({ ...lados })
      expect(GEO.plazas[clave].cuadro).toMatchObject({ anchoM: h.partes[0].ancho, fondoM: h.partes[0].fondo })
    }
    expect(CUADRO_ALTAGRACIA).toEqual({ ancho: 56, fondo: 23 })
    expect(CUADRO_ROSALIA).toEqual({ ancho: 18, fondo: 41 })
  })

  test('Altagracia cubre el verde de 1936 que mide el dossier y llega a la junta del templo', () => {
    const { verde1936: v } = GEO.plazas['plaza-altagracia']
    expect(LADOS_ALTAGRACIA.oeste).toBeLessThanOrEqual(Math.ceil(v.a[0]))
    expect(LADOS_ALTAGRACIA.este).toBeGreaterThanOrEqual(Math.floor(v.a[1]))
    expect(LADOS_ALTAGRACIA.norte).toBeLessThanOrEqual(Math.ceil(v.b[0]))
    expect(LADOS_ALTAGRACIA.sur).toBeGreaterThan(v.b[1])
    const iglesia = hitosConPlanta().find((h) => h.id === 'altagracia' && !h.muere) // la de 1843 en adelante (#968)
    const bIglesia = Math.min(...iglesia.planta[0].map((p) => enMarco(IGLESIA_ALTAGRACIA, p)[1]))
    expect(bIglesia - LADOS_ALTAGRACIA.sur).toBeCloseTo(JUNTA_M, 6)
  })

  test('Santa Rosalía es el atrio: termina a la junta de la fachada', () => {
    const iglesia = HITOS.find((h) => h.id === 'santa-rosalia')
    const aIglesia = Math.min(...iglesia.planta[0].map((p) => enMarco(IGLESIA_ROSALIA, p)[0]))
    expect(aIglesia - LADOS_ROSALIA.este).toBeCloseTo(JUNTA_M, 6)
  })

  test('marcoEn lleva (a, b) del marco a píxeles', () => {
    const m = marcoEn({ x: 100, y: 200, eje: [1, 0] }, 10, -5)
    expect([m.x, m.y]).toEqual([120, 190])
  })

  // R13 y R2: una plaza no puede montarse sobre el edificio que tiene al lado ni sobre ningún otro hito en pie
  test('ningún cuadro pisa la planta de otro hito en pie en la misma época', () => {
    const otros = hitosConPlanta().filter((h) => !IDS.includes(h.id))
    for (const plaza of plazuelasTemplos) {
      for (const e of EPOCAS.filter((e) => vivo(plaza, e))) {
        const pisados = otros.filter((h) => vivo(h, e) && h.planta.some((pol) => secruzan(pol, plaza.planta[0])))
        expect(pisados.map((h) => h.id), `${plaza.id} en ${e}`).toEqual([])
      }
    }
  })

  test('la reserva es el cuadro mismo y no se lleva los árboles', () => {
    for (const h of plazuelasTemplos) {
      expect(h.suprime, h.id).toEqual(h.planta)
      expect(h.sinArboles, h.id).toBeUndefined()
      expect(puntoEnPoligono([h.x, h.y], h.planta[0]), h.id).toBe(true)
    }
  })

  test('cada hito cita sus planos y su leyenda', () => {
    expect(plazaAltagracia.fuente).toMatch(/V ” Altagracia — N 4/)
    expect(plazaAltagracia.fuente).toMatch(/1921 a José Martí/)
    expect(plazaAltagracia.fuente).toMatch(/https?:\/\/mariafsigillo\.blogspot\.com\/2011\/11\/esquina-de-altagracia\.html/)
    expect(plazaSantaRosalia.fuente).toMatch(/W ” Santa Rosalía — S 1/)
    expect(plazaAltagracia.verificar.join(' ')).toMatch(/monumento a José Martí \(1921\) no se dibuja/)
  })
})

describe('las marcas y las fichas de las dos plazuelas', () => {
  test('están en MARCAS y FICHAS, y validan', () => {
    for (const m of MARCAS_PLAZUELAS_TEMPLOS) expect(MARCAS.filter((x) => x.id === m.id)).toEqual([m])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    for (const id of IDS) expect(FICHAS[id]).toBe(FICHAS_PLAZUELAS_TEMPLOS[id])
    expect(validarFichas(FICHAS, MARCAS, HITOS)).toEqual([])
  })

  test('son espacios (no edificios, R9), van atadas a su hito y viven lo mismo que él', () => {
    for (const id of IDS) {
      expect(MARCAS.find((m) => m.id === id), id).toMatchObject({ clase: 'espacio', hito: id })
      expect(EPOCAS.filter((e) => vivaEn(marca(id), e)), id).toEqual([4, 5, 6])
    }
    expect(nombreEn(marca('plaza-altagracia'), 4).nombre).toBe('Plaza de Altagracia')
    expect(nombreEn(marca('plaza-santa-rosalia'), 6).nombre).toBe('Plaza de Santa Rosalía')
  })

  test('cuentan como plazas para el suelo generado en las épocas en que viven', () => {
    for (const id of IDS) {
      const esPlaza = EPOCAS.map((e) => plazasDeEpoca(MARCAS, HITOS, e).some((p) => p.id === id))
      expect(esPlaza, id).toEqual([false, false, false, true, true, true])
    }
  })

  test('cada ficha tiene un párrafo por época que vive', () => {
    for (const id of IDS) expect(FICHAS_PLAZUELAS_TEMPLOS[id].textos.map(([e]) => e), id).toEqual([4, 5, 6])
    const texto = (id, e) => contenidoDeFicha({ marca: marca(id), ficha: FICHAS_PLAZUELAS_TEMPLOS[id], epoca: e }).parrafos[0].texto
    expect(texto('plaza-altagracia', 4)).toMatch(/«V Altagracia»/)
    expect(texto('plaza-altagracia', 5)).toMatch(/1921/)
    expect(texto('plaza-santa-rosalia', 4)).toMatch(/«W Santa Rosalía»/)
  })
})

describe('La Sabana entre el jardín de Mestre y el claro de Razetti (#681)', () => {
  const id = 'plaza-la-sabana'
  const plaza = HITOS.find(h => h.id === id)
  test('la marca, la ficha y el suelo solo viven en 1889 y 1911', () => {
    expect(plaza).toMatchObject({ nace: 3, muere: 5, transitable: true })
    expect(MARCAS.find(m => m.id === id)).toMatchObject({ clase: 'espacio', hito: id })
    expect(EPOCAS.filter(e => vivaEn(marca(id), e))).toEqual([3, 4])
    expect(EPOCAS.filter(e => plazasDeEpoca(MARCAS, HITOS, e).some(p => p.id === id))).toEqual([3, 4])
    expect(FICHAS[id].textos.map(([e]) => e)).toEqual([3, 4])
    expect(FICHAS[id].textos[0][1]).toMatch(/Mestre/)
    expect(FICHAS[id].textos[1][1]).toMatch(/Razetti/)
    expect(validarHitos([plaza], PLANO)).toEqual([])
  })

  test('cada planta reserva solo su época y coincide con el contorno documentado', () => {
    const fases = hitosConPlanta().filter(h => h.id === id)
    expect(fases.map(h => [h.nace, h.muere])).toEqual([[3, 4], [4, 5]])
    expect(GEO.sinDibujar[id]).toBeUndefined()
    for (const [i, fase] of fases.entries()) {
      const anillo = GEO.plazas[id].contornos[i ? 1911 : 1889]
      expect(fase.planta).toEqual([anillo])
      expect(fase.suprime).toEqual(fase.planta)
      expect(plaza.suprimePorEpoca[i]).toEqual({ nace: fase.nace, muere: fase.muere, poligono: anillo })
      expect(puntoEnPoligono([plaza.x, plaza.y], anillo)).toBe(true)
    }
    expect(fases[0].planta).not.toEqual(fases[1].planta)
  })

  test('un solar que roza el claro cede solo en 1911 y vuelve en 1936', () => {
    // Dos solares desde 1911. El primero pisa el borde sur del claro en menos de un
    // cuarto de su área y el segundo queda en la entrante del este.
    const datos = {
      vida: Uint32Array.of(4, 4), techos: Uint32Array.of(0, 4, 1, 0, 4, 4, 1, 0),
      vertices: Float32Array.of(7660, 5290, 7700, 5290, 7700, 5330, 7660, 5330,
        7699, 5205, 7710, 5205, 7710, 5220, 7699, 5220),
    }
    const vidas = suprimirTechos(datos, zonasDeSupresion([plaza]))
    const visible = vida => EPOCAS.filter(e => epocasEnPie(vida) & (1 << e))
    expect(visible(vidas[0])).toEqual([5, 6])
    expect(visible(vidas[1])).toEqual([4, 5, 6])
  })

  test('ocho canteros y redondel solo en 1889, suelo sin jardín en 1911', () => {
    expect(plaza.partes.filter(p => vivo(p, 3))).toHaveLength(10)
    expect(plaza.partes.filter(p => vivo(p, 4))).toHaveLength(1)
    for (const e of [1, 2, 5, 6]) expect(plaza.partes.some(p => vivo(p, e))).toBe(false)
  })
})
