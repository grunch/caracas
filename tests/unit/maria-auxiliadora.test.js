import { describe, test, expect } from 'vitest'
import {
  mariaAuxiliadora, MARCO, TEMPLO_1911, NAVE, CRUCERO, ABSIDE, ALTO_M,
} from '../../src/hitos/datos/maria-auxiliadora.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
const ID = 'maria-auxiliadora'

// Lo leído en el plano DCN de 1936 (docs/maria-auxiliadora-georreferencia.json), en píxeles del mosaico.
const DCN = {
  muroOeste: [[12510, 7196], [12507, 7219]],
  crucero: { noroeste: [12566, 7171], noreste: [12590, 7174], sureste: [12571, 7265], suroeste: [12545, 7261] },
  absideEste: [12595, 7222],
  simbolo: [[12520, 7206], [12577, 7216]], // la cruz tendida del DCN, a lo largo de la nave
  colegio: [12558, 7270], // el borde norte del bloque del colegio, al sur del crucero
  casaAlEste: [12597, 7222], // el borde oeste de la casa suelta al este del ábside
}
// Los dos polígonos de la iglesia de hoy en OpenStreetMap (way 1369754014 y 1369754015), transformados con
// tools/geo/geo1936.py (ODbL 1.0): un punto de cada uno, dentro de la huella de 1936.
const OSM_PX = [[12540, 7201], [12575, 7185]] // uno en la nave y otro en el brazo norte del crucero

const [ux, uy] = MARCO.eje
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
const aMetros = ([x, y]) => {
  const [dx, dy] = [(x - MARCO.x) * PLANO.metro, (y - MARCO.y) * PLANO.metro]
  return [dx * ux + dy * uy, -dx * uy + dy * ux]
}
const plantaEn = (epoca) => hitosConPlanta().filter((h) => h.id === ID && h.nace <= epoca && !(h.muere && h.muere <= epoca)).flatMap((h) => h.planta)
const dentro = (punto, epoca) => plantaEn(epoca).some((p) => puntoEnPoligono(punto, p))
const reservadoEn = (punto, epoca) => zonasDeSupresion([mariaAuxiliadora])
  .some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))

function alturasEn(epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === ID)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}

