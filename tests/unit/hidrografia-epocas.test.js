import { describe, it, expect } from 'vitest'
import { EJES_CAMINOS_1889, TRAMOS_CAMINOS_1889, caminos1889 } from '../../src/hitos/datos/caminos-1889.js'
import { FICHAS_CAMINOS } from '../../src/caminos-fichas.js'
import {
  PASAJES_DE_AGUA, PROCEDENCIA, CRUCE, EPOCA, procedenciaEn, recorteEnConvexo, crucesDeVia, tramosDeVia,
} from '../../src/hidrografia-epocas.js'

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

describe('el agua por época: acreditada o referencia (#595)', () => {
  const caja = { id: 'caja', cauce: 'prueba', zona: [[10, -10], [20, -10], [20, 10], [10, 10]], acreditada: { 5: 'plano de 1936' }, cotejo: {} }

  it('el pasaje de la quebrada Canoa está acreditado solo en 1936, con su fuente, y en 1889 es referencia', () => {
    const [canoa] = PASAJES_DE_AGUA.filter((p) => p.id === 'quebrada-canoa-camino-de-petare')
    expect(Object.keys(canoa.acreditada).map(Number)).toEqual([EPOCA[1936]])
    expect(canoa.acreditada[EPOCA[1936]]).toMatch(/archive\.org.*Qda\. Canoa/)
    expect(procedenciaEn(canoa, EPOCA[1936])).toBe(PROCEDENCIA.ACREDITADA)
    expect(procedenciaEn(canoa, EPOCA[1889])).toBe(PROCEDENCIA.REFERENCIA)
    // lo cotejado lleva su fuente con enlace
    expect(canoa.cotejo[EPOCA[1889]]).toMatch(/commons\.wikimedia\.org.*ni agua ni puente/)
    expect(canoa.cotejo[EPOCA[1911]]).toMatch(/princeton/)
  })

  it('recorta un segmento con un polígono convexo en cualquier sentido, y da null si no lo toca', () => {
    expect(recorteEnConvexo([0, 0], [40, 0], caja.zona)).toEqual([0.25, 0.5])
    expect(recorteEnConvexo([0, 0], [40, 0], [...caja.zona].reverse())).toEqual([0.25, 0.5])
    expect(recorteEnConvexo([0, 20], [40, 20], caja.zona)).toBeNull()
    expect(recorteEnConvexo([0, 0], [5, 0], caja.zona)).toBeNull()
  })

  it('el agua acreditada en la época corta la vía 2 m antes de cada orilla; la de referencia no la corta', () => {
    // Arrange: un eje recto de 40 px (20 m) que cruza el agua entre x 10 y x 20 (5 m)
    const eje = [[0, 0], [40, 0]]
    // Act
    const en1936 = tramosDeVia(eje, 5, [caja])
    const en1889 = tramosDeVia(eje, 3, [caja])
    // Assert: 2 m son 4 px a cada lado de la orilla
    expect(en1936).toEqual([[[0, 0], [6, 0]], [[24, 0], [40, 0]]])
    expect(en1889).toEqual([eje])
    expect(crucesDeVia(eje, 3, [caja]).map((c) => c.tipo)).toEqual([CRUCE.INCIERTO])
    expect(crucesDeVia(eje, 5, [caja]).map((c) => c.tipo)).toEqual([CRUCE.CORTE])
  })

  it('corta bien aunque el margen pase a otro segmento del eje, y conserva los vértices de afuera', () => {
    const eje = [[0, 0], [8, 0], [21, 0], [40, 0], [50, 0]]
    expect(tramosDeVia(eje, 5, [caja])).toEqual([[[0, 0], [6, 0]], [[24, 0], [40, 0], [50, 0]]])
  })

  it('una vía que no toca agua queda entera, y una que termina en el agua acreditada se acorta', () => {
    expect(tramosDeVia([[0, 30], [40, 30]], 5, [caja])).toEqual([[[0, 30], [40, 30]]])
    expect(tramosDeVia([[0, 0], [15, 0]], 5, [caja])).toEqual([[[0, 0], [6, 0]]])
  })

  it('el agua de 1936 no puede por sí sola imponer un corte a una vía de 1889: el camino de Petare no tiene cortes', () => {
    const eje = EJES_CAMINOS_1889['camino-de-petare'][0]
    const cruces = crucesDeVia(eje, EPOCA[1889])
    expect(cruces.map((c) => [c.pasaje, c.tipo])).toEqual([['quebrada-canoa-camino-de-petare', CRUCE.INCIERTO]])
    expect(tramosDeVia(eje, EPOCA[1889])).toEqual([eje])
    // la misma vía, si fuera de 1936, se cortaría en el agua que ese plano sí dibuja (los cortes de #593)
    const en1936 = tramosDeVia(eje, EPOCA[1936])
    expect(en1936).toHaveLength(2)
    expect(en1936[0].at(-1)[0]).toBeCloseTo(14310, 0)
    expect(en1936[1][0][0]).toBeCloseTo(14349, 0)
  })
})

describe('R10 en 1889 y en 1936 con el camino de Petare (#595)', () => {
  it('en 1936 el camino no vive: nada tapa el agua acreditada de la quebrada Canoa', () => {
    expect(caminos1889.nace <= EPOCA[1936] && EPOCA[1936] < caminos1889.muere).toBe(false)
  })

  it('en 1889 ningún tramo de camino pasa por agua acreditada en 1889', () => {
    for (const eje of TRAMOS_CAMINOS_1889) {
      expect(crucesDeVia(eje, EPOCA[1889]).filter((c) => c.tipo === CRUCE.CORTE)).toEqual([])
    }
  })

  it('el cruce queda dicho como incierto, sin puente ni vado, en el hito y en la ficha', () => {
    expect(caminos1889.verificar.join(' ')).toMatch(/quebrada Canoa/)
    expect(caminos1889.verificar.join(' ')).toMatch(/cruce.*sin documentar/)
    const dudas = FICHAS_CAMINOS['camino-de-petare'].dudas
    expect(dudas).toMatch(/No se sabe si había puente, vado/)
    expect(`${dudas} ${FICHAS_CAMINOS['camino-de-petare'].textos[0][1]}`).not.toMatch(/se corta|cortada/)
  })

  it('ningún árbol queda en el cruce: la franja sin árboles es una sola', () => {
    expect(caminos1889.sinArboles).toHaveLength(TRAMOS_CAMINOS_1889.length)
    expect(TRAMOS_CAMINOS_1889).toHaveLength(2)
  })
})
