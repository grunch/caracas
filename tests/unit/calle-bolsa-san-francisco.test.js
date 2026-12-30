// La calle de concreto de La Bolsa a San Francisco, que en 1924 sustituyó a la Plaza 5 de Julio (#1091,
// docs/firmes-1936.md). El visor ya la dibuja de concreto por la regla del casco: aquí se comprueba, sin otra geometría.
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { LOTES } from '../../src/graficos/pavimentos.js'
import { filasDeFirme } from '../../src/firmes.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { MARCO_GUZMAN, CUADRO_GUZMAN, plazaGuzmanBlanco } from '../../src/hitos/datos/plazas-estatuas.js'
import { MARCAS_PLAZAS_ESTATUAS } from '../../src/plazas-estatuas-datos.js'
import { FICHAS_PLAZAS_ESTATUAS } from '../../src/plazas-estatuas-fichas.js'
import { BANDA_CALLE_M, DIST_MAX_M, conCalleDeHitos, distanciaFirmada, recintosDeHitos } from '../../tools/suelo-manzanas-lib.mjs'
import GEO from '../../docs/plazas-estatuas-georreferencia.json' with { type: 'json' }
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json' with { type: 'json' }
import { esDePiedra } from './firmes-ayuda.js'

const METRO = 0.5
const CALLE = GEO.plazas['plaza-guzman-blanco'].calle1924
const MEZA = 'https://es.scribd.com/document/697491205/Capitolio-Federal-de-Venezuela'
const DOC = readFileSync(new URL('../../docs/firmes-1936.md', import.meta.url), 'utf8')
const [ux, uy] = MARCO_GUZMAN.eje
/** El punto a `s` m a lo largo del eje de la plaza y `t` m hacia el sur de su centro, en px del plano. */
const punto = (s, t) => [MARCO_GUZMAN.x + (ux * s - uy * t) / METRO, MARCO_GUZMAN.y + (uy * s + ux * t) / METRO]
const pasos = (hasta) => Array.from({ length: hasta + 1 }, (_, i) => i - hasta / 2)
const DEL_CUADRO = pasos(102).flatMap((s) => pasos(18).map((t) => punto(s, t)))

describe('el visor ya la dibuja de concreto en 1936 y 1946', () => {
  test('cae entera en el casco, donde el firme de 1936 y 1946 es el cemento', () => {
    const casco = esDePiedra(filasDeFirme(1772))
    for (const p of [...CALLE.eje, ...DEL_CUADRO]) expect(casco(p), String(p)).toBe(true)
  })

  test('es calle de fachada a fachada con los recintos del Capitolio, la Universidad y San Francisco', () => {
    const caja = [8300, 6700, 9000, 7600]
    const lejos = [[[8302, 6702], [8310, 6702], [8310, 6710]]]
    const vecinos = hitosConPlanta().filter((h) => ['capitolio', 'universidad', 'san-francisco'].includes(h.id))
    for (const epoca of [5, 6]) {
      const campo = conCalleDeHitos(distanciaFirmada([lejos], caja, { metro: METRO }), caja, recintosDeHitos(vecinos, epoca), { metro: METRO })
      const en = ([x, y]) => campo.distancias[
        Math.floor((y - caja[1]) * METRO / campo.pasoY) * campo.ancho + Math.floor((x - caja[0]) * METRO / campo.pasoX)]
      expect(en([8950, 7550])).toBe(-DIST_MAX_M) // lejos de los tres sigue el campo
      for (const p of DEL_CUADRO) {
        expect(en(p), `${epoca} ${p}`).toBeLessThan(0)
        expect(en(p), `${epoca} ${p}`).toBeGreaterThan(-BANDA_CALLE_M)
      }
    }
  })

  test('no lleva una banda propia encima: ningún lote de tramos la toca', () => {
    for (const { centro: [x, y], medio: [mx, my] } of LOTES) {
      for (const p of [...CALLE.eje, ...DEL_CUADRO]) expect(Math.abs(p[0] - x) < mx && Math.abs(p[1] - y) < my, String(p)).toBe(false)
    }
  })

  test('la plaza sigue en 1889 y 1911 y no llega a 1936', () => {
    expect([plazaGuzmanBlanco.nace, plazaGuzmanBlanco.muere]).toEqual([3, 5])
  })
})

describe('el dossier separa lo documentado de lo inferido', () => {
  test('fecha, material y medidas reportadas, con las dos esquinas del callejero', () => {
    expect(CALLE).toMatchObject({ fecha: '1924-12-07', material: 'concreto', esquinas: ['La Bolsa', 'San Francisco'], reportadoM: { largo: 100, ancho: 25 } })
    for (const nombre of CALLE.esquinas) expect(esquinas.find((e) => e.nombre === nombre)?.verificado, nombre).toBe(true)
    const [a, b] = CALLE.esquinas.map((n) => esquinas.find((e) => e.nombre === n).px)
    expect(CALLE.entreEsquinasM).toBeCloseTo(Math.hypot(b[0] - a[0], b[1] - a[1]) * METRO, 1)
    expect(CALLE.persistencia).toMatch(/inferid/)
  })

  test('el eje es el de las calles de 1936 y va de una esquina a la otra', () => {
    for (const [nombre, p] of [['La Bolsa', CALLE.eje.at(0)], ['San Francisco', CALLE.eje.at(-1)]]) {
      const { px } = esquinas.find((e) => e.nombre === nombre)
      expect(Math.hypot(px[0] - p[0], px[1] - p[1]) * METRO, nombre).toBeLessThan(16)
    }
  })

  test('los 100 × 25 m no se usan como medida del cuadro', () => {
    expect([CUADRO_GUZMAN.ancho, CUADRO_GUZMAN.fondo]).not.toEqual([CALLE.reportadoM.largo, CALLE.reportadoM.ancho])
    expect(DOC).toMatch(/100 m de largo y 25 m de ancho/)
    expect(DOC).toMatch(/no se usan para dibujar/)
  })
})

describe('la ficha y la marca cuentan la sustitución', () => {
  const ficha = FICHAS_PLAZAS_ESTATUAS['plaza-guzman-blanco']
  const texto1911 = ficha.textos.find(([e]) => e === 4)[1]

  test('la ficha de 1911 da la fecha, el material y el nombre ya usado en 1897', () => {
    expect(texto1911).toMatch(/7 de diciembre de 1924/)
    expect(texto1911).toMatch(/calle de concreto/)
    expect(texto1911).toMatch(/1897/)
  })

  test('ya nadie dice que no se halló cuándo dejó de ser plaza', () => {
    const marca = MARCAS_PLAZAS_ESTATUAS.find((m) => m.id === 'plaza-guzman-blanco')
    for (const t of [ficha.dudas, marca.dudas, plazaGuzmanBlanco.verificar.join(' ')]) expect(t).not.toMatch(/no se halló cuándo dejó/i)
    expect(marca.fuente).toContain(MEZA)
  })

  test('la guía de firmes cita las fuentes y deja la continuidad como inferida', () => {
    expect(DOC).toContain(MEZA)
    expect(DOC).toContain('https://archive.org/details/elcentenariodeay00vene')
    expect(DOC).toMatch(/La Bolsa a San Francisco/)
    expect(DOC).toMatch(/continuidad .*es una inferencia/i)
  })
})
