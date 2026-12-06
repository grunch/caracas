// #601: la estación del Ferrocarril Central tiene un edificio en 1889 (estacion-central-1889, el de Mestre) y otro
// desde 1911 (estacion-central). Buscar «Estación Santa Rosa» en una época lleva al edificio de esa época: el
// buscador elige, entre los lugares con el mismo nombre, el que está en pie en la época que se mira.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { indexarEsquinas, resolver, sugerir } from '../../src/buscador.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { estacionCentral, estacionCentral1889 } from '../../src/hitos/datos/estaciones.js'

const DICCIONARIO = JSON.parse(readFileSync(new URL('../../tools/geo/esquinas/1936-esquinas.json', import.meta.url), 'utf8'))
const PLANO = { metro: 0.5, plaza: [8968.2, 6839] }
const indice = indexarEsquinas(DICCIONARIO, { ...PLANO, lugares: lugaresDe([estacionCentral1889, estacionCentral]) })
const idEn = (consulta, epoca) => resolver(indice, consulta, { epoca }).lugar?.id ?? null

describe('buscar la estación del Central por época (#601)', () => {
  test('«Estación Santa Rosa» lleva en 1889 al edificio de Mestre y desde 1911 al de 1936', () => {
    expect(idEn('Estación Santa Rosa', 3)).toBe('estacion-central-1889')
    for (const e of [4, 5, 6]) expect(idEn('Estación Santa Rosa', e), `época ${e}`).toBe('estacion-central')
  })

  test('el nombre completo de la de 1911 es el de ese edificio: lleva a él en cualquier época', () => {
    // el buscador prefiere el nombre escrito tal cual («El Rosario» frente a «Rosario»); la prosa dice que en 1889
    // todavía no figura (src/buscador/prosa.js)
    for (const e of [3, 5]) expect(idEn('Estación Santa Rosa del Ferrocarril Central', e), `época ${e}`).toBe('estacion-central')
  })

  test('sin época (o en una en que no hay ninguna) se queda con el primero, como antes', () => {
    expect(idEn('Estación Santa Rosa del Ferrocarril Central', null)).toBe('estacion-central')
    expect(resolver(indice, 'Estación Santa Rosa del Ferrocarril Central').lugar.id).toBe('estacion-central')
    expect(idEn('Estación Santa Rosa', 1)).not.toBe(null)
  })

  test('«Santa Rosa» a secas sigue siendo la esquina, no la estación', () => {
    const r = resolver(indice, 'Santa Rosa', { epoca: 3 })
    expect(r.tipo).toBe('esquina')
  })

  test('al elegir la sugerencia (clic o flechas y Enter) también lleva al edificio de la época (#605, hilo de Codex)', () => {
    // Arrange: las dos estaciones se sugieren con su nombre completo; la primera es la que se elige con Enter
    const primera = (epoca) => sugerir(indice, 'Estación Santa Rosa', 8, { epoca }).filter((s) => s.tipo === 'lugar')

    // Act
    const en1889 = primera(3)
    const en1936 = primera(5)
    const sinEpoca = sugerir(indice, 'Estación Santa Rosa', 8).filter((s) => s.tipo === 'lugar')

    // Assert: primero el edificio en pie; el otro se sigue ofreciendo detrás
    expect(en1889.map((s) => s.resultado.lugar.id)).toEqual(['estacion-central-1889', 'estacion-central'])
    expect(en1936.map((s) => s.resultado.lugar.id)).toEqual(['estacion-central', 'estacion-central-1889'])
    expect(sinEpoca.map((s) => s.resultado.lugar.id)).toEqual(['estacion-central', 'estacion-central-1889'])
  })
})
