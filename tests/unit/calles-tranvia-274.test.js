import { describe, expect, it } from 'vitest'
import { ejesSosa } from '../../src/hitos/datos/tranvias-red-1936.js'
import { salidas } from '../../src/corredores.js'
import { reservasDeEpoca } from '../../tools/claros-viales.mjs'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'

// docs/tranvias-dcn.md § Las calles que tapaba el modelo
const METRO = 0.5
const RIEL_M = 0.7 // del eje a la cara de fuera de un riel
// Los puntos del eje cada metro entre dos abscisas (px), con los dos rieles.
function rieles(eje, dentro) {
  const puntos = []
  eje.slice(1).forEach(([c, d], i) => {
    const [a, b] = eje[i], n = Math.hypot(c - a, d - b), r = RIEL_M / METRO
    for (let s = 0; s <= n; s += 1 / METRO) {
      const p = [a + ((c - a) * s) / n, b + ((d - b) * s) / n]
      if (dentro(p)) for (const l of [-r, 0, r]) puntos.push([p[0] - (l * (d - b)) / n, p[1] + (l * (c - a)) / n])
    }
  })
  return puntos
}
const entre = (eje, a, b) => ([x, y]) => (eje === 'x' ? x : y) >= a && (eje === 'x' ? x : y) <= b

describe('las calles del tranvía de 1936 que tapaban las casas del modelo (#274)', () => {
  const TRAMOS = [
    ['San Lorenzo–San Luis', 'sanJose', ([x, y]) => x > 10270 && x < 10545 && y < 4905],
    ['Plaza López', 'sanJose', ([x, y]) => x > 10150 && y > 6700 && y < 6765],
    ['Socarrás', 'sanJose', ([x, y]) => x > 10100 && x < 10150 && y > 6968 && y < 7185],
    ['Ña Romualda', 'avEste', entre('x', 10390, 10730)],
    ['Puente Anauco', 'avEste', entre('x', 11570, 11880)],
    ['Caño Amarillo', 'canoAmarillo', entre('x', 7445, 8030)],
    ['Camino Nuevo', 'catia', ([x, y]) => x > 7915 && x < 8078 && y < 6570],
    ['Pagüita', 'catia', entre('y', 6105, 6170)],
  ]
  for (const epoca of [5, 6]) {
    it(`en la época ${epoca} el generador deja libre la calle bajo los rieles`, () => {
      const libre = reservasDeEpoca(epoca).flatMap((r) => r.planta)
      for (const [nombre, eje, dentro] of TRAMOS) {
        const puntos = rieles(ejesSosa[eje], dentro)
        expect(puntos.length, nombre).toBeGreaterThan(60)
        for (const p of puntos) expect(libre.some((q) => puntoEnPoligono(p, q)), `${nombre} ${p}`).toBe(true)
      }
    })
  }

  it('el eje no pasa sobre las casas que el plano sí dibuja: la del hospital y las del este de Socarrás', () => {
    const casa = [[9782, 4761], [9797, 4761], [9790, 4822], [9768, 4822]]
    const este = [[10151, 6966], [10180, 6972], [10130, 7192], [10110, 7192]]
    for (const p of rieles(ejesSosa.sanJose, () => true)) {
      expect(puntoEnPoligono(p, casa), `${p}`).toBe(false)
      expect(puntoEnPoligono(p, este), `${p}`).toBe(false)
    }
  })

  it('en la avenida Sucre va por el eje medido de la calle', () => {
    const calle = salidas.find(([id]) => id === 'sucre-diego-de-losada')[4]
    for (const p of [[6195, 5320], [6253, 5350], [6311.5, 5381], [6379, 5427]]) {
      expect(calle).toContainEqual(p)
      expect(ejesSosa.catia).toContainEqual(p)
    }
  })
})
