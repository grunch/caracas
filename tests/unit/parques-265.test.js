import { describe, test, expect } from 'vitest'
import { parques, parqueCarabobo, MARCO_CARABOBO, CANTEROS_M, BORDE_M, CUADRO_M } from '../../src/hitos/datos/parques.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasDeEpoca } from '../../tools/suelo-manzanas-lib.mjs'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
// Lo leído en los planos, en píxeles del mosaico (docs/parques-georreferencia.json)
const CANTEROS_1936_PX = [[11000.2, 7690.1], [11210.5, 7730.4], [11172.6, 7928], [10962.4, 7887.7]]
const CENTRO_1889_PX = [11084.9, 7815.5]
const CUADRO_1911_PX = { noroeste: [11005, 7705], sureste: [11178, 7930] }
const MARCA_VIEJA_PX = [11085, 7830]
// casas genéricas de la manzana U1772-0179 del modelo, en el borde del cuadro de 143 m (lectura del informe de 1936)
const BORDE_MANZANA_PX = [[10949, 7792], [11235, 7792], [11092, 7651], [11092, 7933]]

const [ux, uy] = MARCO_CARABOBO.eje
const aPixeles = (a, b) => [MARCO_CARABOBO.x + (a * ux - b * uy) / PLANO.metro, MARCO_CARABOBO.y + (a * uy + b * ux) / PLANO.metro]
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro

function verticesEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const vivos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) vivos.push(datos.posiciones[i * 3 + 1])
  }
  return vivos
}
const reservadoEn = (punto, epoca) => zonasDeSupresion([parqueCarabobo]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (punto, epoca) => hitosConPlanta().some((h) => h.id === 'parque-carabobo' && h.nace <= epoca && !h.transitable && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('el Parque Carabobo está en el mapa como suelo propio (#265)', () => {
  test('está en HITOS una sola vez y pasa la validación; Los Caobos no tiene hito', () => {
    expect(parques.map((h) => h.id)).toEqual(['parque-carabobo'])
    expect(HITOS.filter((h) => h.id === 'parque-carabobo')).toEqual([parqueCarabobo])
    expect(HITOS.some((h) => h.id === 'los-caobos')).toBe(false)
    expect(validarHitos(parques, PLANO)).toEqual([])
  })

  test('no existe en 1772 ni en 1843; desde 1889 está y no cambia hasta 1946', () => {
    expect([parqueCarabobo.nace, parqueCarabobo.muere]).toEqual([3, 0])
    for (const epoca of [1, 2]) {
      expect(verticesEn('parque-carabobo', epoca)).toEqual([])
      expect(reservadoEn(aPixeles(0, 0), epoca)).toBe(false)
    }
    const n = verticesEn('parque-carabobo', 3).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [4, 5, 6]) expect(verticesEn('parque-carabobo', epoca).length).toBe(n)
  })

  test('es solo suelo: una terraza ajardinada que sigue el terreno, sin ninguna otra parte, y se camina', () => {
    expect(parqueCarabobo.partes).toHaveLength(1)
    const [terraza] = parqueCarabobo.partes
    expect(terraza).toMatchObject({ tipo: 'terraza', piso: 'jardin', ancho: CUADRO_M.ancho, fondo: CUADRO_M.fondo })
    expect(parqueCarabobo.terraza).toBeUndefined() // no toma una de las cinco terrazas del relieve (src/relieve.js)
    expect(parqueCarabobo.transitable).toBe(true)
    expect(chocaEn(aPixeles(0, 0), 5)).toBe(false)
    expect(parqueCarabobo.sinArboles).toBeUndefined() // es un parque: los árboles del plano se quedan
    const cima = Math.max(...verticesEn('parque-carabobo', 3))
    expect(cima).toBeLessThan(1) // una losa a ras, no un edificio
  })
})

describe('el cuadro es el de los planos', () => {
  test('las esquinas de los canteros de 1936 caen a menos de 1,5 m de las del modelo, con la vuelta de 4 m por fuera', () => {
    expect(CUADRO_M).toEqual({ ancho: CANTEROS_M.ancho + 2 * BORDE_M, fondo: CANTEROS_M.fondo + 2 * BORDE_M })
    const [la, lb] = [CANTEROS_M.ancho / 2, CANTEROS_M.fondo / 2]
    const modelo = [aPixeles(-la, -lb), aPixeles(la, -lb), aPixeles(la, lb), aPixeles(-la, lb)]
    CANTEROS_1936_PX.forEach((leida, i) => expect(metros(modelo[i], leida), `esquina ${i}`).toBeLessThan(1.5))
  })

  // consistencia con la lectura propia de los planos (docs/parques-georreferencia.json), no con una mensura externa
  test('consistencia con la lectura propia de los planos: el centro de 1889 y el cuadro de 1911 caen sobre el de 1936 dentro del error de sus calces', () => {
    expect(metros(CENTRO_1889_PX, [MARCO_CARABOBO.x, MARCO_CARABOBO.y])).toBeLessThan(7.6)
    for (const punto of Object.values(CUADRO_1911_PX)) {
      const esquinas = CANTEROS_1936_PX.map((e) => metros(e, punto))
      expect(Math.min(...esquinas)).toBeLessThan(8)
    }
    expect(metros(MARCA_VIEJA_PX, [MARCO_CARABOBO.x, MARCO_CARABOBO.y])).toBeLessThan(12)
  })

  test('reserva el cuadro y nada más allá de la vuelta: las casas del borde de la manzana del modelo quedan fuera', () => {
    expect(reservadoEn(aPixeles(0, 0), 3)).toBe(true)
    for (const leida of CANTEROS_1936_PX) expect(reservadoEn(leida, 5)).toBe(true)
    for (const afuera of [aPixeles(CUADRO_M.ancho / 2 + 3, 0), aPixeles(-CUADRO_M.ancho / 2 - 3, 0), aPixeles(0, CUADRO_M.fondo / 2 + 3), aPixeles(0, -CUADRO_M.fondo / 2 - 3)]) {
      expect(reservadoEn(afuera, 5)).toBe(false)
    }
    for (const borde of BORDE_MANZANA_PX) expect(reservadoEn(borde, 5)).toBe(false)
  })

  test('declara que el piso es el genérico de las plazas y lo que no se dibuja', () => {
    expect(parqueCarabobo.fuente).toMatch(/iamvenezuela\.org/)
    const pendientes = parqueCarabobo.verificar.join(' ')
    expect(pendientes).toMatch(/dibujo genérico de las plazas/)
    expect(pendientes).toMatch(/fuente de Francisco Narváez \(1934\) no se dibuja/)
    expect(pendientes).toMatch(/cuatro recuadros rojos/)
    expect(pendientes).toMatch(/reforma de 1924 no deja rastro/)
  })
})

describe('marcas y fichas de los dos parques', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const carabobo = marcas.find((m) => m.id === 'parque-carabobo')
  const caobos = marcas.find((m) => m.id === 'los-caobos')

  test('la marca de Carabobo sale del hito y conserva sus dos nombres; sigue contando como plaza para el suelo mientras se llama Plaza', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(carabobo.hito).toBe('parque-carabobo')
    expect([carabobo.px, carabobo.py]).toEqual([MARCO_CARABOBO.x, MARCO_CARABOBO.y])
    expect([carabobo.nace, carabobo.naceHito]).toEqual([3, 3])
    expect(vivaEn(carabobo, 2)).toBe(false)
    expect(nombreEn(carabobo, 3).nombre).toBe('Plaza de Carabobo')
    expect(nombreEn(carabobo, 5).nombre).toBe('Parque Carabobo')
    // LÍMITE CONOCIDO (tools/suelo-manzanas-lib.mjs): el suelo de las plazas lo decide el nombre de la época y la regla
    // solo reconoce «Plaza» y «Plazuela»; en 1936 y 1946 el parque no cuenta como plaza para el suelo generado. Se deja
    // escrito para que un cambio de la regla (o del nombre) lo haga saltar, no porque sea lo deseable.
    const esPlaza = (e) => plazasDeEpoca(MARCAS, HITOS, e).some((p) => p.id === 'parque-carabobo')
    expect([3, 4, 5].map(esPlaza)).toEqual([true, true, false])
    expect(carabobo.dudas).toMatch(/dibujo genérico de las plazas/)
  })

  test('Los Caobos sigue siendo una marca con posición propia, desde 1936, con fuente y dudas', () => {
    expect(caobos.hito).toBeNull()
    expect([caobos.px, caobos.py, caobos.nace]).toEqual([13400, 8450, 5])
    expect(caobos.fuente).toMatch(/fundaayc\.com\/2013\/09\/17/)
    expect(caobos.dudas).toMatch(/Parque Sucre/)
  })

  test('cada ficha tiene un párrafo por época del plano y dice qué dibuja y qué no', () => {
    const fc = FICHAS['parque-carabobo']
    expect(fc.textos.map(([desde]) => desde)).toEqual([3, 4, 5, 6])
    const texto = (marca, ficha, epoca) => contenidoDeFicha({ marca, ficha, epoca }).parrafos[0].texto
    expect(texto(carabobo, fc, 3)).toMatch(/1881/)
    expect(texto(carabobo, fc, 3)).toMatch(/ocho caminos radiales/)
    expect(texto(carabobo, fc, 4)).toMatch(/cuatro recuadros rojos/)
    expect(texto(carabobo, fc, 5)).toMatch(/Narváez/)
    expect(texto(carabobo, fc, 5)).toMatch(/ya estaban en el plano de 1911/)
    expect(texto(carabobo, fc, 5)).toMatch(/el plano no permite atribuirle/)
    expect(texto(carabobo, fc, 5)).toMatch(/no se dibujan/)
    expect(fc.dudas).toMatch(/no un calco de cada plano/)

    const fl = FICHAS['los-caobos']
    expect(fl.textos.map(([desde]) => desde)).toEqual([5, 6])
    expect(texto(caobos, fl, 5)).toMatch(/1925/)
    expect(texto(caobos, fl, 5)).toMatch(/Parque Sucre/)
    expect(texto(caobos, fl, 5)).toMatch(/no levanta nada propio del parque/)
    expect(texto(caobos, fl, 6)).toMatch(/1937/)
    expect(fl.dudas).toMatch(/no se reconcilian/)
  })
})
