import { describe, test, expect } from 'vitest'
import { maternidadConcepcionPalacios as maternidad, CONTORNO_MATERNIDAD_PX, NIVELES_MATERNIDAD, ALTO_NIVEL_M, ALTO_MATERNIDAD_M } from '../../src/hitos/datos/maternidad.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { datosDeHitos } from '../../src/hitos-pedido.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
// Lo que no es del hito, en píxeles del mosaico (docs/maternidad-georreferencia.json)
const VECINOS_PX = {
  anexoOeste1936: [5285, 9146], // manzana M5-5533-A0 del modelo
  anexoEste1936: [5416, 9119], // manzana M5-5511-A0
  alaDePabellones: [5265, 9200], // el peine que el plano de 1946 dibuja al suroeste
  jardinALaAvenida: [5330, 9085],
  avenida: [5300, 9060],
}
// El polígono del hospital actual en OpenStreetMap (way 216686973), llevado al mosaico con geo1936: el solar de hoy
const SOLAR_OSM_PX = [[5087, 9205], [5139, 9327], [5168, 9315], [5213, 9390], [5294, 9319], [5392, 9232], [5458, 9169], [5466, 9148], [5471, 9122], [5447, 9063], [5245, 9142]]

const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const area = (poligono) => Math.abs(poligono.reduce((s, [x, y], i) => { const [x1, y1] = poligono[(i + 1) % poligono.length]; return s + x * y1 - x1 * y }, 0) / 2) * PLANO.metro ** 2
const esConvexo = (poligono) => {
  const signos = poligono.map(([x, y], i) => {
    const [[x1, y1], [x2, y2]] = [poligono[(i + 1) % poligono.length], poligono[(i + 2) % poligono.length]]
    return Math.sign((x1 - x) * (y2 - y1) - (y1 - y) * (x2 - x1))
  })
  return signos.every((s) => s === signos[0])
}
function alturasEn(epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === 'maternidad')
  const vivos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) vivos.push(datos.posiciones[i * 3 + 1])
  }
  return vivos
}
const reservadoEn = (punto, epoca) => zonasDeSupresion([maternidad]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (punto, epoca) => hitosConPlanta().some((h) => h.id === 'maternidad' && h.nace <= epoca && h.planta.some((pol) => puntoEnPoligono(punto, pol)))
const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]

