import { expect, test } from 'vitest'
import { rectanguloPx } from '../../src/hitos/datos/marco.js'
import { HITOS, construirHitos, suprimirTechos, zonasDeSupresion } from '../../src/hitos.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { crearCoords } from '../../src/coords.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'

const club = HITOS.find(h => h.id === 'club-paraiso')

test('la sede de Los Samanes no se adelanta a la casita de Monte Elena', () => {
  const marca = MARCAS.find(m => m.id === 'club-paraiso')
  expect(marca.hito).toBe(club.id)
  expect([3, 4, 5, 6, 4].map(e => vivaEn(marca, e))).toEqual([false, false, true, true, false])
  expect(FICHAS['plaza-19-de-abril'].textos[0][1]).toContain('Monte Elena')
  expect(FICHAS[club.id].textos.map(([e]) => e)).toEqual([5, 6])
})

test('el cuerpo rodea el patio al este de Santander, fuera de la pista', () => {
  const ocupado = p => club.planta.some(poly => puntoEnPoligono(p, poly))
  expect(ocupado([4756, 10620])).toBe(true)
  expect(ocupado([4778, 10612])).toBe(false)
  expect(ocupado([4727, 10624])).toBe(false)
  expect(club.suprime.some(poly => puntoEnPoligono([4778, 10612], poly))).toBe(true)
  for (const [x, y] of club.planta.flat()) {
    expect(x).toBeGreaterThan(4727 + .38 * (y - 10624))
    expect(y).toBeGreaterThan(10500)
  }
})

test('dos torres sobre el cuerpo central, una sola vida para todo el modelo', () => {
  const coords = crearCoords({ plaza: [club.x, club.y], metro: .5 })
  const { posiciones, vidas, indices } = construirHitos([club], coords)
  const torres = new Set()
  for (let i = 0; i < posiciones.length; i += 3) {
    const [x, y, z] = posiciones.subarray(i, i + 3)
    expect(Number.isFinite(x + y + z)).toBe(true)
    if (y > 12) torres.add(Math.sign(.35 * x + .937 * z))
  }
  expect(torres).toEqual(new Set([-1, 1]))
  expect(vidas.every((v, i) => v === (i % 2 ? 0 : 5))).toBe(true)
  expect(indices.length / 3).toBeLessThan(1200)
})

test('el techo genérico se retira en 1936 y se puede pasar entre los pilares', () => {
  const paso = rectanguloPx(club, 2, 2, 0, 7)
  const pilar = rectanguloPx(club, .2, .2, 3.5, 5)
  const choca = p => club.choque.some(poly => puntoEnPoligono(p, poly))
  expect(paso.some(choca)).toBe(false)
  expect(pilar.every(choca)).toBe(true)
  const vida = suprimirTechos({
    vertices: new Float32Array(paso.flat()), techos: new Uint32Array([0, 4, 1, 0]), vida: new Uint32Array([0]),
  }, zonasDeSupresion([club]))
  expect([...vida]).toEqual([8 * 5])
})
