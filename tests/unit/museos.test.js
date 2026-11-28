import { describe, test, expect } from 'vitest'
import {
  museos, bellasArtes, museoCiencias, CONTORNO_MBA_PX, ALTO_MBA_M, FRENTE_CIENCIAS, FONDO_CIENCIAS_PX, ALTO_CIENCIAS_M,
} from '../../src/hitos/datos/museos.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
// Leído en el plano DCN de 1936, en píxeles del mosaico (docs/museos-georreferencia.json)
const PLAZA_PX = [12745, 8068] // el centro de la plaza circular
const QUIOSCO_PX = [12680, 8183] // el quiosco suelto de 23 m² al oeste del Museo de Ciencias: no es del museo
const RAYADO_CIENCIAS_PX = { frenteMedio: [12747, 8156], alaOeste: [12690, 8135], alaEste: [12800, 8140], medio: [12733, 8192], fondo: [12725, 8232] }
const BLANCO_CIENCIAS_PX = { plaza: [12745, 8100], alOesteDelMedio: [12690, 8190], alEsteDelFondo: [12790, 8235] }

const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const area = (poligono) => Math.abs(poligono.reduce((s, [x, y], i) => { const [x1, y1] = poligono[(i + 1) % poligono.length]; return s + x * y1 - x1 * y }, 0) / 2) * PLANO.metro ** 2
const esConvexo = (poligono) => {
  const signos = poligono.map(([x, y], i) => {
    const [[x1, y1], [x2, y2]] = [poligono[(i + 1) % poligono.length], poligono[(i + 2) % poligono.length]]
    return Math.sign((x1 - x) * (y2 - y1) - (y1 - y) * (x2 - x1))
  })
  return signos.every((s) => s === signos[0])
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
const reservadoEn = (h, punto, epoca) => zonasDeSupresion([h]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (id, punto, epoca) => hitosConPlanta().some((h) => h.id === id && h.nace <= epoca && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('los museos de Los Caobos están en el mapa (#261)', () => {
  test('los dos están en HITOS, una vez cada uno, y pasan la validación', () => {
    for (const h of museos) expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
    expect(validarHitos(museos, PLANO)).toEqual([])
    expect(museos.map((h) => h.id)).toEqual(['bellas-artes', 'museo-ciencias'])
  })

  test('cada pieza de planta es convexa: las usa la colisión y las levanta la parte «prismas»', () => {
    for (const h of museos) {
      for (const poligono of h.planta) expect(esConvexo(poligono), h.id).toBe(true)
      const [parte] = h.partes
      expect(parte.tipo).toBe('prismas')
      expect(parte.poligonos).toHaveLength(h.planta.length)
    }
  })
})

describe('Museo de Bellas Artes', () => {
  test('no existe hasta 1911; está desde 1936 y no cambia en 1946', () => {
    expect([bellasArtes.nace, bellasArtes.muere]).toEqual([5, 0])
    for (const epoca of [1, 2, 3, 4]) {
      expect(verticesEn('bellas-artes', epoca)).toEqual([])
      expect(reservadoEn(bellasArtes, CONTORNO_MBA_PX.patio[0], epoca)).toBe(false)
    }
    const n = verticesEn('bellas-artes', 5).length
    expect(n).toBeGreaterThan(0)
    expect(verticesEn('bellas-artes', 6).length).toBe(n)
  })

  test('es un anillo de seis alas alrededor del patio: el patio se camina y las alas chocan', () => {
    // Arrange
    const medioDelPatio = CONTORNO_MBA_PX.patio.reduce(([sx, sy], [x, y]) => [sx + x / 6, sy + y / 6], [0, 0])

    // Assert
    expect(bellasArtes.planta).toHaveLength(6)
    expect(chocaEn('bellas-artes', medioDelPatio, 5)).toBe(false)
    for (let i = 0; i < 6; i++) {
      const [e, p] = [CONTORNO_MBA_PX.exterior[i], CONTORNO_MBA_PX.patio[i]]
      expect(chocaEn('bellas-artes', [(e[0] + p[0]) / 2 + 0.5, (e[1] + p[1]) / 2 + 0.5], 5), `ala ${i}`).toBe(true)
    }
    // las alas llenan el anillo: su área es la del contorno menos la del patio
    const alas = bellasArtes.planta.reduce((s, ala) => s + area(ala), 0)
    expect(alas).toBeCloseTo(area(CONTORNO_MBA_PX.exterior) - area(CONTORNO_MBA_PX.patio), 3)
  })

  test('mide unos 55 × 61 m, como el rayado del plano, y un solo piso alto', () => {
    const [xs, ys] = [0, 1].map((e) => CONTORNO_MBA_PX.exterior.map((p) => p[e]))
    expect((Math.max(...xs) - Math.min(...xs)) * PLANO.metro).toBeCloseTo(55, 0)
    expect((Math.max(...ys) - Math.min(...ys)) * PLANO.metro).toBeCloseTo(61, 0)
    expect(Math.max(...verticesEn('bellas-artes', 5))).toBe(ALTO_MBA_M)
    expect(ALTO_MBA_M).toBeLessThanOrEqual(10)
  })

  test('reserva su contorno, patio incluido, y nada de la plaza ni de la avenida', () => {
    expect(reservadoEn(bellasArtes, [bellasArtes.x, bellasArtes.y], 5)).toBe(true)
    expect(reservadoEn(bellasArtes, PLAZA_PX, 5)).toBe(false)
    expect(reservadoEn(bellasArtes, [12860, 8090], 5)).toBe(false) // la avenida, al sur
    expect(reservadoEn(bellasArtes, [12790, 7960], 5)).toBe(false) // la calle del oeste
  })

  test('declara que el plano puede dibujar el proyecto, que las alturas no tienen fuente y lo que no se modela', () => {
    expect(bellasArtes.fuente).toMatch(/bibliofep\.fundacionempresaspolar\.org/)
    expect(bellasArtes.fuente).toMatch(/guiaccs\.com/)
    const pendientes = bellasArtes.verificar.join(' ')
    expect(pendientes).toMatch(/Alturas sin fuente/)
    expect(pendientes).toMatch(/marzo de 1936/)
    expect(pendientes).toMatch(/pórtico de cuatro columnas/)
    expect(pendientes).toMatch(/1952/)
  })
})

describe('Museo de Ciencias', () => {
  test('no existe en 1936, aunque el plano de ese año ya lo dibuja: nace en 1946', () => {
    expect([museoCiencias.nace, museoCiencias.muere]).toEqual([6, 0])
    for (const epoca of [1, 2, 3, 4, 5]) {
      expect(verticesEn('museo-ciencias', epoca)).toEqual([])
      expect(reservadoEn(museoCiencias, RAYADO_CIENCIAS_PX.frenteMedio, epoca)).toBe(false)
      expect(chocaEn('museo-ciencias', RAYADO_CIENCIAS_PX.frenteMedio, epoca)).toBe(false)
    }
    expect(verticesEn('museo-ciencias', 6).length).toBeGreaterThan(0)
  })

  test('el frente es una corona centrada en la plaza circular: la curva del plano', () => {
    const { radioInterior, radioExterior, tramos } = FRENTE_CIENCIAS
    const frente = museoCiencias.planta.slice(0, tramos)
    for (const [i0, e0, e1, i1] of frente) {
      for (const p of [i0, i1]) expect(metros(p, PLAZA_PX)).toBeCloseTo(radioInterior * PLANO.metro, 6)
      for (const p of [e0, e1]) expect(metros(p, PLAZA_PX)).toBeCloseTo(radioExterior * PLANO.metro, 6)
    }
    // el medio del frente (el origen del hito) queda sobre el arco de adentro, de cara a la plaza
    expect(metros([museoCiencias.x, museoCiencias.y], PLAZA_PX)).toBeCloseTo(radioInterior * PLANO.metro, 0)
    // de punta a punta, unos 74 m
    const puntas = [frente[0][1], frente.at(-1)[2]]
    expect(metros(...puntas)).toBeGreaterThan(70)
    expect(metros(...puntas)).toBeLessThan(78)
  })

  test('cubre lo que el plano raya y deja libre lo que el plano deja en blanco', () => {
    for (const [nombre, punto] of Object.entries(RAYADO_CIENCIAS_PX)) expect(chocaEn('museo-ciencias', punto, 6), nombre).toBe(true)
    for (const [nombre, punto] of Object.entries(BLANCO_CIENCIAS_PX)) expect(chocaEn('museo-ciencias', punto, 6), nombre).toBe(false)
  })

  test('la reserva no alcanza el quiosco vecino ni el medio de la plaza', () => {
    expect(reservadoEn(museoCiencias, QUIOSCO_PX, 6)).toBe(false)
    expect(reservadoEn(museoCiencias, PLAZA_PX, 6)).toBe(false)
    for (const punto of Object.values(RAYADO_CIENCIAS_PX)) expect(reservadoEn(museoCiencias, punto, 6)).toBe(true)
  })

  test('la reserva es la planta: no toma la franja de plaza que queda entre el frente curvo y su cuerda', () => {
    // Arrange: la cuerda que une las dos puntas del arco de adentro pasa a radio · cos(medio ángulo) del centro
    const { radioInterior, desdeGrados, hastaGrados } = FRENTE_CIENCIAS
    const [medioAngulo, eje] = [((hastaGrados - desdeGrados) / 2) * (Math.PI / 180), ((hastaGrados + desdeGrados) / 2) * (Math.PI / 180)]
    const cuerda = radioInterior * Math.cos(medioAngulo)
    const sobreElEje = (radio) => [PLAZA_PX[0] + radio * Math.cos(eje), PLAZA_PX[1] + radio * Math.sin(eje)]

    // Assert: entre la cuerda y el arco de adentro (hasta unos 10 m de ancho) no hay reserva ni colisión
    expect(radioInterior - cuerda).toBeGreaterThan(15) // en píxeles: la franja existe y mide más de 7 m
    for (const radio of [cuerda + 2, (cuerda + radioInterior) / 2, radioInterior - 2]) {
      expect(reservadoEn(museoCiencias, sobreElEje(radio), 6), `radio ${radio}`).toBe(false)
      expect(chocaEn('museo-ciencias', sobreElEje(radio), 6)).toBe(false)
    }
    // y apenas pasado el arco de adentro, sí
    expect(reservadoEn(museoCiencias, sobreElEje(radioInterior + 2), 6)).toBe(true)
    expect(zonasDeSupresion([museoCiencias]).map((z) => z.poligono)).toEqual(museoCiencias.planta)
  })

  test('los dos cuerpos de atrás van detrás del frente, sin pisarlo más de 3 m', () => {
    const { radioExterior } = FRENTE_CIENCIAS
    for (const cuerpo of Object.values(FONDO_CIENCIAS_PX)) {
      for (const p of cuerpo) expect(metros(p, PLAZA_PX)).toBeGreaterThan(radioExterior * PLANO.metro - 3)
    }
  })

  test('dos plantas estimadas: más alto que Bellas Artes y sin pasar de 14 m', () => {
    expect(Math.max(...verticesEn('museo-ciencias', 6))).toBe(ALTO_CIENCIAS_M)
    expect(ALTO_CIENCIAS_M).toBeGreaterThan(ALTO_MBA_M)
    expect(ALTO_CIENCIAS_M).toBeLessThanOrEqual(14)
  })

  test('declara la contradicción entre el plano de 1936 y las fechas, el rótulo «Museo de Arqueología» y lo que no se modela', () => {
    expect(museoCiencias.fuente).toMatch(/guiaccs\.com\/obras\/museo-de-ciencias/)
    expect(museoCiencias.fuente).toMatch(/24 de julio de 1940/)
    const pendientes = museoCiencias.verificar.join(' ')
    expect(pendientes).toMatch(/Alturas sin fuente/)
    expect(pendientes).toMatch(/El plano de 1936 ya dibuja el edificio/)
    expect(pendientes).toMatch(/Museo de Arqueología/)
    expect(pendientes).toMatch(/columnata curva/)
    expect(pendientes).toMatch(/no prueba el aspecto de 1946/)
  })
})

describe('marcas y fichas de los museos', () => {
  const normales = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = (id) => MARCAS.find((m) => m.id === id)
  const textos = (id) => new Map(FICHAS[id].textos.map(([desde, texto]) => [desde, texto]))

  test('la marca de Bellas Artes sale del hito y conserva sus dos nombres (#93)', () => {
    const m = marca('bellas-artes')
    expect(m.hito).toBe('bellas-artes')
    expect(validarMarcas([m], { hitos: HITOS, plano: PLANO })).toEqual([])
    const n = normales.find((x) => x.id === 'bellas-artes')
    expect(vivaEn(n, 4)).toBe(false)
    expect(nombreEn(n, 5).nombre).toBe('Museo de Bellas Artes (sin inaugurar)')
    expect(nombreEn(n, 6).nombre).toBe('Museo de Bellas Artes')
    expect(m.dudas).not.toMatch(/Hito arquitectónico pendiente/)
  })

  test('el Museo de Ciencias tiene marca solo en 1946, con el rótulo del plano citado', () => {
    const m = marca('museo-ciencias')
    expect(m.hito).toBe('museo-ciencias')
    expect(m.nace).toBe(6)
    expect(validarMarcas([m], { hitos: HITOS, plano: PLANO })).toEqual([])
    const n = normales.find((x) => x.id === 'museo-ciencias')
    for (const epoca of [1, 2, 3, 4, 5]) expect(vivaEn(n, epoca)).toBe(false)
    expect(vivaEn(n, 6)).toBe(true)
    expect(nombreEn(n, 6).nombre).toBe('Museo de Ciencias')
    expect(m.fuente).toMatch(/Museo de Arqueología/)
  })

  test('la ficha de Bellas Artes de 1936 dice que es una envolvente y que el otro museo aún no se dibuja', () => {
    const t = textos('bellas-artes')
    expect([...t.keys()]).toEqual([5, 6])
    expect(t.get(5)).toMatch(/1936/)
    expect(t.get(5)).toMatch(/1938/)
    expect(t.get(5)).toMatch(/Museo de Arqueología/)
    expect(t.get(5)).toMatch(/no lo levanta hasta 1946/)
    expect(t.get(5)).toMatch(/no se dibujan/)
    expect(t.get(6)).toMatch(/20 de febrero de 1938/)
    expect(FICHAS['bellas-artes'].dudas).toMatch(/altura/i)
  })

  test('la ficha del Museo de Ciencias da las dos fechas, el rótulo del plano y lo que no se dibuja', () => {
    const t = textos('museo-ciencias')
    expect([...t.keys()]).toEqual([6])
    expect(t.get(6)).toMatch(/1938/)
    expect(t.get(6)).toMatch(/24 de julio de 1940/)
    expect(t.get(6)).toMatch(/Museo de Arqueología/)
    expect(t.get(6)).toMatch(/no se dibujan/)
    expect(FICHAS['museo-ciencias'].dudas).toMatch(/plano de 1936/)
  })
})
