// San Francisco y su convento donde los dibuja el plano de 1936 (#963): a ras uno del otro, con el costado este de la
// iglesia en su línea de fachada y no en el eje de la calle.
import { describe, expect, test } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const [iglesia, convento] = ['san-francisco', 'convento-san-francisco'].map((id) => HITOS.find((h) => h.id === id))
// Leído en el mosaico de 1936 (px): el muro este de la «Iglesia San Francisco» y el frente norte que comparte con la Universidad.
const ESTE_1936 = [[8783.5, 7214.8], [8762, 7318.8]]
const NORTE_1936 = [[8647.6, 7190.5], [8783.4, 7215.2]]
const aRecta = (p, [a, b]) => {
  const d = [b[0] - a[0], b[1] - a[1]]
  return Math.abs((d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) / Math.hypot(...d)) * METRO
}

describe('la iglesia y el convento de San Francisco', () => {
  const nave = iglesia.planta[0] // [noreste, sureste, suroeste, noroeste]: +a va al sur y +b, al oeste
  test('el costado este va sobre el muro que dibuja el plano', () => {
    for (const p of nave.slice(0, 2)) expect(aRecta(p, ESTE_1936)).toBeLessThanOrEqual(0.8)
  })

  test('la fachada y el frente del convento van a ras, en la misma línea', () => {
    for (const p of [nave[0], nave[3]]) expect(aRecta(p, NORTE_1936)).toBeLessThanOrEqual(0.5)
    for (const p of convento.planta[0].slice(0, 2)) expect(aRecta(p, NORTE_1936)).toBeLessThanOrEqual(1)
  })

})
