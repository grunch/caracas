import { describe, test, expect } from 'vitest'
import {
  calvario, capillaLourdes, arcoFederacion, CUERPOS_CAPILLA, ALTO_CAPILLA_M, LARGO_CAPILLA_M,
  MEDIDAS_ARCO, ANCHO_ARCO_M, BASAMENTO_ARCO_M, PROPORCIONES_ARCO,
} from '../../src/hitos/datos/calvario.js'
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
// Lo leído en el plano DCN de 1936, en píxeles del mosaico (docs/calvario-georreferencia.json)
const CAPILLA_PX = { fachadaNO: [7366, 6911], fachadaNE: [7379.5, 6913], brazoOeste: [7355.7, 6931], brazoEste: [7382.5, 6933], cabeceraSO: [7361, 6943], cabeceraSE: [7374, 6945] }
const ARCO_PX = {
  interior: { oeste: [7556, 6836.8], este: [7581.5, 6832.2] },
  exterior: { no: [7549.5, 6831], ne: [7585, 6825], se: [7587, 6838.5], so: [7552, 6844.5] },
}
const NODO_OSM_PX = [7574.6, 6824.5] // nodo «Arco de la Federación» (10.5060759, -66.9210080) llevado al mosaico con geo1936

const aPixeles = (h, a, b) => {
  const [ux, uy] = h.eje.map((c) => c / Math.hypot(...h.eje))
  return [h.x + (a * ux - b * uy) / PLANO.metro, h.y + (a * uy + b * ux) / PLANO.metro]
}
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const haciaAdentro = (h, [x, y], cuanto = 0.15) => { const [cx, cy] = [h.x, h.y]; return [x + (cx - x) * cuanto, y + (cy - y) * cuanto] }

function verticesEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const vivos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) vivos.push(datos.posiciones[i * 3 + 1])
  }
  return vivos
}
const cimaEn = (id, epoca) => { const v = verticesEn(id, epoca); return v.length ? Math.max(...v) : null }
const reservadoEn = (h, punto, epoca) => zonasDeSupresion([h]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (id, punto, epoca) => hitosConPlanta().some((h) => h.id === id && h.nace <= epoca && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('El Calvario: los dos hitos están en el mapa (#251)', () => {
  test('la capilla y el arco están en HITOS, una vez cada uno, y pasan la validación', () => {
    for (const h of calvario) expect(HITOS.filter((x) => x.id === h.id)).toEqual([h])
    expect(validarHitos(calvario, PLANO)).toEqual([])
    expect(calvario.map((h) => h.id)).toEqual(['capilla-lourdes', 'arco-federacion'])
  })
})

describe('Capilla de Lourdes', () => {
  test('no existe en 1772 ni en 1843; desde 1889 está en pie y no cambia', () => {
    expect([capillaLourdes.nace, capillaLourdes.muere]).toEqual([3, 0])
    for (const epoca of [1, 2]) {
      expect(verticesEn('capilla-lourdes', epoca)).toEqual([])
      expect(reservadoEn(capillaLourdes, aPixeles(capillaLourdes, 5, 0), epoca)).toBe(false)
      expect(chocaEn('capilla-lourdes', aPixeles(capillaLourdes, 5, 0), epoca)).toBe(false)
    }
    const n = verticesEn('capilla-lourdes', 3).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [4, 5, 6]) expect(verticesEn('capilla-lourdes', epoca).length).toBe(n)
  })

  test('los tres cuerpos son los del plano de 1936: nave, crucero más ancho y cabecera, uno detrás del otro', () => {
    const { nave, crucero, cabecera } = CUERPOS_CAPILLA
    expect(cabecera[0]).toBe(0)
    expect(crucero[0]).toBe(cabecera[1])
    expect(nave[0]).toBe(crucero[1])
    expect(nave[1]).toBe(LARGO_CAPILLA_M)
    expect(crucero[2]).toBeGreaterThan(nave[2])
    expect(cabecera[2]).toBe(nave[2])
    expect(capillaLourdes.planta).toHaveLength(3)
  })

  test('las esquinas del modelo caen a menos de 1,5 m de las leídas en el plano', () => {
    const { nave, crucero, cabecera } = CUERPOS_CAPILLA
    // el eje va de la cabecera (sur) a la fachada (norte): b crece hacia su derecha, que es el este
    const modelo = {
      fachadaNO: aPixeles(capillaLourdes, nave[1], -nave[2] / 2), fachadaNE: aPixeles(capillaLourdes, nave[1], nave[2] / 2),
      brazoOeste: aPixeles(capillaLourdes, (crucero[0] + crucero[1]) / 2, -crucero[2] / 2), brazoEste: aPixeles(capillaLourdes, (crucero[0] + crucero[1]) / 2, crucero[2] / 2),
      cabeceraSO: aPixeles(capillaLourdes, cabecera[0], -cabecera[2] / 2), cabeceraSE: aPixeles(capillaLourdes, cabecera[0], cabecera[2] / 2),
    }
    for (const [nombre, leida] of Object.entries(CAPILLA_PX)) expect(metros(modelo[nombre], leida), nombre).toBeLessThan(1.5)
  })

  test('mide lo que publica la guía CCS dentro de la tolerancia: 9 m de muro y un crucero de unos 14 m', () => {
    expect(ALTO_CAPILLA_M).toBe(9)
    expect(Math.abs(CUERPOS_CAPILLA.crucero[2] - 14)).toBeLessThanOrEqual(1)
    expect(LARGO_CAPILLA_M).toBeGreaterThan(15)
    expect(LARGO_CAPILLA_M).toBeLessThanOrEqual(20)
    for (const parte of capillaLourdes.partes.filter((p) => p.tipo === 'cuerpo')) expect(parte.alto).toBe(ALTO_CAPILLA_M)
  })

  test('la aguja sobresale del muro, pero no pasa del doble de su alto', () => {
    for (const epoca of [3, 4, 5, 6]) {
      const cima = cimaEn('capilla-lourdes', epoca)
      expect(cima).toBeGreaterThan(ALTO_CAPILLA_M + 3)
      expect(cima).toBeLessThanOrEqual(ALTO_CAPILLA_M * 2 + 1.5)
    }
  })

  test('reserva solo su recinto: los tres cuerpos, sin el camino ni el terraplén', () => {
    for (const leida of Object.values(CAPILLA_PX)) expect(reservadoEn(capillaLourdes, haciaAdentro({ x: 7368.5, y: 6928 }, leida), 5)).toBe(true)
    for (const afuera of [aPixeles(capillaLourdes, -6, 0), aPixeles(capillaLourdes, LARGO_CAPILLA_M + 6, 0), aPixeles(capillaLourdes, 8, 12), aPixeles(capillaLourdes, 8, -12)]) {
      expect(reservadoEn(capillaLourdes, afuera, 5)).toBe(false)
    }
  })

  test('declara las tres fechas en disputa, la huella llevada hacia atrás y lo que sale de fotos actuales', () => {
    expect(capillaLourdes.fuente).toMatch(/guiaccs\.com/)
    expect(capillaLourdes.fuente).toMatch(/elarchivo\.org/)
    const pendientes = capillaLourdes.verificar.join(' ')
    for (const año of ['1883', '1885', '1896']) expect(pendientes).toContain(año)
    expect(pendientes).toMatch(/Se lleva hacia atrás la huella de 1936/)
    expect(pendientes).toMatch(/no prueban el aspecto antiguo/)
    expect(pendientes).toMatch(/pináculos/)
  })
})

describe('Arco de la Federación', () => {
  test('no existe hasta 1889 (es de 1895); desde 1911 está en pie y no cambia', () => {
    expect([arcoFederacion.nace, arcoFederacion.muere]).toEqual([4, 0])
    for (const epoca of [1, 2, 3]) {
      expect(verticesEn('arco-federacion', epoca)).toEqual([])
      expect(reservadoEn(arcoFederacion, [arcoFederacion.x, arcoFederacion.y], epoca)).toBe(false)
      expect(chocaEn('arco-federacion', aPixeles(arcoFederacion, 4.4, 0), epoca)).toBe(false)
    }
    const n = verticesEn('arco-federacion', 4).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [5, 6]) expect(verticesEn('arco-federacion', epoca).length).toBe(n)
  })

  test('el cuerpo es el rectángulo interior del plano de 1936 y la reserva, el exterior', () => {
    // Arrange
    const { interior, exterior } = ARCO_PX

    // Assert: el ancho del cuerpo, el eje y el centro salen del rectángulo de adentro
    expect(metros(interior.oeste, interior.este)).toBeCloseTo(ANCHO_ARCO_M, 0)
    expect(metros(aPixeles(arcoFederacion, -ANCHO_ARCO_M / 2, 0), interior.oeste)).toBeLessThan(1)
    expect(metros(aPixeles(arcoFederacion, ANCHO_ARCO_M / 2, 0), interior.este)).toBeLessThan(1)
    // la reserva llega a las cuatro esquinas de afuera (a menos de 1 m) y no pasa de ahí
    const esquinas = { no: [-1, -1], ne: [1, -1], se: [1, 1], so: [-1, 1] }
    for (const [nombre, [sa, sb]] of Object.entries(esquinas)) {
      const modelo = aPixeles(arcoFederacion, (sa * BASAMENTO_ARCO_M.ancho) / 2, (sb * BASAMENTO_ARCO_M.fondo) / 2)
      expect(metros(modelo, exterior[nombre]), nombre).toBeLessThan(1)
    }
    expect(reservadoEn(arcoFederacion, aPixeles(arcoFederacion, 0, BASAMENTO_ARCO_M.fondo / 2 + 2), 5)).toBe(false)
    expect(reservadoEn(arcoFederacion, aPixeles(arcoFederacion, BASAMENTO_ARCO_M.ancho / 2 + 2, 0), 5)).toBe(false)
    expect(reservadoEn(arcoFederacion, aPixeles(arcoFederacion, 0, 0), 5)).toBe(true)
  })

  test('cae a menos de 10 m del nodo de OpenStreetMap, y la coordenada vieja de la marca quedaba a más de 30 m', () => {
    expect(metros([arcoFederacion.x, arcoFederacion.y], NODO_OSM_PX)).toBeLessThan(10)
    expect(metros([arcoFederacion.x, arcoFederacion.y], [7613, 6878])).toBeGreaterThan(30)
  })

  test('las alturas salen de las proporciones de la foto de hacia 1903 por el ancho del plano', () => {
    const { luz, clave, cornisa, cima } = PROPORCIONES_ARCO
    expect(MEDIDAS_ARCO.ancho).toBe(ANCHO_ARCO_M)
    expect(MEDIDAS_ARCO.luz / ANCHO_ARCO_M).toBeCloseTo(luz, 1)
    expect(MEDIDAS_ARCO.altoArco / ANCHO_ARCO_M).toBeCloseTo(clave, 1)
    expect(MEDIDAS_ARCO.altoCornisa / ANCHO_ARCO_M).toBeCloseTo(cornisa, 1)
    for (const epoca of [4, 5, 6]) expect(cimaEn('arco-federacion', epoca) / ANCHO_ARCO_M).toBeCloseTo(cima, 1)
    // el fondo, sin fuente, queda entre los dos rectángulos del plano
    expect(MEDIDAS_ARCO.fondo).toBeGreaterThan(2)
    expect(MEDIDAS_ARCO.fondo).toBeLessThan(BASAMENTO_ARCO_M.fondo)
  })

  test('el camino pasa por el vano: a pie se cruza por el medio y se choca con los dos machones', () => {
    // Arrange
    const { ancho, luz, fondo } = MEDIDAS_ARCO
    const medioDelMachon = (luz / 2 + ancho / 2) / 2

    // Assert: libre todo el ancho de la luz, de lado a lado del fondo
    for (const a of [0, luz / 2 - 0.2, -luz / 2 + 0.2]) for (const b of [0, fondo / 2 - 0.1, -fondo / 2 + 0.1]) expect(chocaEn('arco-federacion', aPixeles(arcoFederacion, a, b), 5), `vano ${a}, ${b}`).toBe(false)
    for (const lado of [-1, 1]) {
      expect(chocaEn('arco-federacion', aPixeles(arcoFederacion, lado * medioDelMachon, 0), 5)).toBe(true)
      expect(chocaEn('arco-federacion', aPixeles(arcoFederacion, lado * (luz / 2 + 0.2), 0), 5)).toBe(true)
      expect(chocaEn('arco-federacion', aPixeles(arcoFederacion, lado * (ancho / 2 - 0.2), 0), 5)).toBe(true)
      expect(chocaEn('arco-federacion', aPixeles(arcoFederacion, lado * (ancho / 2 + 1), 0), 5)).toBe(false)
    }
    expect(arcoFederacion.planta).toHaveLength(2)
  })

  test('declara que el plano no lo rotula, cómo se lo identificó y lo que no se modela', () => {
    expect(arcoFederacion.fuente).toMatch(/commons\.wikimedia\.org/)
    expect(arcoFederacion.fuente).toMatch(/OpenStreetMap contributors, ODbL/)
    expect(arcoFederacion.fuente).toMatch(/que no se leyeron/)
    const pendientes = arcoFederacion.verificar.join(' ')
    expect(pendientes).toMatch(/Ninguna medida del arco está publicada/)
    expect(pendientes).toMatch(/no rotula el arco/)
    expect(pendientes).toMatch(/grupo escultórico/)
    expect(pendientes).toMatch(/Razetti de 1911 no lo dibuja/)
  })
})

