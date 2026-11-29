import { readFileSync } from 'node:fs'
import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const ID = 'colegio-la-salle-tienda-honda'
// Las dos esquinas del tramo que da la dirección publicada. Santa Bárbara va rotulada y verificada en
// tools/geo/esquinas/1936-esquinas.json; Tienda Honda es el cruce que el diccionario trae sin nombre porque
// su rótulo cae en la costura entre las dos hojas del plano DCN (docs/colegio-la-salle-integracion.md).
const TIENDA_HONDA = [9244.3, 5976.0]
const SANTA_BARBARA = [9505.0, 6019.0]
const GEO = JSON.parse(readFileSync(new URL('../../docs/colegio-la-salle-georreferencia.json', import.meta.url), 'utf8'))

const marca = () => MARCAS.find((m) => m.id === ID)
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
function alSegmento(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
  return metros(p, [a[0] + t * dx, a[1] + t * dy])
}

describe('el Colegio La Salle de Tienda Honda se marca, pero no se modela (#358)', () => {
  test('no hay hito: sin altura publicada y sin figura rotulada, no se dibuja volumen', () => {
    expect(HITOS.filter((h) => h.id === ID)).toEqual([])
    expect(marca().hito).toBeUndefined()
    expect(marca().alto).toBeUndefined()
  })

  test('la marca nace en 1936, no muere, y pasa la validación', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca().nace).toBe(5)
    expect(marca().muere ?? 0).toBe(0)
    const normal = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).filter((m) => m.id === ID)
    expect(normal).toHaveLength(1)
    expect(normal[0].nombres.map((n) => n.nombre)).toEqual(['Colegio La Salle de Tienda Honda'])
    expect(normal[0].hito).toBeNull()
  })

  test('cae en el frente norte de la cuadra entre Tienda Honda y Santa Bárbara', () => {
    const p = [marca().x, marca().y]
    expect(alSegmento(p, TIENDA_HONDA, SANTA_BARBARA)).toBeLessThan(20)
    for (const esquina of [TIENDA_HONDA, SANTA_BARBARA]) expect(metros(p, esquina)).toBeLessThan(90)
    // al norte del eje de la calle (en el mosaico, el norte es la y que baja)
    expect(p[1]).toBeLessThan((TIENDA_HONDA[1] + SANTA_BARBARA[1]) / 2)
  })

  test('el punto sale solo de la dirección y aun así cae dentro de la figura candidata del plano', () => {
    const [x0, y0, x1, y1] = GEO.figura_candidata.recuadro_px
    const p = [marca().x, marca().y]
    expect(p[0], 'x dentro del recuadro').toBeGreaterThanOrEqual(x0)
    expect(p[0]).toBeLessThanOrEqual(x1)
    expect(p[1], 'y dentro del recuadro').toBeGreaterThanOrEqual(y0)
    expect(p[1]).toBeLessThanOrEqual(y1)
    // y la georreferencia declara por qué esa figura NO se modela
    expect(GEO.figura_candidata.por_que_NO_se_modela).toMatch(/no la rotula/)
    expect(GEO.marca_px).toEqual(p)
  })

  test('la fuente cita la página y la ficha declara, en su texto visible, lo que falta', () => {
    const m = marca()
    expect(m.fuente).toContain('fundaayc.com/2022/05/10/1926-colegio-la-salle-de-tienda-honda')
    expect(m.fuente).toContain('Tienda Honda y Santa Bárbara')
    expect(m.dudas).toMatch(/Sin volumen/)
    expect(m.dudas).toMatch(/65 m/)
    expect(m.dudas).toMatch(/Quebrada Honda/) // la errata de la fuente queda declarada

    const ficha = FICHAS[ID]
    const texto1936 = ficha.textos.find(([desde]) => desde === 5)[1]
    expect(texto1936).toContain('Hermano Juan')
    expect(texto1936).toContain('planta de colegio en U')
    expect(texto1936).toContain('Altagracia')
    expect(texto1936).toMatch(/no la rotula/)
    expect(texto1936).toMatch(/65 m/)
    expect(ficha.textos.find(([desde]) => desde === 6)).toBeDefined()
    expect(ficha.dudas).toMatch(/costura/)
  })
})
