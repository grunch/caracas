import { describe, test, expect } from 'vitest'
import { cuadraBolivar, MARCO, LOTE, PATIO, CRUJIAS, ALTO_M } from '../../src/hitos/datos/cuadra-bolivar.js'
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

// Lo leído en los planos, en píxeles del mosaico de 1936 (docs/cuadra-bolivar-georreferencia.json).
// La línea de fachada y el fondo salen del plano DCN de 1936; los costados, del Razetti de 1911.
const FACHADA_PX = [[8420, 9171], [8520, 9188.6]] // la línea de fachada sobre la calle de Bárcenas a Las Piedras
const FONDO_PX = [[8435, 9228], [8510, 9243]] // el borde trasero de lo edificado
const COSTADOS_PX = { oeste: 8406, este: 8513 } // los muros medianeros que dibuja el plano de 1911
const PATIO_PX = [[8450, 9195], [8480, 9205]] // dos puntos del blanco que el plano de 1936 deja dentro del lote
const BARCENAS_PX = [8394.5, 9146] // la esquina: queda en la calle, fuera del lote
const OSM_PX = [[8537.6, 9172.1], [8530.7, 9214.5], [8526.9, 9237], [8405, 9217.2], [8415.7, 9152.3]] // way 230383776

const [ux, uy] = MARCO.eje
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
/** Distancia en metros de un punto a la recta que pasa por p y q. */
const aLaRecta = ([px, py], [qx, qy], [x, y]) => {
  const [dx, dy] = [qx - px, qy - py]
  return (Math.abs(dx * (py - y) - dy * (px - x)) / Math.hypot(dx, dy)) * PLANO.metro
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
const reservadoEn = (punto, epoca) => zonasDeSupresion([cuadraBolivar]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (punto, epoca) => hitosConPlanta().some((h) => h.id === 'cuadra-bolivar' && h.nace <= epoca && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('la Cuadra de Bolívar está en el mapa (#369)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'cuadra-bolivar')).toEqual([cuadraBolivar])
    expect(validarHitos([cuadraBolivar], PLANO)).toEqual([])
  })

  test('no existe en 1772; desde 1843 está en pie y no cambia hasta 1946', () => {
    expect([cuadraBolivar.nace, cuadraBolivar.muere]).toEqual([2, 0])
    expect(verticesEn('cuadra-bolivar', 1)).toEqual([])
    expect(reservadoEn(aPixeles(0, 0), 1)).toBe(false)
    expect(chocaEn(aPixeles(0, -10), 1)).toBe(false)
    const n = verticesEn('cuadra-bolivar', 2).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [3, 4, 5, 6]) expect(verticesEn('cuadra-bolivar', epoca).length).toBe(n)
  })
})

describe('la planta sale de los planos de 1911 y 1936', () => {
  test('la crujía de la calle cae sobre la línea de fachada de 1936, a menos de 1,5 m', () => {
    const noroeste = aPixeles(-LOTE.largo / 2, -LOTE.ancho / 2)
    const noreste = aPixeles(LOTE.largo / 2, -LOTE.ancho / 2)
    for (const leida of FACHADA_PX) expect(aLaRecta(noroeste, noreste, leida), String(leida)).toBeLessThan(1.5)
  })

  test('el fondo de lo edificado cae sobre el borde trasero leído en 1936, a menos de 2 m', () => {
    const suroeste = aPixeles(-LOTE.largo / 2, LOTE.ancho / 2)
    const sureste = aPixeles(LOTE.largo / 2, LOTE.ancho / 2)
    for (const leida of FONDO_PX) expect(aLaRecta(suroeste, sureste, leida), String(leida)).toBeLessThan(2)
  })

  test('los costados caen sobre los muros medianeros del plano de 1911, a menos de 1 m', () => {
    expect(Math.abs(aPixeles(-LOTE.largo / 2, -LOTE.ancho / 2)[0] - COSTADOS_PX.oeste) * PLANO.metro).toBeLessThan(1)
    expect(Math.abs(aPixeles(LOTE.largo / 2, -LOTE.ancho / 2)[0] - COSTADOS_PX.este) * PLANO.metro).toBeLessThan(1)
  })

  test('el patio es el blanco del plano de 1936: se camina y las dos crujías chocan', () => {
    for (const punto of PATIO_PX) expect(chocaEn(punto, 5), String(punto)).toBe(false)
    for (const { a0, a1, b0, b1 } of CRUJIAS) expect(chocaEn(aPixeles((a0 + a1) / 2, (b0 + b1) / 2), 5)).toBe(true)
    expect(PATIO.b1 - PATIO.b0).toBeCloseTo(14, 1)
    expect(PATIO.a1 - PATIO.a0).toBeCloseTo(LOTE.largo, 1)
  })

  test('las dos crujías y el patio cubren el lote sin pisarse', () => {
    const area = ({ a0, a1, b0, b1 }) => (a1 - a0) * (b1 - b0)
    expect(CRUJIAS.reduce((s, c) => s + area(c), 0) + area(PATIO)).toBeCloseTo(LOTE.largo * LOTE.ancho, 1)
    expect(cuadraBolivar.planta).toHaveLength(CRUJIAS.length)
    expect(cuadraBolivar.partes).toHaveLength(CRUJIAS.length)
    for (const c of CRUJIAS) {
      expect(c.b0).toBeGreaterThanOrEqual(-LOTE.ancho / 2)
      expect(c.b1).toBeLessThanOrEqual(LOTE.ancho / 2)
    }
  })

  test('la huella de hoy de OpenStreetMap mide casi lo mismo y cae dentro del error del calce', () => {
    const lados = OSM_PX.map((p, i) => metros(p, OSM_PX[(i + 1) % OSM_PX.length]))
    expect(Math.abs(Math.max(...lados) - LOTE.largo)).toBeLessThan(8) // 61,7 m de OSM contra 54 del plano
    // el centro de área del polígono (fórmula del zapatero), no el promedio de los vértices
    let [a2, sx, sy] = [0, 0, 0]
    for (let i = 0; i < OSM_PX.length; i++) {
      const [[x0, y0], [x1, y1]] = [OSM_PX[i], OSM_PX[(i + 1) % OSM_PX.length]]
      const f = x0 * y1 - x1 * y0
      a2 += f; sx += (x0 + x1) * f; sy += (y0 + y1) * f
    }
    expect(metros([sx / (3 * a2), sy / (3 * a2)], [MARCO.x, MARCO.y])).toBeLessThan(12) // el p90 del calce de 1911
  })
})