describe('marcas y fichas de El Calvario', () => {
  const normales = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = (id) => MARCAS.find((m) => m.id === id)
  const textos = (id) => new Map(FICHAS[id].textos.map(([desde, texto]) => [desde, texto]))

  test('la marca del arco sale del hito y nace con él, en 1911', () => {
    const m = marca('arco-federacion')
    expect(m.hito).toBe('arco-federacion')
    expect(m.nace).toBe(arcoFederacion.nace)
    expect(validarMarcas([m], { hitos: HITOS, plano: PLANO })).toEqual([])
    const n = normales.find((x) => x.id === 'arco-federacion')
    for (const epoca of [1, 2, 3]) expect(vivaEn(n, epoca)).toBe(false)
    for (const epoca of [4, 5, 6]) expect(vivaEn(n, epoca)).toBe(true)
    expect(reservadoEn(arcoFederacion, [m.x ?? arcoFederacion.x, m.y ?? arcoFederacion.y], 5)).toBe(true)
  })

  test('la capilla tiene marca desde 1889, con el nombre de cada plano', () => {
    const m = marca('capilla-lourdes')
    expect(m.hito).toBe('capilla-lourdes')
    expect(m.nace).toBe(3)
    expect(validarMarcas([m], { hitos: HITOS, plano: PLANO })).toEqual([])
    const n = normales.find((x) => x.id === 'capilla-lourdes')
    expect(vivaEn(n, 2)).toBe(false)
    expect(nombreEn(n, 3).nombre).toBe('Capilla de Lourdes')
    expect(nombreEn(n, 5).nombre).toBe('Capilla del Calvario')
    expect(m.fuente).toMatch(/XIII/)
    expect(reservadoEn(capillaLourdes, [m.x ?? capillaLourdes.x, m.y ?? capillaLourdes.y], 5)).toBe(true)
  })

  test('la ficha del arco dice qué se dibuja y qué no, y de dónde salen sus medidas', () => {
    const t = textos('arco-federacion')
    expect([...t.keys()]).toEqual([4])
    expect(t.get(4)).toMatch(/28 de octubre de 1895/)
    expect(t.get(4)).toMatch(/no se dibuja/)
    expect(t.get(4)).toMatch(/foto de hacia 1903/)
    expect(FICHAS['arco-federacion'].dudas).toMatch(/Ninguna medida/)
    expect(FICHAS['arco-federacion'].dudas).not.toMatch(/todavía no tiene un modelo/)
  })

  test('la ficha de la capilla declara la fecha en disputa y la huella llevada hacia atrás', () => {
    const t = textos('capilla-lourdes')
    expect([...t.keys()]).toEqual([3, 5])
    expect(t.get(3)).toMatch(/1883/)
    expect(t.get(3)).toMatch(/1885/)
    expect(t.get(3)).toMatch(/plano de 1936/)
    expect(t.get(5)).toMatch(/Capilla del Calvario/)
    expect(FICHAS['capilla-lourdes'].dudas).toMatch(/fotos actuales/)
  })

  test('la ficha del paseo dice en cada época lo que el mapa no modela', () => {
    const t = textos('calvario')
    expect([...t.keys()]).toEqual([1, 3, 4, 5, 6])
    expect(t.get(1)).toMatch(/cruz/)
    expect(t.get(3)).toMatch(/1873/)
    expect(t.get(3)).not.toMatch(/arco/i)
    expect(t.get(3)).toMatch(/XIII/)
    expect(t.get(3)).toMatch(/no se modelan/)
    expect(t.get(4)).toMatch(/1895/)
    expect(t.get(5)).toMatch(/Paseo Independencia/)
    expect(t.get(6)).toMatch(/1946/)
    expect(marca('calvario').fuente).not.toMatch(/templo XII /)
  })
})
