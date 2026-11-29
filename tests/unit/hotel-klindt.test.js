import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
// Las dos esquinas del frente norte de la Plaza Bolívar, como las rotula el plano DCN de 1936
// (tools/geo/esquinas/1936-esquinas.json), y el recuadro rayado del Palacio de la Gobernación, al oeste.
const PRINCIPAL = [8880.0, 6719.0]
const LA_TORRE = [9088.0, 6754.0]
const GOBERNACION_ESTE_PX = 8975 // el borde este del rayado de 1936, leído en el mosaico
const PLAZA = [8968.2, 6839]

const marca = () => MARCAS.find((m) => m.id === 'hotel-klindt')
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
/** Distancia en metros del punto p al segmento a–b (el frente de la cuadra). */
function alSegmento(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
  return metros(p, [a[0] + t * dx, a[1] + t * dy])
}

describe('el Hotel Klindt se marca, pero no se modela (#373)', () => {
  test('no hay hito: ningún plano del catálogo dibuja su huella', () => {
    expect(HITOS.filter((h) => h.id === 'hotel-klindt')).toEqual([])
    expect(marca().hito).toBeUndefined()
    expect(marca().alto).toBeUndefined()
  })

  test('la marca nace en 1911 —no en 1889— y pasa la validación', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca().nace).toBe(4)
    expect(marca().muere ?? 0).toBe(0)
    const normal = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find((m) => m.id === 'hotel-klindt')
    expect(normal.hito).toBeNull()
    expect(vivaEn(normal, 3)).toBe(false)
    for (const epoca of [4, 5, 6]) expect(vivaEn(normal, epoca)).toBe(true)
  })

  test('en 1911 es el Hotel Klindt y en 1936 y 1946, el Edificio Washington', () => {
    const normal = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find((m) => m.id === 'hotel-klindt')
    expect(nombreEn(normal, 4).nombre).toBe('Hotel Klindt')
    expect(nombreEn(normal, 5).nombre).toBe('Edificio Washington')
    expect(nombreEn(normal, 6).nombre).toBe('Edificio Washington')
  })

  test('cae en el frente norte de la plaza, del lado de La Torre y al este de la Gobernación', () => {
    const p = [marca().x, marca().y]
    // sobre el frente norte de la plaza, a menos de 20 m del eje de la calle entre las dos esquinas
    expect(alSegmento(p, PRINCIPAL, LA_TORRE)).toBeLessThan(20)
    // en la mitad de La Torre, no en la de Principal
    expect(metros(p, LA_TORRE)).toBeLessThan(metros(p, PRINCIPAL))
    // al este del recuadro rayado de la Gobernación: no lo pisa
    expect(p[0]).toBeGreaterThan(GOBERNACION_ESTE_PX)
    // al norte de la plaza, nunca dentro de ella
    expect(p[1]).toBeLessThan(PLAZA[1] - 80)
  })

  test('la fuente cita las páginas y las dudas declaran lo que falta, en el texto visible', () => {
    const m = marca()
    expect(m.fuente).toContain('fundaayc.com/2025/07/21/1906-cierra-sus-puertas-el-gran-hotel-venezuela')
    expect(m.fuente).toContain('venelib-antao.blogspot.com/2013/02/el-gran-hotel-klindt-caracas')
    expect(m.dudas).toMatch(/Sin huella/)
    expect(m.dudas).toMatch(/1957/)
    expect(m.dudas).toMatch(/1967/)

    const ficha = FICHAS['hotel-klindt']
    expect(ficha.textos.map(([desde]) => desde)).toEqual([4, 5, 6])
    const texto = (epoca) => ficha.textos.find(([desde]) => desde === epoca)[1]
    expect(texto(4)).toContain('tres pisos')
    expect(texto(4)).toMatch(/ningún plano del repo dibuja su huella/)
    expect(texto(4)).toContain('1920')
    expect(texto(5)).toContain('Edificio Washington')
    expect(texto(6)).toMatch(/1957/)
    expect(ficha.dudas).toMatch(/1899|finales del siglo XIX/)
    expect(ficha.hoy).toMatch(/estacionamiento|vacío|solar/)
  })
})

describe('la nota del cartel no rompe los selectores de los E2E (#373)', () => {
  // El cartel de una marca es <b>nombre</b><i>nota</i> dentro de un .tag (src/marcas-capa.js), así que la
  // nota entra en los locators por texto de los E2E: repetir el nombre de otra marca rompe tandas enteras.
  const NOMBRES_BUSCADOS_EN_E2E = ['Capitolio', 'Plaza Bolívar', 'Plaza Mayor', 'Casa de los Bolívar',
    'Convento de San Jacinto', 'Convento de La Merced', 'Arco de la Federación', 'Cuartel Veterano',
    'Cementerio General del Sur', 'Hotel Majestic', 'Iglesia y plaza de San Pablo', 'Candelaria',
    'Teatro Ayacucho', 'Colegio La Salle']

  test('ni los nombres ni las notas del Hotel Klindt nombran a otra marca que los E2E localicen por texto', () => {
    const { nota, nombres } = marca()
    const propios = (nombres ?? []).map(([, n]) => n).join(' ')
    const cartel = `${propios} ${(nombres ?? []).map(([, , n]) => n ?? '').join(' ')} ${nota ?? ''}`
    for (const buscado of NOMBRES_BUSCADOS_EN_E2E) {
      if (propios.includes(buscado)) continue
      expect(cartel, `el cartel nombra «${buscado}»`).not.toContain(buscado)
    }
  })
})