describe('Maternidad Concepción Palacios como hito (#263)', () => {
  test('está en HITOS una vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'maternidad')).toEqual([maternidad])
    expect(validarHitos([maternidad], PLANO)).toEqual([])
  })

  test('no existe en 1936, aunque el plano de ese año raya una «Casa de Maternidad»: nace en 1946', () => {
    expect([maternidad.nace, maternidad.muere]).toEqual([6, 0])
    const adentro = medio(CONTORNO_MATERNIDAD_PX.exterior[0], CONTORNO_MATERNIDAD_PX.patio[0])
    for (const epoca of [1, 2, 3, 4, 5]) {
      expect(alturasEn(epoca)).toEqual([])
      expect(reservadoEn(adentro, epoca)).toBe(false)
      expect(chocaEn(adentro, epoca)).toBe(false)
    }
    expect(alturasEn(6).length).toBeGreaterThan(0)
    expect(chocaEn(adentro, 6)).toBe(true)
  })

  // arma todos los hitos dos veces: en el CI pasa de los 5 s por omisión (6 s en #401 con el Parque Carabobo); 20 s deja
  // margen sin tapar una regresión grande
  test('se arma con lo de 1946, aparte del arranque histórico', () => {
    expect(datosDeHitos(PLANO).rangos.some((r) => r.id === 'maternidad')).toBe(false)
    expect(datosDeHitos(PLANO, true).rangos.filter((r) => r.id === 'maternidad')).toHaveLength(1)
  }, 20_000)

  test('son cuatro alas convexas alrededor del patio: el patio se camina y cada ala choca', () => {
    // Arrange
    const { exterior, patio } = CONTORNO_MATERNIDAD_PX
    const medioDelPatio = patio.reduce(([sx, sy], [x, y]) => [sx + x / 4, sy + y / 4], [0, 0])

    // Assert
    expect(maternidad.planta).toHaveLength(4)
    for (const ala of maternidad.planta) expect(esConvexo(ala)).toBe(true)
    expect(chocaEn(medioDelPatio, 6)).toBe(false)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      expect(chocaEn(medio(medio(exterior[i], exterior[j]), medio(patio[i], patio[j])), 6), `ala ${i}`).toBe(true)
    }
    // las alas llenan el anillo: el contorno menos el patio
    expect(maternidad.planta.reduce((s, ala) => s + area(ala), 0)).toBeCloseTo(area(exterior) - area(patio), 3)
  })

  test('mide lo leído en el plano de 1946: unos 53 × 47 m, con un patio de unos 20 m de lado', () => {
    const { exterior: [no, ne, se], patio: [a, b, c] } = CONTORNO_MATERNIDAD_PX
    expect(metros(no, ne)).toBeCloseTo(53, 0)
    expect(metros(ne, se)).toBeCloseTo(47, 0)
    expect(metros(a, b)).toBeGreaterThan(18)
    expect(metros(a, b)).toBeLessThan(22)
    expect(metros(b, c)).toBeGreaterThan(19)
    expect(metros(b, c)).toBeLessThan(24)
  })

  test('tiene los tres niveles de Docomomo, a una altura por nivel estimada', () => {
    expect(NIVELES_MATERNIDAD).toBe(3)
    expect(ALTO_MATERNIDAD_M).toBe(NIVELES_MATERNIDAD * ALTO_NIVEL_M)
    expect(Math.max(...alturasEn(6))).toBe(ALTO_MATERNIDAD_M)
    expect(ALTO_NIVEL_M).toBeGreaterThanOrEqual(3)
    expect(ALTO_NIVEL_M).toBeLessThanOrEqual(5)
  })

  test('reserva solo su cuerpo: ni los dos anexos de 1936, ni el ala de pabellones, ni el jardín, ni la avenida', () => {
    for (const [nombre, punto] of Object.entries(VECINOS_PX)) {
      expect(reservadoEn(punto, 6), nombre).toBe(false)
      expect(chocaEn(punto, 6), nombre).toBe(false)
    }
    expect(reservadoEn([maternidad.x, maternidad.y], 6)).toBe(true) // el patio es del recinto
  })

  test('está en el solar que el hospital ocupa hoy según OpenStreetMap, con el frente norte a menos de 8 m de su borde', () => {
    // Arrange: distancia de un punto al borde del polígono de hoy, en metros
    const alBorde = (p) => Math.min(...SOLAR_OSM_PX.map((a, i) => {
      const b = SOLAR_OSM_PX[(i + 1) % SOLAR_OSM_PX.length]
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
      return metros(p, [a[0] + t * dx, a[1] + t * dy])
    }))
    const [no, ne, se, so] = CONTORNO_MATERNIDAD_PX.exterior

    // Assert: el patio y los dos vértices del sur caen dentro; los dos del norte quedan fuera, pegados al borde
    expect(puntoEnPoligono([maternidad.x, maternidad.y], SOLAR_OSM_PX)).toBe(true)
    for (const vertice of [se, so]) expect(puntoEnPoligono(vertice, SOLAR_OSM_PX)).toBe(true)
    for (const vertice of [no, ne]) {
      expect(puntoEnPoligono(vertice, SOLAR_OSM_PX)).toBe(false)
      expect(alBorde(vertice)).toBeLessThan(8)
    }
    // y es bastante más chico que ese solar, que incluye las ampliaciones posteriores
    expect(area(CONTORNO_MATERNIDAD_PX.exterior)).toBeLessThan(area(SOLAR_OSM_PX) * 0.3)
  })

  test('declara lo que sale de Docomomo, lo que no se modela y las citas que no se leyeron', () => {
    expect(maternidad.fuente).toMatch(/docomomovenezuela\.blogspot\.com/)
    expect(maternidad.fuente).toMatch(/17 de diciembre de 1938/)
    expect(maternidad.fuente).toMatch(/Casa de Maternidad/)
    const pendientes = maternidad.verificar.join(' ')
    expect(pendientes).toMatch(/Alturas sin fuente/)
    expect(pendientes).toMatch(/No se dibuja nada en 1936/)
    expect(pendientes).toMatch(/ala de pabellones/)
    expect(pendientes).toMatch(/diez pisos/)
    expect(pendientes).toMatch(/que no se leyeron/)
    expect(pendientes).toMatch(/sin cotejar/)
    expect(pendientes).toMatch(/polígono actual de OpenStreetMap/)
  })
})

describe('marca y ficha de la Maternidad', () => {
  const marca = MARCAS.find((m) => m.id === 'maternidad')
  const normal = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find((m) => m.id === 'maternidad')

  test('la marca sale del hito y vive solo en 1946', () => {
    expect(marca.hito).toBe('maternidad')
    expect(marca.nace).toBe(6)
    expect(validarMarcas([marca], { hitos: HITOS, plano: PLANO })).toEqual([])
    for (const epoca of [1, 2, 3, 4, 5]) expect(vivaEn(normal, epoca)).toBe(false)
    expect(vivaEn(normal, 6)).toBe(true)
    expect(nombreEn(normal, 6).nombre).toBe('Maternidad Concepción Palacios')
    expect(marca.fuente).toMatch(/docomomovenezuela/)
  })

  test('la ficha da las fechas, dice qué es lo dibujado y qué no, y por qué no está en 1936', () => {
    const textos = new Map(FICHAS.maternidad.textos.map(([desde, texto]) => [desde, texto]))
    expect([...textos.keys()]).toEqual([6])
    expect(textos.get(6)).toMatch(/17 de diciembre de 1938/)
    expect(textos.get(6)).toMatch(/tres niveles/)
    expect(textos.get(6)).toMatch(/plano de 1936/)
    expect(textos.get(6)).toMatch(/no se dibujan/)
    expect(textos.get(6)).toMatch(/pabellones/)
    expect(FICHAS.maternidad.dudas).toMatch(/altura/i)
  })
})
