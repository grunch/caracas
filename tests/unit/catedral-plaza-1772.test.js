// La Catedral y el Palacio Episcopal en la esquina que les dibuja el plano de 1936 (#964): sin casas del generador entre
// ellos ni delante, y con el muro que muestran las imágenes de 1866 y 1867 entre los dos.
import { describe, expect, test } from 'vitest'
import { choca, rejillaDeCasas } from '../../src/a-pie.js'
import { crearCoords } from '../../src/coords.js'
import { plantasParaCaminar } from '../../src/hitos/plantas.js'
import { HITOS } from '../../src/hitos.js'
import { METRO, rectanguloPx } from '../../src/hitos/datos/marco.js'
import { puntoEnPoligono, zonasDeSupresion } from '../../src/hitos/suprimir.js'

const [catedral, palacio] = ['catedral', 'palacio-arzobispal'].map((id) => HITOS.find((h) => h.id === id))
// Leído en el mosaico de 1936 (px): el borde norte del recuadro «Iglesia Catedral» y el pie sur de su frente a la plaza.
const NORTE_1936 = [[9104.8, 6770], [9203, 6789.4]]
const SUR_1936 = [[9071.8, 6857.6], [9167.5, 6873.7]]
const aRecta = (p, [a, b]) => {
  const d = [b[0] - a[0], b[1] - a[1]]
  return ((d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) / Math.hypot(...d)) * METRO
}
/** Los px de un punto del mundo (metros desde la Plaza Bolívar). */
const delMundo = (x, z) => [8968.2 + x / METRO, 6839 + z / METRO]
const suprimidoEn = (p, epoca) => zonasDeSupresion([catedral, palacio])
  .some((z) => z.desde <= epoca && (!z.hasta || epoca < z.hasta) && puntoEnPoligono(p, z.poligono))

describe('la Catedral en su esquina', () => {
  test('la nave llega a la calle del norte y el cuerpo del sur termina donde el plano', () => {
    const [nave, ala] = catedral.planta
    for (const p of [nave[0], [nave[0][0] + 98.6, nave[0][1] + 16.6]]) // hasta donde el plano dibuja el muro, a 50 m
      expect(Math.abs(aRecta(p, NORTE_1936))).toBeLessThanOrEqual(1.25)
    expect(Math.abs(aRecta(ala[3], SUR_1936))).toBeLessThanOrEqual(0.6)
  })

  test('no deja casas del generador delante de la nave ni contra el Palacio', () => {
    for (const epoca of [1, 2, 3, 4, 5, 6]) expect(suprimidoEn(delMundo(80, -32), epoca), 'el techo 840').toBe(true)
    expect(suprimidoEn(delMundo(65, 17), 1), 'el techo 845').toBe(true)
  })

  test('el muro con portada cierra el espacio hasta el Palacio en 1772', () => {
    const muro = catedral.partes.find((p) => p.techo === 'plano')
    const [norte, sur] = [muro.b - muro.ancho / 2, muro.b + muro.ancho / 2]
    const ala = catedral.partes.filter((p) => p.tipo === 'cuerpo')[1]
    expect(norte).toBeCloseTo(ala.b + ala.ancho / 2, 5)
    // el muro norte del palacio, en el marco de la Catedral
    const [esquina] = rectanguloPx(catedral, 0, 0, 0.6, sur)
    expect(Math.abs(aRecta(esquina, palacio.planta[0].slice(0, 2)))).toBeLessThanOrEqual(0.3)
    expect([muro.nace, muro.muere]).toEqual([1, 2])
    const portada = catedral.partes.find((p) => p.tipo === 'portadaLateral' && p.b > norte)
    expect([portada.nace, portada.muere]).toEqual([1, 2])
  })

  test('a pie no se atraviesa el muro con portada en 1772, y desde 1843 no queda un muro invisible', () => {
    const coords = crearCoords({ ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] })
    const muro = catedral.partes.find((p) => p.techo === 'plano')
    const [px, py] = rectanguloPx(catedral, 0, 0, muro.a, muro.b)[0]
    const { x, z } = coords.aMundo(px, py)
    const chocaEn = (epoca) => choca(rejillaDeCasas({ vertices: [], techos: [] }, epoca, (a, b) => { const m = coords.aMundo(a, b); return [m.x, m.z] }, plantasParaCaminar()), x, z)
    expect(chocaEn(1)).toBe(true)
    for (const epoca of [2, 3, 6]) expect(chocaEn(epoca), `época ${epoca}`).toBe(false)
  })
})