describe('María Auxiliadora de los salesianos, en Sarría, de 1911 a 1946 (#338)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === ID)).toEqual([mariaAuxiliadora])
    expect(validarHitos([mariaAuxiliadora], PLANO)).toEqual([])
  })

  test('el eje sigue la cruz tendida del plano de 1936: la fachada al oeste, sobre la calle Norte 17', () => {
    expect(Math.hypot(...MARCO.eje)).toBeCloseTo(1, 3)
    const [[x0, y0], [x1, y1]] = DCN.simbolo
    const angulo = Math.atan2(y1 - y0, x1 - x0) - Math.atan2(uy, ux)
    expect(Math.abs(angulo)).toBeLessThan(0.05)
    const [a0, b0] = aMetros(DCN.muroOeste[0])
    const [a1, b1] = aMetros(DCN.muroOeste[1])
    expect(Math.abs(a0)).toBeLessThan(1)
    expect(Math.abs(a1)).toBeLessThan(1)
    expect(Math.abs((b0 + b1) / 2)).toBeLessThan(1.5) // la fachada cae en el medio del muro oeste
  })

  test('la planta de 1936 es la cruz del plano: nave, crucero largo y ábside al este', () => {
    for (const [nombre, esquina] of Object.entries(DCN.crucero)) {
      const [a, b] = aMetros(esquina)
      expect(a, nombre).toBeGreaterThan(CRUCERO.a - CRUCERO.ancho / 2 - 1.5)
      expect(a, nombre).toBeLessThan(CRUCERO.a + CRUCERO.ancho / 2 + 1.5)
      expect(Math.abs(b - CRUCERO.b), nombre).toBeGreaterThan(CRUCERO.largo / 2 - 2)
      expect(Math.abs(b - CRUCERO.b), nombre).toBeLessThan(CRUCERO.largo / 2 + 2)
    }
    const [aAbside] = aMetros(DCN.absideEste)
    expect(Math.abs(ABSIDE.a + ABSIDE.radio - aAbside)).toBeLessThan(1.5)
    expect(NAVE.largo).toBeCloseTo(CRUCERO.a + CRUCERO.ancho / 2, 0)
    expect(CRUCERO.largo).toBeGreaterThan(3 * NAVE.ancho) // el brazo norte-sur es el largo, como lo dibuja el plano
  })

  test('los puntos de OpenStreetMap de la iglesia de hoy caen dentro de la planta de 1936', () => {
    for (const p of OSM_PX) expect(dentro(p, 5), String(p)).toBe(true)
  })

  test('en 1911 va el bloque rojo (17) de Razetti y desde 1936 la cruz del DCN', () => {
    const fondo1911 = aPixeles(15, TEMPLO_1911.b + TEMPLO_1911.ancho / 2 - 1) // en el bloque, entre la nave y el brazo sur
    expect(dentro(fondo1911, 4)).toBe(true)
    expect(dentro(fondo1911, 5)).toBe(false) // el bloque de Razetti no pasa a 1936
    const extremoNorte = aPixeles(CRUCERO.a, CRUCERO.b - CRUCERO.largo / 2 + 1)
    expect(dentro(extremoNorte, 4)).toBe(false) // ni la cruz de 1936 vuelve a 1911
    expect(dentro(extremoNorte, 5)).toBe(true)
    expect(dentro(extremoNorte, 6)).toBe(true)
  })

  test('no hay geometría antes de 1911 y sí en 1911, 1936 y 1946', () => {
    expect([mariaAuxiliadora.nace, mariaAuxiliadora.muere]).toEqual([4, 0])
    for (const epoca of [1, 2, 3]) expect(alturasEn(epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [4, 5, 6]) expect(alturasEn(epoca).length, `época ${epoca}`).toBeGreaterThan(0)
    expect(Math.max(...alturasEn(5))).toBeLessThan(ALTO_M + 6) // sin torres ni cúpula: ninguna fuente las da
  })

  test('la reserva no toca el colegio ni la casa del este, y deja libre la calle', () => {
    for (const epoca of [4, 5, 6]) {
      expect(reservadoEn(DCN.colegio, epoca), `colegio, época ${epoca}`).toBe(false)
      expect(reservadoEn(DCN.casaAlEste, epoca), `casa del este, época ${epoca}`).toBe(false)
      expect(reservadoEn(aPixeles(-2, 0), epoca), `calle, época ${epoca}`).toBe(false)
    }
    // las esquinas entre los brazos de la cruz quedan fuera de la reserva de 1936
    expect(reservadoEn(aPixeles(10, -18), 5)).toBe(false)
    expect(reservadoEn(aPixeles(10, 18), 5)).toBe(false)
    expect(reservadoEn(aPixeles(10, 0), 3)).toBe(false)
  })

  test('la marca toma el lugar del hito, nace en 1911 y cambia de nombre con la basílica', () => {
    const marca = MARCAS.find((m) => m.id === ID)
    expect(marca.hito).toBe(ID)
    const [normalizada] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(normalizada.nace).toBe(4)
    expect(marca.nombres.map(([e]) => e)).toEqual([4, 5])
    expect(marca.fuente).toMatch(/Razetti/)
    expect(marca.fuente).toMatch(/Capilla Salesianos/)
  })

  test('el colegio no lleva marca propia sobre el tejido genérico (R9): lo cuenta la ficha', () => {
    expect(MARCAS.find((m) => m.id === 'colegio-salesiano')).toBeUndefined()
    expect(FICHAS[ID].textos[0][1]).toMatch(/Colegio Salesiano/)
  })

  test('las fichas cuentan lo que dicen las fuentes y marcan lo que no está probado', () => {
    const ficha = FICHAS[ID]
    expect(ficha.textos.map(([e]) => e)).toEqual([4, 5])
    expect(ficha.textos[1][1]).toMatch(/1926/)
    expect(ficha.dudas).toMatch(/1911/)
  })
})
