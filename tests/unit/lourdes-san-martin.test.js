import { describe, test, expect } from 'vitest'
import { lourdesSanMartin, MARCO, NAVES, RESERVA, TORRES, ALTO_M } from '../../src/hitos/datos/lourdes-san-martin.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)

// Lo leído en el plano DCN de 1936 (docs/lourdes-san-martin-georreferencia.json), en píxeles del mosaico.
const FACHADA_1936_PX = { norte: [5711, 8786], sur: [5711, 8826] }
const ESCALINATA_1936_PX = { desde: 5711, hasta: 5734 }
// El nodo de OpenStreetMap de la iglesia de hoy, transformado con tools/geo/geo1936.py (ODbL 1.0).
const OSM_PX = [5695.8, 8804.6]

const [ux, uy] = MARCO.eje
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}
const zonas = () => zonasDeSupresion([lourdesSanMartin])
const reservadoEn = (punto, epoca) => zonas().some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))

describe('la capilla de Palo Grande (Lourdes de San Martín) está en el mapa en 1936 y 1946 (#341)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'lourdes-san-martin')).toEqual([lourdesSanMartin])
    expect(validarHitos([lourdesSanMartin], PLANO)).toEqual([])
  })

  test('el eje entra en la nave hacia el oeste: la fachada mira a la plaza Italia, al este', () => {
    expect(MARCO.eje[0]).toBeLessThan(0)
    expect(Math.hypot(...MARCO.eje)).toBeCloseTo(1, 3)
    const [fondo] = aPixeles(NAVES.largo, 0)
    expect(fondo).toBeLessThan(MARCO.x) // el fondo de la nave queda al oeste de la fachada
  })

  test('la fachada cae en el medio del muro este leído en el plano de 1936', () => {
    const medio = [(FACHADA_1936_PX.norte[0] + FACHADA_1936_PX.sur[0]) / 2, (FACHADA_1936_PX.norte[1] + FACHADA_1936_PX.sur[1]) / 2]
    expect(metros(medio, [MARCO.x, MARCO.y])).toBeLessThan(1.5)
    expect(metros(FACHADA_1936_PX.norte, FACHADA_1936_PX.sur)).toBe(20) // el ancho del solar, no el de las naves
    expect(NAVES.ancho).toBeLessThan(20)
  })

  test('el punto de OpenStreetMap de la iglesia de hoy cae dentro de la nave', () => {
    const conPlanta = hitosConPlanta().filter((h) => h.id === 'lourdes-san-martin')
    expect(conPlanta).toHaveLength(1)
    expect(conPlanta[0].planta.some((p) => puntoEnPoligono(OSM_PX, p))).toBe(true)
  })

  test('la escalinata del atrio queda reservada pero no se modela', () => {
    const atrio = aPixeles(-(ESCALINATA_1936_PX.hasta - ESCALINATA_1936_PX.desde) * PLANO.metro / 2, 0)
    expect(reservadoEn(atrio, 5)).toBe(true)
    const conPlanta = hitosConPlanta().filter((h) => h.id === 'lourdes-san-martin')
    expect(conPlanta[0].planta.some((p) => puntoEnPoligono(atrio, p))).toBe(false)
  })

  test('no hay geometría antes de 1936 y sí en 1936 y 1946', () => {
    expect([lourdesSanMartin.nace, lourdesSanMartin.muere]).toEqual([5, 0])
    for (const epoca of [1, 2, 3, 4]) expect(alturasEn('lourdes-san-martin', epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [5, 6]) expect(alturasEn('lourdes-san-martin', epoca).length, `época ${epoca}`).toBeGreaterThan(0)
    expect(reservadoEn(aPixeles(RESERVA.centro, 0), 4)).toBe(false)
    expect(reservadoEn(aPixeles(RESERVA.centro, 0), 5)).toBe(true)
  })

  test('las dos torres con aguja suben por encima de la nave', () => {
    const cima = Math.max(...alturasEn('lourdes-san-martin', 5))
    expect(cima).toBeGreaterThan(ALTO_M)
    expect(cima).toBeGreaterThanOrEqual(TORRES.alto + TORRES.altoCampanas)
    const torres = lourdesSanMartin.partes[0].torres
    expect(torres.n).toBe(2)
    expect(torres.remate.tipo).toBe('aguja') // IAM: «dos torres con balaústres […] agujas y un pináculo»
    expect(2 * torres.lado).toBeLessThan(NAVES.ancho) // van sobre las naves laterales, dentro del contorno
  })

  test('la marca toma el lugar del hito y nace en 1936', () => {
    const marca = MARCAS.find((m) => m.id === 'lourdes-san-martin')
    expect(marca.hito).toBe('lourdes-san-martin')
    expect(marca.x).toBeUndefined()
    const [normalizada] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(normalizada.px).toBeCloseTo(MARCO.x, 1)
    expect(normalizada.nace).toBe(5)
    // no se confunde con la capilla de Lourdes de El Calvario (#251)
    expect(MARCAS.filter((m) => m.id === 'capilla-lourdes')).toHaveLength(1)
  })

  test('la ficha cuenta la obra del centavo y marca lo que no está probado', () => {
    const ficha = FICHAS['lourdes-san-martin']
    expect(ficha.textos.map(([e]) => e)).toEqual([5])
    expect(ficha.textos[0][1]).toMatch(/1922/)
    expect(ficha.dudas).toMatch(/marzo/)
  })
})
