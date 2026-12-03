import { describe, test, expect } from 'vitest'
import { corazonDeJesus, MARCO, CAPILLA, TEMPLO, RESERVA, ALTO_CAPILLA_M, ALTO_TEMPLO_M } from '../../src/hitos/datos/corazon-de-jesus.js'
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

// La esquina con nombre del cruce, de tools/geo/esquinas/1936-esquinas.json («Corazón de Jesús», verificada).
const ESQUINA_PX = [10038, 7459]
// Lo leído en los planos (docs/corazon-de-jesus-georreferencia.json), en píxeles del mosaico de 1936.
const CONTORNO_1936_PX = { noroeste: [10064, 7414], suroeste: [10058, 7457] }
const RECUADRO_1911_PX = { oeste: 10068, norte: 7419, sur: 7458 }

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
const zonas = () => zonasDeSupresion([corazonDeJesus])
const reservadoEn = (punto, epoca) => zonas().some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))

describe('la iglesia del Corazón de Jesús está en el mapa desde 1889 (#337)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'corazon-de-jesus')).toEqual([corazonDeJesus])
    expect(validarHitos([corazonDeJesus], PLANO)).toEqual([])
  })

  test('el origen está en el ángulo noreste de la esquina Corazón de Jesús', () => {
    const [ex, ey] = ESQUINA_PX
    expect(MARCO.x).toBeGreaterThan(ex) // al este
    expect(MARCO.y).toBeLessThan(ey) // al norte
    expect(metros(ESQUINA_PX, [MARCO.x, MARCO.y])).toBeLessThan(25)
  })

  test('la fachada cae sobre la línea oeste que leí en el plano de 1936', () => {
    // el pie de la fachada es el medio del muro oeste: entre sus dos esquinas leídas
    const medio = [(CONTORNO_1936_PX.noroeste[0] + CONTORNO_1936_PX.suroeste[0]) / 2,
      (CONTORNO_1936_PX.noroeste[1] + CONTORNO_1936_PX.suroeste[1]) / 2]
    expect(metros(medio, [MARCO.x, MARCO.y])).toBeLessThan(1.5)
    // y el muro oeste leído mide lo que el modelo le da de ancho, con 2 m de tolerancia de lectura
    expect(metros(CONTORNO_1936_PX.noroeste, CONTORNO_1936_PX.suroeste)).toBeCloseTo(TEMPLO.ancho, 0)
  })

  test('la planta de 1911 es el recuadro rojo (13) de Razetti y la de 1936, el contorno del plano', () => {
    expect(CAPILLA.largo).toBeLessThan(TEMPLO.largo) // las naves de 1918-1923 alargan el templo
    expect(CAPILLA.ancho).toBeLessThan(TEMPLO.ancho)
    const [frenteCapilla] = aPixeles(0, 0)
    expect(Math.abs(frenteCapilla - RECUADRO_1911_PX.oeste) * PLANO.metro).toBeLessThan(5)
    expect((RECUADRO_1911_PX.sur - RECUADRO_1911_PX.norte) * PLANO.metro).toBeCloseTo(CAPILLA.ancho, 0)
  })

  test('la capilla está desde 1889 y la ampliación entra aparte, desde 1936', () => {
    const conPlanta = hitosConPlanta().filter((h) => h.id === 'corazon-de-jesus')
    expect(conPlanta).toHaveLength(2)
    expect(conPlanta.map((h) => [h.nace, h.muere])).toEqual([[3, 0], [5, 0]])
    for (const h of conPlanta) expect(h.planta.length).toBeGreaterThan(0)
    // las dos partes suman el contorno de 1936 sin repetir la capilla: 53 × 21,5 m
    const area = (p) => Math.abs(p.reduce((s, [x, y], i) => {
      const [x1, y1] = p[(i + 1) % p.length]
      return s + x * y1 - x1 * y
    }, 0)) / 2 * PLANO.metro ** 2
    const total = conPlanta.flatMap((h) => h.planta).reduce((s, p) => s + area(p), 0)
    expect(total).toBeCloseTo(TEMPLO.largo * TEMPLO.ancho, 1)
  })

  test('no hay geometría antes de 1889 y sí de 1889 en adelante', () => {
    expect([corazonDeJesus.nace, corazonDeJesus.muere]).toEqual([3, 0])
    for (const epoca of [1, 2]) expect(alturasEn('corazon-de-jesus', epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [3, 4, 5, 6]) expect(alturasEn('corazon-de-jesus', epoca).length, `época ${epoca}`).toBeGreaterThan(0)
  })

  test('el templo de 1936 es más alto que la capilla de 1889 y 1911', () => {
    const capilla = Math.max(...alturasEn('corazon-de-jesus', 4))
    const templo = Math.max(...alturasEn('corazon-de-jesus', 5))
    expect(templo).toBeGreaterThan(capilla)
    expect(capilla).toBeLessThanOrEqual(ALTO_CAPILLA_M + 6) // el tejado de la nave, nada más
    expect(templo).toBeLessThanOrEqual(ALTO_TEMPLO_M + 8)
  })

  test('en 1889 la capilla va sin fachada: el plano de Mestre la dibuja antes de la inauguración de 1892', () => {
    const obras = corazonDeJesus.partes.find((p) => p.nace === 3)
    expect(obras.fachada).toBe('ninguna')
    const capilla = corazonDeJesus.partes.find((p) => p.nace === 4)
    expect(capilla.fachada).toBe('neogotica')
  })

  test('la reserva cubre el solar en todas sus épocas y deja libre la calle de la esquina', () => {
    const dentro = aPixeles(RESERVA.largo / 2, 0)
    const enLaCalle = aPixeles(-8, 0) // ocho metros delante de la fachada, en la calle
    for (const epoca of [3, 4, 5, 6]) {
      expect(reservadoEn(dentro, epoca), `época ${epoca}`).toBe(true)
      expect(reservadoEn(enLaCalle, epoca), `época ${epoca}`).toBe(false)
    }
    expect(reservadoEn(dentro, 2)).toBe(false)
  })

  test('la marca toma el lugar del hito y cambia de nombre con la obra', () => {
    const marca = MARCAS.find((m) => m.id === 'corazon-de-jesus')
    expect(marca.hito).toBe('corazon-de-jesus')
    expect(marca.x).toBeUndefined()
    const [normalizada] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(normalizada.px).toBeCloseTo(MARCO.x, 1)
    expect(marca.nombres.map(([e]) => e)).toEqual([3, 4, 5])
    expect(marca.nombres[0][1]).toMatch(/obras/)
  })

  test('la ficha cuenta las tres etapas con su fuente', () => {
    const ficha = FICHAS['corazon-de-jesus']
    expect(ficha.textos.map(([e]) => e)).toEqual([3, 4, 5])
    expect(ficha.dudas).toBeTruthy()
    expect(ficha.textos.some(([, t]) => t.includes('1892'))).toBe(true)
    expect(ficha.textos.some(([, t]) => t.includes('1923'))).toBe(true)
  })
})
