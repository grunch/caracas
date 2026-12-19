import { describe, test, expect } from 'vitest'
import { DETALLE, nivelDeCalidad, detalleDe } from '../../src/calidad.js'
import { ajustesDeAcabado, ALCANCE_SOMBRA_ARBOLES_M, ALCANCE_SOMBRA_ARBOLES_LIVIANO_M, ALCANCE_SOMBRA_CONSTRUIDO_M, ALCANCE_SOMBRA_CONSTRUIDO_LIVIANO_M } from '../../src/luz.js'
import { distanciaDeDetalle } from '../../src/arboles.js'

describe('el nivel de calidad', () => {
  test('mínimo manda sobre liviano, y sin ninguno es completo', () => {
    expect(nivelDeCalidad({})).toBe('completo')
    expect(nivelDeCalidad({ liviano: true })).toBe('liviano')
    expect(nivelDeCalidad({ liviano: true, minimo: true })).toBe('minimo')
    expect(nivelDeCalidad({ minimo: true })).toBe('minimo')
  })

  test('detalleDe devuelve los umbrales del nivel', () => {
    expect(detalleDe({ liviano: true })).toBe(DETALLE.liviano)
    expect(detalleDe({})).toBe(DETALLE.completo)
  })
})

describe('los umbrales de detalle, en un solo lugar (#614, fase 1.6)', () => {
  test('cada nivel trae los mismos umbrales', () => {
    const claves = Object.keys(DETALLE.completo).sort()
    expect(claves).toEqual(['hitosEnterosM', 'hitosReducidosM', 'paresContacto', 'pixelesDeArbol', 'sombraArbolesM', 'sombraConstruidoM'])
    for (const nivel of ['liviano', 'minimo']) expect(Object.keys(DETALLE[nivel]).sort(), nivel).toEqual(claves)
  })

  test('cada nivel más bajo es al menos tan agresivo como el anterior: el árbol entero pide más píxeles y las sombras llegan menos lejos', () => {
    const [c, l, m] = [DETALLE.completo, DETALLE.liviano, DETALLE.minimo]
    expect(l.pixelesDeArbol).toBeGreaterThan(c.pixelesDeArbol)
    expect(m.pixelesDeArbol).toBeGreaterThan(l.pixelesDeArbol)
    for (const k of ['paresContacto', 'sombraArbolesM', 'sombraConstruidoM']) {
      expect(l[k], k).toBeLessThan(c[k])
      expect(m[k], k).toBeLessThanOrEqual(l[k])
    }
  })

  test('la tabla no se puede cambiar desde fuera', () => {
    expect(Object.isFrozen(DETALLE)).toBe(true)
    expect(Object.isFrozen(DETALLE.liviano)).toBe(true)
  })

  test('los alcances de sombra de src/luz.js son los de la tabla', () => {
    expect(ALCANCE_SOMBRA_ARBOLES_M).toBe(DETALLE.completo.sombraArbolesM)
    expect(ALCANCE_SOMBRA_ARBOLES_LIVIANO_M).toBe(DETALLE.liviano.sombraArbolesM)
    expect(ALCANCE_SOMBRA_CONSTRUIDO_M).toBe(DETALLE.completo.sombraConstruidoM)
    expect(ALCANCE_SOMBRA_CONSTRUIDO_LIVIANO_M).toBe(DETALLE.liviano.sombraConstruidoM)
  })

  test('el acabado toma sus alcances del nivel', () => {
    const con = (o) => ajustesDeAcabado({ params: new URLSearchParams(''), ...o })
    expect(con({ liviano: true }).alcanceSombraArboles).toBe(DETALLE.liviano.sombraArbolesM)
    expect(con({ liviano: true, minimo: true }).alcanceSombraConstruido).toBe(DETALLE.minimo.sombraConstruidoM)
  })
})

describe('los árboles enteros llegan menos lejos en los niveles bajos', () => {
  const vista = { fov: 35, altoPx: 800 }

  test('sin decir los píxeles, los del nivel completo', () => {
    expect(distanciaDeDetalle(vista)).toBe(distanciaDeDetalle({ ...vista, pixeles: DETALLE.completo.pixelesDeArbol }))
  })

  test('la distancia es inversa a los píxeles pedidos', () => {
    // Arrange
    const [c, l] = [DETALLE.completo.pixelesDeArbol, DETALLE.liviano.pixelesDeArbol]

    // Act
    const [completo, liviano] = [distanciaDeDetalle({ ...vista, pixeles: c }), distanciaDeDetalle({ ...vista, pixeles: l })]

    // Assert
    expect(liviano).toBeCloseTo((completo * c) / l, 6)
    expect(distanciaDeDetalle({ ...vista, pixeles: DETALLE.minimo.pixelesDeArbol })).toBeLessThan(liviano)
  })
})

describe('los umbrales del juego reducido de los hitos están en la misma tabla (#614, 1.6)', () => {
  test('cada nivel dice hasta dónde llega el juego entero y desde dónde el reducido', async () => {
    const { DETALLE_HITOS } = await import('../../src/hitos/detalle.js')
    for (const nivel of ['completo', 'liviano', 'minimo']) {
      expect(DETALLE[nivel].hitosReducidosM).toBeGreaterThan(DETALLE[nivel].hitosEnterosM)
      expect(DETALLE_HITOS[nivel]).toEqual({ cerca: DETALLE[nivel].hitosEnterosM, lejos: DETALLE[nivel].hitosReducidosM })
    }
  })

  test('en liviano el juego entero llega menos lejos que en completo', () => {
    expect(DETALLE.liviano.hitosReducidosM).toBeLessThan(DETALLE.completo.hitosEnterosM)
    expect(DETALLE.completo).toMatchObject({ hitosEnterosM: 900, hitosReducidosM: 1000 })
    expect(DETALLE.liviano).toMatchObject({ hitosEnterosM: 350, hitosReducidosM: 420 })
  })
})
