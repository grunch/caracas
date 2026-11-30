/**
 * La Escuela de Música como hito (#267, y el límite R9 que el #444 registró): que la planta sea la que
 * el plano DCN de 1936 dibuja, que el rótulo caiga encima, que el alzado no diga más de lo que dicen las
 * fuentes y que la manzana se conserve, porque el edificio es chico y va dentro (R13).
 *
 * Las zonas de supresión se miden con TODOS los hitos juntos (`zonasDeSupresion(HITOS)`), que es como
 * corre el visor; medir uno solo da cifras que no son las del mapa.
 */
import { readFileSync } from 'node:fs'
import { describe, test, expect } from 'vitest'
import { escuelaMusica, ESCUELA_MUSICA } from '../../src/hitos/datos/escuela-musica.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
const dossier = JSON.parse(readFileSync(new URL('../../docs/escuela-musica-georreferencia.json', import.meta.url), 'utf8'))
const leido = dossier['escuela-musica']
const EPOCA_1936 = 5
const EPOCA_1946 = 6

const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const zonas = zonasDeSupresion(HITOS).filter((z) => z.desde <= EPOCA_1936 && (!z.hasta || z.hasta > EPOCA_1936))
const reservado = (punto) => zonas.some((z) => puntoEnPoligono(punto, z.poligono))

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const alturas = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) alturas.push(datos.posiciones[i * 3 + 1])
  }
  return alturas
}

describe('la Escuela de Música es un hito desde 1936 (#267)', () => {
  test('los hitos y las marcas del mapa siguen siendo válidos con el edificio puesto', () => {
    expect(validarHitos(HITOS, PLANO)).toEqual([])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(hitosConPlanta().map((h) => h.id)).toContain('escuela-musica')
  })

  test('la planta es el recuadro rayado del plano de 1936: cada esquina, a menos de 2 m de la leída', () => {
    // Arrange
    const esquinas = leido.edificio_rayado_1936_px.esquinas
    // Act
    const planta = escuelaMusica.planta[0]
    // Assert
    expect(planta).toHaveLength(4)
    for (const v of esquinas) {
      const cerca = Math.min(...planta.map((p) => metros(p, v)))
      expect(cerca, `esquina leída ${v}`).toBeLessThan(2)
    }
  })

  test('mide 23,5 × 31,5 m, el rectángulo medio de los cuatro lados leídos', () => {
    const { norte, este, sur, oeste } = leido.edificio_rayado_1936_px.lados_m
    expect(ESCUELA_MUSICA.ancho).toBeCloseTo((norte + sur) / 2, 0)
    expect(ESCUELA_MUSICA.fondo).toBeCloseTo((este + oeste) / 2, 0)
  })

  test('el edificio cae dentro de la cuadra de la Santa Capilla, la del Palacio de la Gobernación', () => {
    const manzana = leido.manzana_del_mapa.limite_px
    // el lado norte del recuadro leído sobresale unos 0,7 m de la línea de fachada: el modelo se apoya en ella
    for (const v of escuelaMusica.planta[0]) expect(puntoEnPoligono(v, manzana), `${v}`).toBe(true)
    expect(leido.manzana_del_mapa.id).toBe('U1772-0081')
  })

  test('R13: el edificio es chico (6 % de su manzana), así que la manzana se conserva y va dentro', () => {
    const area = leido.edificio_rayado_1936_px.area_m2 / leido.manzana_del_mapa.area_m2
    expect(area).toBeLessThan(0.5) // «ocupa buena parte» de specs/13, R13
  })

  test('el rótulo cae sobre el edificio, que es lo que pedía R9: antes caía fuera', () => {
    // Arrange
    const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    const marca = marcas.find((m) => m.id === 'escuela-musica')
    // Act
    const dentro = puntoEnPoligono([marca.px, marca.py], escuelaMusica.planta[0])
    // Assert
    expect(marca.hito).toBe('escuela-musica')
    expect(dentro).toBe(true)
    expect(puntoEnPoligono(leido.marca_antes_px, escuelaMusica.planta[0])).toBe(false)
    expect(reservado([marca.px, marca.py])).toBe(true)
  })

  test('los dos cuerpos se reparten el fondo sin pisarse: 23 m a dos plantas y 8,5 m a una', () => {
    // Arrange
    const cuerpos = escuelaMusica.partes.filter((p) => p.tipo === 'cuerpo')
    // Act
    const tramos = cuerpos.map(({ b, ancho }) => [b - ancho / 2, b + ancho / 2]).toSorted((p, q) => p[0] - q[0])
    // Assert: empiezan en el frente, terminan en el fondo y se tocan sin solaparse
    expect(cuerpos).toHaveLength(2)
    expect(tramos[0][0]).toBeCloseTo(-ESCUELA_MUSICA.fondo / 2, 6)
    expect(tramos.at(-1)[1]).toBeCloseTo(ESCUELA_MUSICA.fondo / 2, 6)
    expect(tramos[1][0]).toBeCloseTo(tramos[0][1], 6)
    // el de atrás es el de una sola planta
    expect(cuerpos.find((c) => c.ancho === ESCUELA_MUSICA.fondo - ESCUELA_MUSICA.fondoDelantero).alto)
      .toBeCloseTo(ESCUELA_MUSICA.altoPiso, 6)
  })

  test('el alzado no dice más que las fuentes: dos plantas, y el alto por planta declarado como proporción', () => {
    expect(ESCUELA_MUSICA.niveles).toBe(2)
    const alturas = alturasEn('escuela-musica', EPOCA_1936)
    expect(alturas.length).toBeGreaterThan(0)
    const alto = Math.max(...alturas)
    // el cuerpo de dos plantas, más el frontón del pórtico: nada que llegue a un tercer piso
    expect(alto).toBeGreaterThan(ESCUELA_MUSICA.niveles * ESCUELA_MUSICA.altoPiso)
    expect(alto).toBeLessThan(ESCUELA_MUSICA.niveles * ESCUELA_MUSICA.altoPiso + 4)
    expect(escuelaMusica.verificar.join(' ')).toMatch(/proporción/)
  })

  test('vive en 1936 y en 1946, y no antes: el plano que lo dibuja es el de 1936', () => {
    expect(escuelaMusica.nace).toBe(EPOCA_1936)
    expect(escuelaMusica.muere).toBe(0)
    expect(alturasEn('escuela-musica', EPOCA_1936 - 1)).toHaveLength(0)
    expect(alturasEn('escuela-musica', EPOCA_1946).length).toBeGreaterThan(0)
  })

  test('la ficha y la marca citan la sede de 1887, la obra de Chataing de 1904 y las dos plantas', () => {
    const marca = MARCAS.find((m) => m.id === 'escuela-musica')
    expect(marca.fuente).toMatch(/1887/)
    expect(marca.fuente).toMatch(/Chataing/)
    expect(FICHAS['escuela-musica']).toBeDefined()
    const ficha = JSON.stringify(FICHAS['escuela-musica'])
    expect(ficha).toMatch(/1887/)
    expect(ficha).toMatch(/dos plantas/)
  })

  test('lo que no está probado queda en verificar: la altura en metros y la fachada restituida en 1951', () => {
    const texto = escuelaMusica.verificar.join(' ')
    expect(texto).toMatch(/Alturas sin fuente/)
    expect(texto).toMatch(/Calvani/)
    expect(texto).toMatch(/1951/)
    // la lectura vieja de 28 × 35 m queda corregida y dicho por qué
    expect(texto).toMatch(/28 × 35 m/)
  })
})