describe('volumen y reserva', () => {
  test('es de un solo nivel con techo de tejas: cada crujía es un «cuerpo» con tejado', () => {
    for (const parte of cuadraBolivar.partes) {
      expect(parte.tipo).toBe('cuerpo')
      expect(parte.alto).toBe(ALTO_M)
      expect(parte.techo).toBeUndefined() // a dos aguas, de teja (el techo por omisión de la parte)
      expect(parte.altoTecho).toBeLessThanOrEqual(2.5)
    }
    for (const epoca of [2, 6]) {
      const cima = Math.max(...verticesEn('cuadra-bolivar', epoca))
      expect(cima).toBeGreaterThan(ALTO_M)
      expect(cima).toBeLessThanOrEqual(ALTO_M + 2.5)
    }
  })

  test('los cuerpos caen donde dice la planta: el eje gira una sola vez', () => {
    // la guardia de #408: si los polígonos se armaran en píxeles del mosaico pasados a metros, matrizDeMarco
    // volvería a aplicar el eje y el volumen saldría girado respecto de su planta y de su reserva.
    const { desde, hasta } = datos.rangos.find((r) => r.id === 'cuadra-bolivar')
    const construidos = []
    for (let i = desde; i < hasta; i++) construidos.push([datos.posiciones[i * 3], datos.posiciones[i * 3 + 2]])
    for (const [px, py] of cuadraBolivar.planta.flat()) {
      const { x, z } = coords.aMundo(px, py)
      const cerca = Math.min(...construidos.map(([cx, cz]) => Math.hypot(cx - x, cz - z)))
      expect(cerca, `esquina ${px},${py}`).toBeLessThan(0.1)
    }
  })

  test('reserva el lote entero (patio incluido) y nada más: ni la calle ni la esquina de Bárcenas', () => {
    for (const punto of PATIO_PX) expect(reservadoEn(punto, 2), String(punto)).toBe(true)
    expect(reservadoEn(BARCENAS_PX, 5)).toBe(false)
    for (const afuera of [aPixeles(LOTE.largo / 2 + 4, 0), aPixeles(-LOTE.largo / 2 - 4, 0), aPixeles(0, LOTE.ancho / 2 + 4), aPixeles(0, -LOTE.ancho / 2 - 4)]) {
      expect(reservadoEn(afuera, 5), String(afuera)).toBe(false)
    }
    expect(cuadraBolivar.sinArboles).toEqual(cuadraBolivar.suprime)
    expect(cuadraBolivar.solarCompleto).toBe(true)
  })

  test('declara lo que no tiene fuente: alturas, la planta llevada hacia atrás y lo que discrepan los planos', () => {
    expect(cuadraBolivar.fuente).toMatch(/bibliofep\.fundacionempresaspolar\.org\/dhv\/entradas\/c\/cuadra-bolivar/)
    expect(cuadraBolivar.fuente).toMatch(/guiaccs\.com\/obras\/cuadra-de-bolivar/)
    const pendientes = cuadraBolivar.verificar.join(' ')
    expect(pendientes).toMatch(/Alturas sin fuente/)
    expect(pendientes).toMatch(/se lleva hacia atrás/)
    expect(pendientes).toMatch(/1911 y el de 1936 no dibujan lo mismo/)
    expect(pendientes).toMatch(/reconstrucción/)
    expect(pendientes).toMatch(/parcelad/)
  })
})

describe('marca y ficha', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = marcas.find((m) => m.id === 'cuadra-bolivar')

  test('la marca sale del hito, nace en 1843 y lleva el nombre en todas sus épocas', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca.hito).toBe('cuadra-bolivar')
    expect([marca.nace, marca.naceHito]).toEqual([2, 2])
    expect(vivaEn(marca, 1)).toBe(false)
    for (const epoca of [2, 3, 4, 5, 6]) {
      expect(vivaEn(marca, epoca)).toBe(true)
      expect(nombreEn(marca, epoca).nombre).toBe('Cuadra de Bolívar')
    }
    expect(marca.fuente).toMatch(/cuadra-bolivar/)
    expect(marca.dudas).toMatch(/1772/)
  })

  test('la ficha tiene un párrafo por época y cada uno dice qué dibuja el plano de esa época', () => {
    const ficha = FICHAS['cuadra-bolivar']
    expect(ficha.textos.map(([desde]) => desde)).toEqual([2, 3, 4, 5, 6])
    const texto = (epoca) => contenidoDeFicha({ marca, ficha, epoca }).parrafos[0].texto
    expect(texto(2)).toMatch(/1786/)
    expect(texto(2)).toMatch(/llevada hacia atrás/)
    expect(texto(4)).toMatch(/Razetti de 1911/)
    expect(texto(5)).toMatch(/1936/)
    expect(texto(6)).toMatch(/1941/)
    expect(ficha.dudas).toMatch(/1750/)
    expect(ficha.dudas).toMatch(/reconstrucción/)
    expect(ficha.hoy).toMatch(/museo/i)
  })
})
