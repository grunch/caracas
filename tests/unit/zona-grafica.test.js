import { describe, expect, test } from 'vitest'
import { usaDetalleDeZona } from '../../src/graficos.js'

const usa = (query) => usaDetalleDeZona(new URLSearchParams(query))

describe('quién recibe el selector de gráficos', () => {
  test.each(['', 'sinintro', 'epoca=1911', 'detalleZona=1', 'capture&detalleZona=1'])('la visita «%s» lo tiene', (q) => {
    expect(usa(q)).toBe(true)
  })
  test.each(['detalleZona=0', 'capture', 'vitrina', 'quieto', 'torre=1', 'laboratorio=1'])('«%s» conserva la vista de siempre', (q) => {
    expect(usa(q)).toBe(false)
  })
})
