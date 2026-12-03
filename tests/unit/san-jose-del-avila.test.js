import { describe, test, expect } from 'vitest'
import { sanJoseDelAvila, MARCO, IGLESIA_1936, TEMPLO_1946, ALTO_M } from '../../src/hitos/datos/san-jose-del-avila.js'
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
const ID = 'san-jose-del-avila'

// Lo leído en el plano DCN de 1936 (docs/san-jose-del-avila-georreferencia.json), en píxeles del mosaico.
const DCN36 = {
  muroSur: [[8808, 3937], [8834, 3939]], // el muro sur de la nave, sobre el pórtico
  abside: [8827, 3866], // la clave del ábside, al norte
  naveArriba: [[8814.5, 3878], [8838.5, 3878]],
  brazos: { arribaOeste: [8795, 3901], arribaEste: [8854, 3906], abajoOeste: [8792, 3917], abajoEste: [8852, 3922] },
  simbolo: [[8826, 3885], [8822, 3932]], // la cruz tendida, a lo largo de la nave
  claustro: [8821, 3962], // el muro norte de la casa del claustro, al sur del pórtico
}
// El polígono de la iglesia de hoy en OpenStreetMap (way 1008863447), transformado con tools/geo/geo1936.py
// (ODbL 1.0): un punto de la nave y otro del brazo este. Solo confirman el lugar.
const OSM_PX = [[8818, 3900], [8842, 3917]]

const [ux, uy] = MARCO.eje
const aMetros = ([x, y]) => {
  const [dx, dy] = [(x - MARCO.x) * PLANO.metro, (y - MARCO.y) * PLANO.metro]
  return [dx * ux + dy * uy, -dx * uy + dy * ux]
}
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
const plantaEn = (epoca) => hitosConPlanta().filter((h) => h.id === ID && h.nace <= epoca && !(h.muere && h.muere <= epoca)).flatMap((h) => h.planta)
const dentro = (punto, epoca) => plantaEn(epoca).some((p) => puntoEnPoligono(punto, p))
const reservadoEn = (punto, epoca) => zonasDeSupresion([sanJoseDelAvila])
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

describe('el Santuario de San José del Ávila: la iglesia de 1936 y el templo de 1945 (#343)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === ID)).toEqual([sanJoseDelAvila])
    expect(validarHitos([sanJoseDelAvila], PLANO)).toEqual([])
  })

  test('el eje sigue la cruz del plano de 1936 y entra en la nave hacia el norte, al ábside', () => {
    expect(Math.hypot(...MARCO.eje)).toBeCloseTo(1, 3)
    expect(uy).toBeLessThan(0) // hacia el norte, que en el plano es y menor
    const [[x0, y0], [x1, y1]] = DCN36.simbolo
    const angulo = Math.atan2(x0 - x1, y1 - y0) - Math.atan2(ux, -uy)
    expect(Math.abs(angulo)).toBeLessThan(0.06)
    const [aS0, bS0] = aMetros(DCN36.muroSur[0])
    const [aS1, bS1] = aMetros(DCN36.muroSur[1])
    expect(Math.abs((aS0 + aS1) / 2)).toBeLessThan(1)
    expect(Math.abs((bS0 + bS1) / 2)).toBeLessThan(1)
  })

  test('la planta de 1936 tiene la nave, el ábside y los dos pares de brazos del plano', () => {
    const [aAbside] = aMetros(DCN36.abside)
    expect(Math.abs(IGLESIA_1936.abside.a + IGLESIA_1936.abside.radio - aAbside)).toBeLessThan(1.5)
    const [, bO] = aMetros(DCN36.naveArriba[0])
    const [, bE] = aMetros(DCN36.naveArriba[1])
    expect(Math.abs(bE - bO - IGLESIA_1936.nave.ancho)).toBeLessThan(1)
    for (const [nombre, punta] of Object.entries(DCN36.brazos)) {
      expect(dentro(aPixeles(...aMetros(punta).map((v, i) => (i === 1 ? v - Math.sign(v) * 1 : v))), 5), nombre).toBe(true)
    }
    expect(IGLESIA_1936.brazos).toHaveLength(2)
  })

  test('en 1946 va la cruz latina de un solo crucero, más ancha, que llega a la casa del claustro', () => {
    const brazoAbajo = aPixeles(IGLESIA_1936.brazos[1].a, 14.5)
    expect(dentro(brazoAbajo, 5)).toBe(true)
    expect(dentro(brazoAbajo, 6)).toBe(false) // el par de brazos de abajo no sigue en 1946
    const portico = aPixeles(-5, 0)
    expect(dentro(portico, 5)).toBe(false) // el pórtico de 1936 no se modela
    expect(dentro(portico, 6)).toBe(true) // la nave de 1946 llega hasta la casa
    expect(TEMPLO_1946.nave.ancho).toBeGreaterThan(IGLESIA_1936.nave.ancho)
    expect(TEMPLO_1946.crucero.largo).toBeGreaterThan(25)
  })

  test('los puntos de OpenStreetMap de la iglesia de hoy caen dentro de la planta de 1946', () => {
    for (const p of OSM_PX) expect(dentro(p, 6), String(p)).toBe(true)
  })

  test('no hay geometría antes de 1936 y sí en 1936 y 1946', () => {
    expect([sanJoseDelAvila.nace, sanJoseDelAvila.muere]).toEqual([5, 0])
    for (const epoca of [1, 2, 3, 4]) expect(alturasEn(epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [5, 6]) expect(alturasEn(epoca).length, `época ${epoca}`).toBeGreaterThan(0)
    expect(Math.max(...alturasEn(6))).toBeLessThan(ALTO_M + 8) // sin torres ni cúpula: ninguna fuente las da
  })

  test('la reserva no se mete en la casa del claustro', () => {
    for (const epoca of [5, 6]) expect(reservadoEn(DCN36.claustro, epoca), `época ${epoca}`).toBe(false)
    expect(reservadoEn(aPixeles(10, 0), 4)).toBe(false)
  })

  test('la marca toma el lugar del hito, nace en 1936 y nombra el templo nuevo en 1946', () => {
    const marca = MARCAS.find((m) => m.id === ID)
    expect(marca.hito).toBe(ID)
    const [normalizada] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(normalizada.nace).toBe(5)
    expect(marca.nombres.map(([e]) => e)).toEqual([5, 6])
    expect(marca.fuente).toMatch(/1945/)
  })

  test('la ficha cuenta las dos iglesias y deja dicho lo que no está probado', () => {
    const ficha = FICHAS[ID]
    expect(ficha.textos.map(([e]) => e)).toEqual([5, 6])
    expect(ficha.textos[0][1]).toMatch(/1923/)
    expect(ficha.textos[1][1]).toMatch(/1945/)
    expect(ficha.dudas).toMatch(/1918/)
    expect(ficha.dudas).toMatch(/1889/)
  })
})
