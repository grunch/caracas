import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { METRO, rectanguloPx } from '../../src/hitos/datos/marco.js'
import { compartenArea, puntoEnPoligono, zonasDeSupresion } from '../../src/hitos/suprimir.js'
import { MARCO_PASTORA, CUADRO_PASTORA } from '../../src/hitos/datos/plazas-historicas.js'
import { PASOS } from '../../tools/datos-pasos.mjs'
import { FICHAS_NORTE } from '../../src/norte-fichas.js'

const EPOCA = { 1772: 1, 1843: 2, 1889: 3, 1911: 4, 1936: 5, 1946: 6 }
const pastora = HITOS.find((h) => h.id === 'la-pastora')
const vive = (o, e) => (o.nace ?? pastora.nace) <= e && ((o.muere ?? 0) === 0 || o.muere > e)
const partesEn = (año) => pastora.partes.filter((p) => vive(p, EPOCA[año]))
const tiposEn = (año) => partesEn(año).map((p) => p.tipo)
const torresEn = (año) => partesEn(año).reduce((n, p) => n + (p.tipo === 'torre' && p.lado > 3 ? 1 : 0) + (p.torres?.n ?? 0), 0)
const plantasEn = (año) => [
  ...pastora.planta,
  ...(pastora.plantaPorEpoca ?? []).filter((f) => vive(f, EPOCA[año])).flatMap((f) => f.poligonos),
]
const zonasEn = (año) => zonasDeSupresion([pastora]).filter((z) => z.desde <= EPOCA[año] && (z.hasta === 0 || z.hasta > EPOCA[año])).map((z) => z.poligono)
const enPx = (a, b) => rectanguloPx(pastora, 0, 0, a, b)[0]
/** Las esquinas de los muros de una parte, [a, b] en metros, apenas metidas hacia adentro. */
const esquinasDe = (p) => {
  const desdeFachada = p.tipo === 'iglesia' || p.tipo === 'temploDeNaves'
  const [fondo, frente] = p.tipo === 'torre' ? [p.lado, p.lado]
    : p.tipo === 'arqueria' ? [p.espesor, p.largo]
      : p.giro ? [p.ancho, p.largo] : [p.largo, p.ancho]
  const a = (p.a ?? 0) + (desdeFachada ? fondo / 2 : 0)
  return [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([i, j]) => [a + i * (fondo / 2 - 0.05), (p.b ?? 0) + j * (frente / 2 - 0.05)])
}
const sueloEn = (año, a, b) => partesEn(año).filter((p) => p.tipo === 'suelo')
  .some((p) => p.triangulos.some((t) => puntoEnPoligono([a, b], t)))

