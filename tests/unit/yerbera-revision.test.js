// #670, revisión: el estadio de La Yerbera no corre la semilla de los hitos que ya estaban y se encuentra en el
// buscador por el nombre que muestra su marca en cada época.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { HITOS } from '../../src/hitos.js'
import { indexarEsquinas, resolver } from '../../src/buscador.js'
import { lugaresDe } from '../../src/buscador/lugares.js'

const ID = 'estadio-san-agustin'
const lugarDe = (id) => HITOS.findIndex((h) => h.id === id)

describe('el estadio de La Yerbera en la lista de hitos (#670)', () => {
  test('va después de los hitos que ya estaban: la semilla de cada hito es su lugar en la lista', () => {
    // Arrange: la Quinta Guzmán (#603) cerraba la lista antes de #640; el Hotel Majestic iba justo tras el hipódromo
    const yerbera = lugarDe(ID)

    // Assert
    expect(yerbera).toBeGreaterThan(lugarDe('quinta-guzman'))
    expect(lugarDe('hotel-majestic')).toBeLessThan(yerbera)
  })
})

describe('buscar el estadio de La Yerbera (#670)', () => {
  const DICCIONARIO = JSON.parse(readFileSync(new URL('../../tools/geo/esquinas/1936-esquinas.json', import.meta.url), 'utf8'))
  const indice = indexarEsquinas(DICCIONARIO, { metro: 0.5, plaza: [8968.2, 6839], lugares: lugaresDe(HITOS) })
  const idEn = (consulta, epoca) => resolver(indice, consulta, { epoca }).lugar?.id ?? null

  test('se encuentra por el nombre de 1936, por el de 1946 y por el del lugar', () => {
    expect(idEn('Stadium San Agustín', 5)).toBe(ID)
    expect(idEn('Estadio Cerveza Caracas', 6)).toBe(ID)
    expect(idEn('La Yerbera', 6)).toBe(ID)
  })
})
