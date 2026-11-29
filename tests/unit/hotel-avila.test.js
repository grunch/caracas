import { describe, test, expect } from 'vitest'
import {
  hotelAvila, CONTORNO_HOTEL_AVILA_PX, PIEZAS_HOTEL_AVILA, PIEZAS_HOTEL_AVILA_PX, ALTO_HOTEL_AVILA_M,
} from '../../src/hitos/datos/hotel-avila.js'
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
const QUINTA_ANAUCO_PX = [12328.4, 5514.6] // el vecino de #399, a medio kilómetro al sur: no se toca

const area = (poligono) => Math.abs(poligono.reduce((s, [x, y], i) => {
  const [x1, y1] = poligono[(i + 1) % poligono.length]
  return s + x * y1 - x1 * y
}, 0) / 2)
const areaM2 = (poligono) => area(poligono) * PLANO.metro ** 2
const convexo = (poligono) => {
  let signo = 0
  for (let i = 0; i < poligono.length; i++) {
    const [[x0, y0], [x1, y1], [x2, y2]] = [poligono[i], poligono[(i + 1) % poligono.length], poligono[(i + 2) % poligono.length]]
    const giro = (x1 - x0) * (y2 - y1) - (y1 - y0) * (x2 - x1)
    if (Math.abs(giro) < 1e-9) continue
    if (signo && Math.sign(giro) !== signo) return false
    signo = Math.sign(giro)
  }
  return signo !== 0
}

function verticesEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const vivos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) vivos.push(datos.posiciones[i * 3 + 1])
  }
  return vivos
}
const reservadoEn = (punto, epoca) => zonasDeSupresion([hotelAvila])
  .some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (punto, epoca) => hitosConPlanta()
  .some((h) => h.id === 'hotel-avila' && h.nace <= epoca && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('el Hotel Ávila está en el mapa (#372)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'hotel-avila')).toEqual([hotelAvila])
    expect(validarHitos([hotelAvila], PLANO)).toEqual([])
  })

  test('no existe antes de 1946 y en 1946 está en pie', () => {
    expect([hotelAvila.nace, hotelAvila.muere]).toEqual([6, 0])
    for (const epoca of [1, 2, 3, 4, 5]) {
      expect(verticesEn('hotel-avila', epoca), `época ${epoca}`).toEqual([])
      expect(reservadoEn([12241, 4474], epoca), `reserva en ${epoca}`).toBe(false)
      expect(chocaEn([12241, 4474], epoca), `choque en ${epoca}`).toBe(false)
    }
    expect(verticesEn('hotel-avila', 6).length).toBeGreaterThan(0)
    expect(chocaEn([12241, 4474], 6)).toBe(true)
  })
})

describe('la planta es el contorno del plano de 1946', () => {
  test('el contorno tiene 19 vértices y unos 4.043 m², en unos 119 × 73 m', () => {
    expect(CONTORNO_HOTEL_AVILA_PX).toHaveLength(19)
    expect(areaM2(CONTORNO_HOTEL_AVILA_PX)).toBeCloseTo(4043, -1)
    const xs = CONTORNO_HOTEL_AVILA_PX.map(([x]) => x)
    const ys = CONTORNO_HOTEL_AVILA_PX.map(([, y]) => y)
    expect((Math.max(...xs) - Math.min(...xs)) * PLANO.metro).toBeCloseTo(119.5, 1)
    expect((Math.max(...ys) - Math.min(...ys)) * PLANO.metro).toBeCloseTo(72.8, 1)
  })

  test('las seis piezas son convexas y suman la huella sin sobrar ni faltar', () => {
    expect(Object.keys(PIEZAS_HOTEL_AVILA)).toEqual(['noroeste', 'norte', 'centro', 'suroeste', 'sureste', 'este'])
    for (const [nombre, pieza] of Object.entries(PIEZAS_HOTEL_AVILA)) {
      expect(convexo(pieza.map((i) => CONTORNO_HOTEL_AVILA_PX[i])), nombre).toBe(true)
    }
    // sin solapes: la suma de las áreas es la del contorno (si se pisaran, sería mayor)
    const suma = PIEZAS_HOTEL_AVILA_PX.reduce((s, pieza) => s + areaM2(pieza), 0)
    expect(suma).toBeCloseTo(areaM2(CONTORNO_HOTEL_AVILA_PX), 0)
    // cada vértice del contorno lo usa alguna pieza: ninguna esquina del plano se pierde
    const usados = new Set(Object.values(PIEZAS_HOTEL_AVILA).flat())
    expect(usados.size).toBe(CONTORNO_HOTEL_AVILA_PX.length)
  })

  test('el ala este llega hasta el extremo del contorno y el centro está dentro de la huella', () => {
    expect(chocaEn([12350, 4450], 6)).toBe(true) // el ala larga del este
    expect(chocaEn([12150, 4435], 6)).toBe(true) // el ala del noroeste
    expect(chocaEn([12230, 4480], 6)).toBe(true) // el cuerpo central
    // la vuelta del acceso al sureste y el jardín del norte quedan fuera
    for (const punto of [[12330, 4510], [12250, 4410], [12120, 4480]]) {
      expect(chocaEn(punto, 6), `fuera en ${punto}`).toBe(false)
    }
  })
})

