import { describe, test, expect } from 'vitest'
import { quintaAnauco, MARCO, BLOQUE, PATIO, CRUJIAS, ALTO_M } from '../../src/hitos/datos/quinta-anauco.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
// Lo leído en el plano DCN de 1936, en píxeles del mosaico (docs/quinta-anauco-georreferencia.json)
const ESQUINAS_PX = { noroeste: [12309.9, 5443.1], noreste: [12366.8, 5450.3], sureste: [12348, 5585.6], suroeste: [12291.8, 5578.8] }
const PATIO_PX = { centro: [12326.5, 5523.5], noroeste: [12314.5, 5509], sureste: [12338.5, 5538] } // el centro y dos puntos a 1,5 m de las esquinas
const ANEXO_PX = [12285, 5505] // el anexo chico al oeste: el plano lo dibuja, el hito no lo reserva
const OSM_PX = [[12298.9, 5572.2], [12316, 5438.3], [12373, 5445.5], [12355.9, 5579.4]] // way 232072818 llevado al mosaico con geo1936

const [ux, uy] = MARCO.eje
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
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
const reservadoEn = (punto, epoca) => zonasDeSupresion([quintaAnauco]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (punto, epoca) => hitosConPlanta().some((h) => h.id === 'quinta-anauco' && h.nace <= epoca && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('la Quinta de Anauco está en el mapa (#262)', () => {
  test('está en HITOS una sola vez, al final, y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'quinta-anauco')).toEqual([quintaAnauco])
    expect(validarHitos([quintaAnauco], PLANO)).toEqual([])
  })

  test('no existe en 1772; desde 1843 está en pie y no cambia hasta 1946', () => {
    expect([quintaAnauco.nace, quintaAnauco.muere]).toEqual([2, 0])
    expect(verticesEn('quinta-anauco', 1)).toEqual([])
    expect(reservadoEn(aPixeles(0, 0), 1)).toBe(false)
    expect(chocaEn(aPixeles(20, 0), 1)).toBe(false)
    const n = verticesEn('quinta-anauco', 2).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [3, 4, 5, 6]) expect(verticesEn('quinta-anauco', epoca).length).toBe(n)
  })
})

describe('la planta es el bloque con patio del plano de 1936', () => {
  test('las cuatro esquinas del bloque caen a menos de 1,5 m de las leídas', () => {
    const [la, lb] = [BLOQUE.largo / 2, BLOQUE.ancho / 2]
    const modelo = { noroeste: aPixeles(la, -lb), noreste: aPixeles(la, lb), sureste: aPixeles(-la, lb), suroeste: aPixeles(-la, -lb) }
    for (const [nombre, leida] of Object.entries(ESQUINAS_PX)) expect(metros(modelo[nombre], leida), nombre).toBeLessThan(1.5)
  })

  test('el patio mide 17 × 17 m, está hacia el sur del centro y se camina; las crujías chocan', () => {
    expect(PATIO.a1 - PATIO.a0).toBeCloseTo(17, 0)
    expect(PATIO.b1 - PATIO.b0).toBeCloseTo(17, 0)
    expect((PATIO.a0 + PATIO.a1) / 2).toBeLessThan(0)
    const centro = aPixeles((PATIO.a0 + PATIO.a1) / 2, (PATIO.b0 + PATIO.b1) / 2)
    expect(metros(centro, PATIO_PX.centro)).toBeLessThan(1.5)
    for (const punto of Object.values(PATIO_PX)) expect(chocaEn(punto, 5), String(punto)).toBe(false)
    for (const { a0, a1, b0, b1 } of CRUJIAS) expect(chocaEn(aPixeles((a0 + a1) / 2, (b0 + b1) / 2), 5)).toBe(true)
  })

  test('las cinco crujías cubren el bloque menos el patio, sin pisarse', () => {
    const area = ({ a0, a1, b0, b1 }) => (a1 - a0) * (b1 - b0)
    const suma = CRUJIAS.reduce((s, c) => s + area(c), 0)
    expect(suma).toBeCloseTo(BLOQUE.largo * BLOQUE.ancho - area(PATIO), 1)
    expect(quintaAnauco.planta).toHaveLength(CRUJIAS.length)
    expect(quintaAnauco.partes).toHaveLength(CRUJIAS.length)
    for (const c of CRUJIAS) {
      expect(c.a0).toBeGreaterThanOrEqual(-BLOQUE.largo / 2)
      expect(c.a1).toBeLessThanOrEqual(BLOQUE.largo / 2)
    }
  })

  test('la huella actual de OpenStreetMap mide lo mismo que el bloque del plano y cae a menos de 6 m (el error del calce)', () => {
    const esquinas = Object.values(ESQUINAS_PX)
    for (const nodo of OSM_PX) expect(Math.min(...esquinas.map((e) => metros(e, nodo)))).toBeLessThan(6)
    const lados = OSM_PX.map((p, i) => metros(p, OSM_PX[(i + 1) % 4]))
    expect(Math.abs(Math.max(...lados) - BLOQUE.largo)).toBeLessThan(1.5)
    expect(Math.abs(Math.min(...lados) - BLOQUE.ancho)).toBeLessThan(1.5)
    const centro = OSM_PX.reduce(([sx, sy], [x, y]) => [sx + x / 4, sy + y / 4], [0, 0])
    expect(metros(centro, [MARCO.x, MARCO.y])).toBeLessThan(6)
  })
})

