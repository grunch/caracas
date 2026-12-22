// San Francisco y su convento donde los dibuja el plano de 1936 (#963): a ras uno del otro, con el costado este de la
// iglesia en su línea de fachada y no en el eje de la calle.
import { describe, expect, test } from 'vitest'
import { choca, rejillaDeCasas } from '../../src/a-pie.js'
import { crearCoords } from '../../src/coords.js'
import { plantasParaCaminar } from '../../src/hitos/plantas.js'
import { HITOS } from '../../src/hitos.js'
import { METRO, rectanguloPx } from '../../src/hitos/datos/marco.js'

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

test('a pie no se entra en el muro oeste de la iglesia, tampoco donde el convento todavía no lo cubre', () => {
  const coords = crearCoords({ ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] })
  for (const epoca of [1, 2, 3, 4, 5, 6]) {
    const rejilla = rejillaDeCasas({ vertices: [], techos: [] }, epoca, coords.aMundo, plantasParaCaminar())
    for (const a of [1, 8, 30, 55, 61]) {
      const [[px, py]] = [rectanguloPx(iglesia, 0, 0, a, 9.4)[0]]
      const { x, z } = coords.aMundo(px, py)
      expect(choca(rejilla, x, z), `a = ${a} m en la época ${epoca}`).toBe(true)
    }
  }
})

test('solo la portada colonial impide atravesar el borde norte del campanario (#1000)', () => {
  const coords = crearCoords({ ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] })
  const [punto] = rectanguloPx(iglesia, 0, 0, -0.3, 12)
  const { x, z } = coords.aMundo(...punto)
  expect(iglesia.planta).toHaveLength(1)
  for (const epoca of [1, 2, 3, 4, 5, 6]) {
    const rejilla = rejillaDeCasas({ vertices: [], techos: [] }, epoca, coords.aMundo, plantasParaCaminar())
    expect(choca(rejilla, x, z), `época ${epoca}`).toBe(epoca < 3)
  }
})
