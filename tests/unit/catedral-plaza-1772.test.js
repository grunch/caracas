// La Catedral en la esquina que le dibuja el plano de 1936 (#964): sin casas del generador delante, y con las de la
// esquina de Gradillas en pie desde 1772.
import { describe, expect, test } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { METRO } from '../../src/hitos/datos/marco.js'
import { puntoEnPoligono, zonasDeSupresion } from '../../src/hitos/suprimir.js'

const catedral = HITOS.find((h) => h.id === 'catedral')
// Leído en el mosaico de 1936 (px): el borde norte del recuadro «Iglesia Catedral» y el pie sur de su frente a la plaza.
const NORTE_1936 = [[9104.8, 6770], [9203, 6789.4]]
const SUR_1936 = [[9071.8, 6857.6], [9167.5, 6873.7]]
const aRecta = (p, [a, b]) => {
  const d = [b[0] - a[0], b[1] - a[1]]
  return ((d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) / Math.hypot(...d)) * METRO
}
/** Los px de un punto del mundo (metros desde la Plaza Bolívar). */
const delMundo = (x, z) => [8968.2 + x / METRO, 6839 + z / METRO]
const suprimidoEn = (p, epoca) => zonasDeSupresion([catedral])
  .some((z) => z.desde <= epoca && (!z.hasta || epoca < z.hasta) && puntoEnPoligono(p, z.poligono))

describe('la Catedral en su esquina', () => {
  test('la nave llega a la calle del norte y el cuerpo del sur termina donde el plano', () => {
    const [nave, ala] = catedral.planta
    for (const p of [nave[0], [nave[0][0] + 98.6, nave[0][1] + 16.6]]) // hasta donde el plano dibuja el muro, a 50 m
      expect(Math.abs(aRecta(p, NORTE_1936))).toBeLessThanOrEqual(1.25)
    expect(Math.abs(aRecta(ala[3], SUR_1936))).toBeLessThanOrEqual(0.6)
  })

  test('no deja casas del generador delante de la nave, y la esquina de Gradillas conserva las suyas', () => {
    for (const epoca of [1, 2, 3, 4, 5, 6]) {
      expect(suprimidoEn(delMundo(80, -32), epoca), 'el techo 840').toBe(true)
      expect(suprimidoEn(delMundo(65, 17), epoca), `las casas del sur, época ${epoca}`).toBe(false)
    }
  })

  test('al sur de su cuerpo no queda un muro suelto en ninguna época', () => {
    const [, ala] = catedral.partes.filter((p) => p.tipo === 'cuerpo')
    const sur = ala.b + ala.ancho / 2
    for (const p of catedral.partes.filter((p) => p.tipo === 'cuerpo' || p.tipo === 'portadaLateral')) expect(p.b ?? 0).toBeLessThan(sur)
    expect(catedral.chocanPorEpoca ?? []).toEqual([])
  })
})