describe('volumen y reserva', () => {
  test('es de un piso con teja: cada crujía es un «cuerpo» de 4,5 m con tejado de menos de 2,5 m', () => {
    for (const parte of quintaAnauco.partes) {
      expect(parte.tipo).toBe('cuerpo')
      expect(parte.alto).toBe(ALTO_M)
      expect(parte.techo).toBeUndefined() // a dos aguas, de teja (el techo por omisión de la parte)
      expect(parte.altoTecho).toBeLessThanOrEqual(2.5)
    }
    for (const epoca of [2, 6]) {
      const cima = Math.max(...verticesEn('quinta-anauco', epoca))
      expect(cima).toBeGreaterThan(ALTO_M)
      expect(cima).toBeLessThanOrEqual(ALTO_M + 2.5)
    }
  })

  test('reserva el bloque entero (patio incluido) y nada más: ni el anexo del oeste ni los árboles de alrededor', () => {
    expect(reservadoEn(PATIO_PX.centro, 2)).toBe(true)
    for (const leida of Object.values(ESQUINAS_PX)) {
      const [x, y] = leida
      expect(reservadoEn([x + (MARCO.x - x) * 0.05, y + (MARCO.y - y) * 0.05], 5)).toBe(true)
    }
    expect(reservadoEn(ANEXO_PX, 5)).toBe(false)
    for (const afuera of [aPixeles(BLOQUE.largo / 2 + 4, 0), aPixeles(-BLOQUE.largo / 2 - 4, 0), aPixeles(0, BLOQUE.ancho / 2 + 4), aPixeles(0, -BLOQUE.ancho / 2 - 4)]) {
      expect(reservadoEn(afuera, 5)).toBe(false)
    }
    expect(quintaAnauco.sinArboles).toEqual(quintaAnauco.suprime)
    expect(quintaAnauco.solarCompleto).toBe(true)
  })

  test('declara lo que no tiene fuente: alturas, la planta llevada hacia atrás, el patio único y la fecha probable', () => {
    expect(quintaAnauco.fuente).toMatch(/fundacionempresaspolar\.org\/dhv\/entradas\/q\/quinta-de-anauco/)
    expect(quintaAnauco.fuente).toMatch(/Libertador-Construido2\.pdf/)
    const pendientes = quintaAnauco.verificar.join(' ')
    expect(pendientes).toMatch(/Alturas sin fuente/)
    expect(pendientes).toMatch(/Se lleva hacia atrás hasta 1843/)
    expect(pendientes).toMatch(/un solo patio/)
    expect(pendientes).toMatch(/Quinta Anauco Arriba, otra casa/)
    expect(pendientes).toMatch(/1797 es probable/)
  })
})

describe('marca y ficha', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = marcas.find((m) => m.id === 'quinta-anauco')

  test('la marca sale del hito, nace en 1843 y lleva el nombre en todas sus épocas', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca.hito).toBe('quinta-anauco')
    expect([marca.nace, marca.naceHito]).toEqual([2, 2])
    expect([marca.px, marca.py]).toEqual([MARCO.x, MARCO.y])
    expect(vivaEn(marca, 1)).toBe(false)
    for (const epoca of [2, 3, 4, 5, 6]) {
      expect(vivaEn(marca, epoca)).toBe(true)
      expect(nombreEn(marca, epoca).nombre).toBe('Quinta de Anauco')
    }
    expect(marca.fuente).toMatch(/quinta-de-anauco/)
    expect(marca.dudas).toMatch(/Ningún plano del catálogo anterior a 1936/)
  })

  test('la ficha tiene un párrafo por época y cada uno dice lo que el plano de esa época muestra o no', () => {
    const ficha = FICHAS['quinta-anauco']
    expect(ficha.textos.map(([desde]) => desde)).toEqual([2, 3, 4, 5, 6])
    const texto = (epoca) => contenidoDeFicha({ marca, ficha, epoca }).parrafos[0].texto
    expect(texto(2)).toMatch(/1797/)
    expect(texto(2)).toMatch(/plano de 1843 no llega hasta aquí/)
    expect(texto(2)).toMatch(/llevada hacia atrás/)
    expect(texto(3)).toMatch(/plano de Mestre de 1889 no dibuja este lugar/)
    expect(texto(4)).toMatch(/Razetti de 1911 dibuja aquí el relieve/)
    // la salvedad de la planta llevada hacia atrás va en las tres épocas sin plano y en las dudas
    for (const epoca of [2, 3, 4]) expect(texto(epoca), `época ${epoca}`).toMatch(/sin prueba de que la casa no cambió/)
    expect(ficha.dudas).toMatch(/sin prueba de que la casa no cambió/)
    expect(texto(5)).toMatch(/por decisión del modelador/)
    expect(texto(2)).toMatch(/lectura nuestra/)
    expect(texto(5)).toMatch(/sin rótulo/)
    expect(texto(5)).toMatch(/altura estimada/)
    expect(texto(6)).toMatch(/1961/)
    expect(ficha.dudas).toMatch(/Quinta Anauco Arriba/)
    expect(ficha.hoy).toMatch(/Museo de Arte Colonial/)
  })
})
