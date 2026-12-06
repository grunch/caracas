import { describe, it, expect } from 'vitest'
import { EJES_CAMINOS_1889, TRAMOS_CAMINOS_1889 } from '../../src/hitos/datos/caminos-1889.js'

const aSegmento = ([x, y], [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(ax + dx * t - x, ay + dy * t - y)
}
const aEje = (p, eje) => Math.min(...eje.slice(1).map((q, i) => aSegmento(p, eje[i], q)))

describe('el agua de 1936 no decide los caminos de 1889 (#595)', () => {
  it('el camino de Petare es un solo tramo continuo, como el doble trazo de Mestre', () => {
    // Arrange: el medio del doble trazo de Mestre donde la máscara de 1936 pone la quebrada Canoa (x 14314 a 14345)
    const enElCauce = [[14320, 8029.5], [14330, 8031], [14340, 8032.5]]
    // Act
    const petare = EJES_CAMINOS_1889['camino-de-petare']
    // Assert: un tramo, y la franja dibujada pasa por el cruce
    expect(petare).toHaveLength(1)
    for (const p of enElCauce) expect(Math.min(...TRAMOS_CAMINOS_1889.map((e) => aEje(p, e))), `${p}`).toBeLessThan(2)
  })
})
