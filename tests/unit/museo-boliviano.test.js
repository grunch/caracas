import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { gobernacion } from '../../src/hitos/datos/civiles-1935.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
// Las dos esquinas del frente norte de la Plaza Bolívar, como las rotula el plano DCN de 1936
// (tools/geo/esquinas/1936-esquinas.json).
const PRINCIPAL = [8880.0, 6719.0]
const LA_TORRE = [9088.0, 6754.0]

const marca = () => MARCAS.find((m) => m.id === 'museo-boliviano')
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
/** Distancia en metros del punto p al segmento a–b (el frente de la cuadra). */
function alSegmento(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
  return metros(p, [a[0] + t * dx, a[1] + t * dy])
}

describe('el Museo Boliviano se marca, pero no se modela (#367)', () => {
  test('no hay hito: ningún plano separa su huella de la del edificio vecino', () => {
    expect(HITOS.filter((m) => m.id === 'museo-boliviano')).toEqual([])
    expect(marca().hito).toBeUndefined()
    expect(marca().alto).toBeUndefined()
  })

  test('la marca nace en 1911, no muere en el mapa y pasa la validación', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca().nace).toBe(4)
    expect(marca().muere ?? 0).toBe(0)
    const normal = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find((m) => m.id === 'museo-boliviano')
    expect(normal.hito).toBeNull()
    expect(vivaEn(normal, 3)).toBe(false)
    for (const epoca of [4, 5, 6]) expect(vivaEn(normal, epoca)).toBe(true)
    // el museo sigue aquí en marzo de 1936 y se muda a Pajaritos el 19 de abril (#368)
    for (const epoca of [4, 5]) expect(nombreEn(normal, epoca).nombre).toBe('Museo Boliviano')
    expect(nombreEn(normal, 6).nombre).toBe('Antiguo Museo Boliviano')
  })

  test('cae en el frente norte de la plaza y no pisa el solar del Palacio de la Gobernación (#260)', () => {
    const p = [marca().x, marca().y]
    expect(alSegmento(p, PRINCIPAL, LA_TORRE)).toBeLessThan(20)
    // del lado de Principal, como dicen las fuentes, pero fuera de la planta del palacio vecino
    expect(metros(p, PRINCIPAL)).toBeLessThan(metros(p, LA_TORRE))
    for (const poligono of gobernacion.planta) expect(puntoEnPoligono(p, poligono)).toBe(false)
    for (const poligono of gobernacion.suprime) expect(puntoEnPoligono(p, poligono)).toBe(false)
    // y al este de esa planta: el museo es el edificio vecino, no parte del palacio
    const esteDelPalacio = Math.max(...gobernacion.planta.flat().map(([x]) => x))
    expect(p[0]).toBeGreaterThan(esteDelPalacio)
  })

  test('la fuente cita las páginas y las dudas declaran lo que falta, en el texto visible', () => {
    const m = marca()
    expect(m.fuente).toContain('fundaayc.com/2016/06/05/1911-inauguracion-del-museo-boliviano')
    expect(m.fuente).toContain('fundaayc.com/2013/10/12')
    expect(m.dudas).toMatch(/Sin huella/)
    expect(m.dudas).toMatch(/1899/)
    expect(m.dudas).toMatch(/1910/)

    const ficha = FICHAS['museo-boliviano']
    expect(ficha.textos.map(([desde]) => desde)).toEqual([4, 5, 6])
    const texto = (epoca) => ficha.textos.find(([desde]) => desde === epoca)[1]
    expect(texto(4)).toContain('Chataing')
    expect(texto(4)).toContain('dos plantas')
    expect(texto(4)).toMatch(/n\.º 23/)
    expect(texto(4)).toMatch(/ningún plano del repo separa su huella/)
    expect(texto(5)).toMatch(/PALACIO DE LA GOBERNACION|Gobernación/)
    expect(texto(6)).toMatch(/Prefectura/)
    expect(ficha.dudas).toMatch(/1899/)
    expect(ficha.dudas).toMatch(/sin verificar|no se pudo verificar/)
    expect(ficha.hoy).toMatch(/conserva/)
  })

  // #430 pedía no dar por hecha una salida del museo sin fuente. #368 encontró la fuente: la nota de 2018 de la
  // Fundación Arquitectura y Ciudad sobre la sede de Pajaritos, inaugurada el 19 de abril de 1936, llama a este
  // edificio «La vieja sede de la institución al norte de la Plaza Bolívar». Ahora se exige que la mudanza vaya
  // con esa fuente y con su fecha, y que lo que sigue sin fuente (el uso posterior) siga dicho como tal.
  test('la mudanza a Pajaritos va con su fuente y su fecha; el uso posterior sigue sin verificar (#430, #368)', () => {
    const ficha = FICHAS['museo-boliviano']
    const texto = (epoca) => ficha.textos.find(([desde]) => desde === epoca)[1]
    expect(marca().fuente).toContain('fundaayc.com/2018/03/20/1936-inauguracion-de-la-nueva-sede-del-museo-boliviano')
    // en marzo de 1936 el museo sigue aquí: la sede nueva se inaugura un mes después del plano
    expect(texto(5)).toMatch(/sigue aquí/)
    expect(texto(5)).toMatch(/19 de abril/)
    expect(texto(6)).toMatch(/ya no está aquí/)
    expect(texto(6)).toContain('La vieja sede de la institución al norte de la Plaza Bolívar')
    for (const t of [ficha.dudas, marca().dudas]) {
      expect(t).toMatch(/19 de abril de 1936/)
      expect(t).toMatch(/Prefectura/)
    }
    expect(ficha.dudas).toMatch(/uso tuvo después de la mudanza[^.]*sin verificar/)
    expect(marca().dudas).toMatch(/uso tuvo el edificio después de la mudanza no consta/)
  })
})

describe('la nota del cartel no rompe los selectores de los E2E (#367)', () => {
  // El cartel de una marca es <b>nombre</b><i>nota</i> dentro de un .tag (src/marcas-capa.js), así que la
  // nota entra en los locators por texto de los E2E: repetir el nombre de otra marca rompe tandas enteras.
  const NOMBRES_BUSCADOS_EN_E2E = ['Capitolio', 'Plaza Bolívar', 'Plaza Mayor', 'Casa de los Bolívar',
    'Convento de San Jacinto', 'Convento de La Merced', 'Arco de la Federación', 'Cuartel Veterano',
    'Cementerio General del Sur', 'Hotel Majestic', 'Iglesia y plaza de San Pablo', 'Candelaria',
    'Teatro Ayacucho', 'Colegio La Salle', 'Palacio de la Gobernación']

  test('el cartel del Museo Boliviano no nombra a ninguna otra marca que los E2E localicen por texto', () => {
    for (const [, nombre, nota] of marca().nombres) {
      for (const buscado of NOMBRES_BUSCADOS_EN_E2E) {
        if (nombre.includes(buscado)) continue
        expect(`${nombre} ${nota ?? ''}`, `el cartel nombra «${buscado}»`).not.toContain(buscado)
      }
    }
  })
})
