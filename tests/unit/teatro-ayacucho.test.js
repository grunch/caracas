import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
// Las dos esquinas del tramo de Avenida Sur 4 que da la dirección publicada, como las rotula el plano DCN de
// 1936 (tools/geo/esquinas/1936-esquinas.json), y el lado oeste de la manzana del Capitolio, enfrente.
const PADRE_SIERRA = [8581.6, 6865.4]
const LA_BOLSA = [8518.0, 7127.0]
const CAPITOLIO_NO = [8590.6, 6875.2]
const CAPITOLIO_SO = [8531.5, 7118.4]

const marca = () => MARCAS.find((m) => m.id === 'teatro-ayacucho')
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
/** Distancia en metros del punto p al segmento a–b (el frente de la cuadra). */
function alSegmento(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
  return metros(p, [a[0] + t * dx, a[1] + t * dy])
}

describe('el Teatro Ayacucho se marca, pero no se modela (#374)', () => {
  test('no hay hito: ninguna fuente da la huella, así que no se dibuja volumen', () => {
    expect(HITOS.filter((h) => h.id === 'teatro-ayacucho')).toEqual([])
    expect(marca().hito).toBeUndefined()
    expect(marca().alto).toBeUndefined()
  })

  test('la marca nace en 1936, no muere, y pasa la validación', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca().nace).toBe(5)
    expect(marca().muere ?? 0).toBe(0)
    const normal = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).filter((m) => m.id === 'teatro-ayacucho')
    expect(normal).toHaveLength(1)
    expect(normal[0].nombres.map((n) => n.nombre)).toEqual(['Teatro Ayacucho'])
    expect(normal[0].hito).toBeNull()
  })

  test('cae en el tramo de Avenida Sur 4 que dan las fuentes, del lado de enfrente del Capitolio', () => {
    const p = [marca().x, marca().y]
    // dentro del tramo, a menos de 20 m del eje de la calle entre las dos esquinas
    expect(alSegmento(p, PADRE_SIERRA, LA_BOLSA)).toBeLessThan(20)
    // y al oeste de la manzana del Capitolio: más lejos de su lado oeste que el eje de la calle
    expect(alSegmento(p, CAPITOLIO_NO, CAPITOLIO_SO)).toBeGreaterThan(10)
    // no se sale del tramo por ninguna punta
    for (const esquina of [PADRE_SIERRA, LA_BOLSA]) expect(metros(p, esquina)).toBeLessThan(90)
  })

  test('la fuente cita las dos páginas y la ficha declara lo que falta, en su texto visible', () => {
    const m = marca()
    expect(m.fuente).toContain('guiaccs.com/obras/teatro-ayacucho')
    expect(m.fuente).toContain('fundaayc.com/2014/05/05/1926-inauguracion-del-teatro-ayacucho')
    // el error de ubicación y la falta de huella van dichos en las dudas de la marca
    expect(m.dudas).toMatch(/Sin huella/)
    expect(m.dudas).toMatch(/60 m/)

    const ficha = FICHAS['teatro-ayacucho']
    const texto1936 = ficha.textos.find(([desde]) => desde === 5)[1]
    expect(texto1936).toContain('Chataing')
    expect(texto1936).toContain('1925')
    expect(texto1936).toMatch(/ningún plano del repo dibuja su huella/)
    expect(texto1936).toMatch(/60 m/)
    // el aforo en discordia va en el texto visible, con las dos cifras y sin elegir
    expect(texto1936).toContain('1600')
    expect(texto1936).toContain('mil 300')
    expect(ficha.textos.find(([desde]) => desde === 6)).toBeDefined()
    expect(ficha.hoy).toMatch(/centro comercial/)
    expect(ficha.dudas).toMatch(/1926/)
  })
})

describe('la nota del cartel no rompe los selectores de los E2E (#374)', () => {
  // El cartel de una marca es <b>nombre</b><i>nota</i> dentro de un .tag (src/marcas-capa.js), así que la
  // nota entra en los locators por texto. Varios E2E buscan `.tag` con hasText: si una nota repite el nombre
  // de otra marca, el locator deja de ser único y el test revienta por «strict mode violation».
  const NOMBRES_BUSCADOS_EN_E2E = ['Capitolio', 'Plaza Bolívar', 'Plaza Mayor', 'Casa de los Bolívar',
    'Convento de San Jacinto', 'Convento de La Merced', 'Arco de la Federación', 'Cuartel Veterano',
    'Cementerio General del Sur', 'Hotel Majestic', 'Iglesia y plaza de San Pablo']

  test('la nota del Teatro Ayacucho no nombra a ninguna otra marca que los E2E localicen por texto', () => {
    const { nota, nombre } = marca()
    for (const buscado of NOMBRES_BUSCADOS_EN_E2E) {
      if (nombre.includes(buscado)) continue
      expect(`${nombre} ${nota}`, `la nota nombra «${buscado}»`).not.toContain(buscado)
    }
  })
})