describe('volumen y reserva', () => {
  test('es una envolvente de techo plano de tres niveles estimados', () => {
    expect(hotelAvila.partes).toHaveLength(1)
    const [parte] = hotelAvila.partes
    expect(parte.tipo).toBe('prismas')
    expect(parte.alto).toBe(ALTO_HOTEL_AVILA_M)
    expect(ALTO_HOTEL_AVILA_M).toBeCloseTo(10.5, 5)
    expect(parte.poligonos).toHaveLength(6)
    expect(Math.max(...verticesEn('hotel-avila', 6))).toBeCloseTo(ALTO_HOTEL_AVILA_M, 0)
  })

  test('los prismas caen donde dice la planta: el eje no gira dos veces', () => {
    const { desde, hasta } = datos.rangos.find((r) => r.id === 'hotel-avila')
    const construidos = []
    for (let i = desde; i < hasta; i++) construidos.push([datos.posiciones[i * 3], datos.posiciones[i * 3 + 2]])
    for (const [px, py] of hotelAvila.planta.flat()) {
      const { x, z } = coords.aMundo(px, py)
      const cerca = Math.min(...construidos.map(([cx, cz]) => Math.hypot(cx - x, cz - z)))
      expect(cerca, `esquina ${px},${py}`).toBeLessThan(0.1)
    }
  })

  test('reserva su huella y nada más: ni la Quinta de Anauco ni el acceso', () => {
    expect(hotelAvila.suprime).toEqual(PIEZAS_HOTEL_AVILA_PX)
    expect(hotelAvila.sinArboles).toEqual(hotelAvila.suprime)
    expect(hotelAvila.solarCompleto).toBe(true)
    expect(reservadoEn([12241, 4474], 6)).toBe(true)
    expect(reservadoEn(QUINTA_ANAUCO_PX, 6)).toBe(false)
    for (const punto of [[12330, 4510], [12250, 4410], [12120, 4480], [12400, 4450]]) {
      expect(reservadoEn(punto, 6), `fuera en ${punto}`).toBe(false)
    }
  })

  test('declara las fuentes y lo que no tiene fuente', () => {
    expect(hotelAvila.fuente).toMatch(/guiaccs\.com\/obras\/hotel-avila/)
    expect(hotelAvila.fuente).toMatch(/11 de agosto de 1942/)
    expect(hotelAvila.fuente).toMatch(/HOTEL AVILA/)
    const pendientes = hotelAvila.verificar.join(' ')
    expect(pendientes).toMatch(/Alturas sin fuente/)
    expect(pendientes).toMatch(/teja criolla/)
    expect(pendientes).toMatch(/ampliado en 1944|ampliación de 1944|ampliado en 1944/)
    expect(pendientes).toMatch(/Corporación Venezolana de Fomento/)
    expect(pendientes).toMatch(/piezas convexas/)
  })
})

describe('marca y ficha', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = marcas.find((m) => m.id === 'hotel-avila')

  test('la marca sale del hito y nace en 1946', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca.hito).toBe('hotel-avila')
    expect([marca.nace, marca.naceHito]).toEqual([6, 6])
    for (const epoca of [1, 2, 3, 4, 5]) expect(vivaEn(marca, epoca), `época ${epoca}`).toBe(false)
    expect(vivaEn(marca, 6)).toBe(true)
    expect(nombreEn(marca, 6).nombre).toBe('Hotel Ávila')
    expect(marca.fuente).toMatch(/guiaccs\.com/)
    expect(marca.dudas).toMatch(/Alturas sin fuente/)
  })

  test('la ficha solo habla de 1946 y dice qué dibuja el plano y qué no se dibuja', () => {
    const ficha = FICHAS['hotel-avila']
    expect(ficha.textos.map(([desde]) => desde)).toEqual([6])
    const texto = contenidoDeFicha({ marca, ficha, epoca: 6 }).parrafos[0].texto
    expect(texto).toMatch(/11 de agosto de 1942/)
    expect(texto).toMatch(/Wallace K. Harrison/)
    expect(texto).toMatch(/120 habitaciones/)
    expect(texto).toMatch(/Wendehack/)
    expect(texto).toMatch(/«HOTEL AVILA»/)
    expect(texto).toMatch(/altura estimada/)
    expect(ficha.dudas).toMatch(/Ninguna altura está publicada/)
    expect(ficha.dudas).toMatch(/1936/)
  })
})
