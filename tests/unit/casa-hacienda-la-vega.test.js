import { expect, it } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { poligonosConVida } from '../../src/hitos/datos/fases-geometricas.js'

const casa = HITOS.find(h => h.id === 'casa-hacienda-la-vega')
const viva = (desde, hasta, epoca) => desde <= epoca && (!hasta || epoca < hasta)

it.each([
  [0, 0], [1, 1], [2, 1], [3, 1], [4, 1], [5, 4], [6, 4],
])('en la época %i reserva y levanta las mismas %i crujías', (epoca, cantidad) => {
  const partes = casa.partes.filter(p => viva(p.nace ?? casa.nace, p.muere ?? casa.muere, epoca))
  const plantas = hitosConPlanta().filter(h => h.id === casa.id && viva(h.nace, h.muere, epoca))
    .flatMap(h => h.planta)
  expect(partes).toHaveLength(cantidad)
  expect(plantas).toHaveLength(cantidad)
  for (const campo of ['suprime', 'sinArboles']) {
    const reservas = poligonosConVida(casa, campo).filter(f => viva(f.desde, f.hasta, epoca))
    expect(reservas.map(f => f.poligono)).toEqual(plantas)
  }
})
