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
import GEO from '../../docs/parques-georreferencia.json'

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
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(parques.map((h) => h.id)).toEqual(['parque-carabobo'])
    expect(HITOS.filter((h) => h.id === 'parque-carabobo')).toEqual([parqueCarabobo])
    expect(validarHitos(parques, PLANO)).toEqual([])
  })

  test('no existe en 1772 ni en 1843; desde 1889 cambia con cada plano, y el de 1936 sigue en 1946', () => {
    expect([parqueCarabobo.nace, parqueCarabobo.muere]).toEqual([3, 0])
    for (const epoca of [1, 2]) {
      expect(verticesEn('parque-carabobo', epoca)).toEqual([])
      expect(reservadoEn(aPixeles(0, 0), epoca)).toBe(false)
    }
    const [n89, n11, n36, n46] = [3, 4, 5, 6].map((e) => verticesEn('parque-carabobo', e).length)
    expect(Math.min(n89, n11, n36)).toBeGreaterThan(0)
    expect(new Set([n89, n11, n36]).size).toBe(3)
    expect(n46).toBe(n36)
  })

  test('es solo suelo: el cuadro de tierra que hace de caminos y encima los canteros de césped de cada plano, que se caminan', () => {
    expect(parqueCarabobo.partes.map((p) => [p.tipo, p.nace ?? 3, p.muere ?? 0, p.alto])).toEqual([
      ['suelo', 3, 0, 0.15], ['suelo', 3, 4, 0.3], ['suelo', 4, 5, 0.3], ['suelo', 5, 0, 0.3],
    ])
    expect(parqueCarabobo.partes.map((p) => p.mat ?? null)).toEqual([null, 3, 3, 3]) // MAT.JARDIN
    expect(parqueCarabobo.terraza).toBeUndefined() // no toma una de las cinco terrazas del relieve (src/relieve.js)
    expect(parqueCarabobo.transitable).toBe(true)
    expect(chocaEn(aPixeles(0, 0), 5)).toBe(false)
    expect(parqueCarabobo.sinArboles).toBeUndefined() // es un parque: los árboles del plano se quedan
    for (const epoca of [3, 4, 5, 6]) {
      const ys = verticesEn('parque-carabobo', epoca)
      expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(6) // una losa a ras que baja con el terreno, no un edificio
    }
  })

  test('la tierra cubre el cuadro entero y cada plano pone sus canteros dentro, con las áreas del dossier', () => {
    const area = ([[a0, b0], [a1, b1], [a2, b2]]) => Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2
    const m2 = (parte) => parte.triangulos.reduce((s, t) => s + area(t), 0)
    const cuadroM2 = CUADRO_M.ancho * CUADRO_M.fondo
    const [tierra, ...etapas] = parqueCarabobo.partes
    expect(m2(tierra)).toBeCloseTo(cuadroM2, 0)
    for (const [i, anio] of [1889, 1911, 1936].entries()) {
      const leidas = GEO.generado[`carabobo_${anio}`].areasM2
      expect(Math.abs(m2(etapas[i]) - leidas.canteros), `${anio}`).toBeLessThan(leidas.canteros * 0.01)
      expect(Math.abs(leidas.canteros + leidas.caminos - cuadroM2), `${anio}`).toBeLessThan(cuadroM2 * 0.01)
      for (const t of etapas[i].triangulos) for (const [a, b] of t) {
        expect(Math.abs(a)).toBeLessThan(CUADRO_M.ancho / 2 + 0.5)
        expect(Math.abs(b)).toBeLessThan(CUADRO_M.fondo / 2 + 0.5)
      }
    }
  })

  test('declara de dónde sale cada trazado y lo que no se dibuja', () => {
    expect(parqueCarabobo.fuente).toMatch(/iamvenezuela\.org/)
    expect(parqueCarabobo.fuente).toMatch(/umedia\.lib\.umn\.edu/) // la leyenda de 1919, con los bustos
    const pendientes = parqueCarabobo.verificar.join(' ')
    expect(pendientes).toMatch(/verde de su plano/)
    expect(pendientes).toMatch(/fuente de Francisco Narváez \(1934\) no se dibuja/)
    expect(pendientes).toMatch(/cuatro recuadros rojos/)
    expect(pendientes).toMatch(/Bustos Cedeño, Plaza, Ferriar y Negro 1/)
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
    expect(carabobo.dudas).toMatch(/trazado de cada plano/)
  })

  test('Los Caobos es una marca con su hito de caminos, en el mismo lugar, desde 1936, con fuente y dudas', () => {
    expect(caobos.hito).toBe('los-caobos')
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
    expect(texto(carabobo, fc, 4)).toMatch(/Bustos Cedeño, Plaza, Ferriar y Negro 1/)
    expect(texto(carabobo, fc, 5)).toMatch(/doce canteros/)
    expect(texto(carabobo, fc, 5)).toMatch(/no se dibujan/)
    expect(fc.dudas).toMatch(/no una mensura/)

    const fl = FICHAS['los-caobos']
    expect(fl.textos.map(([desde]) => desde)).toEqual([5, 6])
    expect(texto(caobos, fl, 5)).toMatch(/1925/)
    expect(texto(caobos, fl, 5)).toMatch(/Parque Sucre/)
    expect(texto(caobos, fl, 5)).toMatch(/Lo que ves son esos caminos/)
    expect(texto(caobos, fl, 6)).toMatch(/1937/)
    expect(fl.dudas).toMatch(/no se reconcilian/)
  })
})