describe('La Pastora por épocas (#969)', () => {
  test('el edificio de dos torres nace en 1889: ni 1772 ni 1843 lo muestran', () => {
    expect(torresEn(1772)).toBe(0)
    expect(torresEn(1843)).toBe(1)
    for (const año of [1889, 1911, 1936, 1946]) expect(torresEn(año)).toBe(2)
  })

  test('en 1772 es un templo de tres naves, de teja, sin torres ni cúpulas', () => {
    const templos = partesEn(1772).filter((p) => p.tipo !== 'suelo')
    expect(templos.map((p) => p.tipo)).toEqual(['temploDeNaves'])
    const [templo] = templos
    expect(templo.cubierta).toBe('teja')
    expect(templo.torres).toBeUndefined()
    expect(templo.cupulas).toBeUndefined()
  })

  test('en 1843 va lo que dibujó Bellermann en 1842: torre, arcos sin techo y capilla baja delante', () => {
    expect(tiposEn(1843)).not.toContain('temploDeNaves')
    const arcos = partesEn(1843).filter((p) => p.tipo === 'arqueria')
    expect(arcos.length).toBe(2)
    const capilla = partesEn(1843).find((p) => p.tipo === 'iglesia')
    const torre = partesEn(1843).find((p) => p.tipo === 'torre' && p.lado > 3)
    expect(capilla.torres).toBeUndefined()
    expect(capilla.a + capilla.largo).toBeLessThanOrEqual(0) // entera delante de los arcos
    expect(torre.b).toBeLessThan(Math.min(...arcos.map((p) => p.b))) // la torre, al oeste
    expect(capilla.b).toBeGreaterThan(torre.b)
    const altoTorre = torre.cuerpos.reduce((s, c) => s + c.alto, 0)
    expect(altoTorre).toBeGreaterThan(2 * capilla.alto)
  })

  test('cada parte construida cae dentro de la planta de su época, y la planta dentro de la reserva', () => {
    for (const año of [1772, 1843, 1889, 1936]) {
      const plantas = plantasEn(año)
      expect(plantas.length).toBeGreaterThan(0)
      for (const p of partesEn(año).filter((q) => q.tipo !== 'suelo')) {
        for (const [a, b] of esquinasDe(p)) expect(plantas.some((poligono) => puntoEnPoligono(enPx(a, b), poligono))).toBe(true)
      }
      for (const [x, y] of plantas.flat()) {
        const [cx, cy] = enPx(11.5, 0)
        const adentro = [x + (cx - x) * 1e-3, y + (cy - y) * 1e-3]
        expect(zonasEn(año).some((z) => puntoEnPoligono(adentro, z))).toBe(true)
      }
    }
  })

  test('desde la puerta se sale a la plaza por suelo de tierra, que llega a la calle del este', () => {
    for (const año of [1772, 1843]) {
      for (let a = -1; a > -73; a -= 4) expect(sueloEn(año, a, -3.1)).toBe(true)
      expect(sueloEn(año, -40, 18)).toBe(true)
    }
  })

  test('la plaza de tierra ocupa el cuadro de la plaza de 1889 y cede cuando esta nace', () => {
    const cuadro = rectanguloPx(MARCO_PASTORA, CUADRO_PASTORA.ancho, CUADRO_PASTORA.fondo)
    const metros = ([x, y]) => {
      const n = Math.hypot(...pastora.eje), [ux, uy] = pastora.eje.map((v) => v / n)
      const [dx, dy] = [(x - pastora.x) * METRO, (y - pastora.y) * METRO]
      return [dx * ux + dy * uy, -dx * uy + dy * ux]
    }
    const [ca, cb] = [0, 1].map((k) => cuadro.map(metros).reduce((s, v) => s + v[k], 0) / 4)
    for (const año of [1772, 1843]) expect(sueloEn(año, ca, cb + 0.1)).toBe(true)
    expect(sueloEn(1889, ca, cb + 0.1)).toBe(false)
  })

  test('ninguna casa genérica queda entre la fachada y la plaza (las dos que tapaban las puertas)', () => {
    const casa = rectanguloPx(pastora, 4, 6, -8, 0)
    for (const año of [1772, 1843, 1889, 1911, 1936, 1946]) {
      expect(zonasEn(año).some((z) => compartenArea(casa, z))).toBe(true)
    }
  })

  test('la fuente y la ficha dicen lo mismo que se ve, con enlace', () => {
    expect(pastora.fuente).toMatch(/https:\/\/search\.smb\.museum\/object\/obj-1401080/)
    expect(pastora.fuente).toMatch(/https:\/\/laprensadelara\.com\//)
    const { textos, dudas } = FICHAS_NORTE['la-pastora']
    const texto = (e) => textos.filter(([desde]) => desde <= e).at(-1)[1]
    expect(texto(1)).toMatch(/tres naves/)
    expect(texto(1)).not.toMatch(/dos torres/)
    expect(texto(2)).toMatch(/Bellermann/)
    expect(texto(3)).toMatch(/dos torres/)
    expect(dudas).toMatch(/medidas/)
  })

  test('los pasos de datos que leen su planta se rehacen si cambia su archivo', () => {
    for (const id of ['vectorizar', 'epocas']) {
      expect(PASOS.find((p) => p.id === id).codigo).toContain('src/hitos/datos/la-pastora.js')
    }
  })
})
