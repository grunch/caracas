import { describe, test, expect } from 'vitest'
import { hipodromo, PISTAS, MARCO_1936, ALTO_PISTA_M, anilloDePista } from '../../src/hitos/datos/hipodromo.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { poligonosConVida } from '../../src/hitos/datos/fases-geometricas.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
// Puntos leídos en los planos, en píxeles del mosaico (docs/paraiso-georreferencia.json)
const PISTA_1936_PX = { norte1: [4935, 10028], norte2: [5974, 9613], sur1: [5074, 10359], sur2: [6082, 9967], este: [6181, 9744] }
const PISTA_1911_PX = { oeste: [5270, 9886], este: [6192, 9921], norte: [6010, 9535], sur: [5453, 10272] } // esquinas del rectángulo mínimo de la línea interior
const CAMPO_1936_PX = [5534, 9985] // el centro del campo: ni pista ni casa
const REDOMA_1911_PX = [5385, 10570] // el monumento sin nombre del plano de 1911: fuera de la pista

const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
/** Del marco propio de una pista (metros) a píxeles del mosaico, como hace src/hitos/datos/hipodromo.js. */
const aPixelesDe = (pista, [a, b]) => {
  const g = (pista.angulo * Math.PI) / 180
  return [pista.centroPx[0] + (a * Math.cos(g) - b * Math.sin(g)) / PLANO.metro, pista.centroPx[1] + (a * Math.sin(g) + b * Math.cos(g)) / PLANO.metro]
}
const area = (poligono) => Math.abs(poligono.reduce((s, [x, y], i) => { const [x1, y1] = poligono[(i + 1) % poligono.length]; return s + x * y1 - x1 * y }, 0) / 2) * PLANO.metro ** 2
const esConvexo = (poligono) => {
  const signos = poligono.map(([x, y], i) => {
    const [[x1, y1], [x2, y2]] = [poligono[(i + 1) % poligono.length], poligono[(i + 2) % poligono.length]]
    const giro = (x1 - x) * (y2 - y1) - (y1 - y) * (x2 - x1)
    return Math.abs(giro) < 1e-6 ? 0 : Math.sign(giro)
  }).filter((s) => s !== 0) // los vértices alineados (las rectas del estadio) no cuentan
  return signos.length > 0 && signos.every((s) => s === signos[0])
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
const reservadoEn = (punto, epoca) => zonasDeSupresion([hipodromo]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const sinArbolEn = (punto, epoca) => poligonosConVida(hipodromo, 'sinArboles').some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
/** La distancia de un punto al estadio exterior de una pista, en metros (positiva afuera). */
function distanciaAlEstadio(pista, [px, py]) {
  const g = (pista.angulo * Math.PI) / 180
  const [dx, dy] = [(px - pista.centroPx[0]) * PLANO.metro, (py - pista.centroPx[1]) * PLANO.metro]
  const [a, b] = [dx * Math.cos(g) + dy * Math.sin(g), -dx * Math.sin(g) + dy * Math.cos(g)]
  const recta = (pista.largo - pista.ancho) / 2
  const qa = Math.max(Math.abs(a) - recta, 0)
  return Math.hypot(qa, b) - pista.ancho / 2
}

describe('el hipódromo de El Paraíso está en el mapa como suelo propio (#266)', () => {
  test('está en HITOS una sola vez y pasa la validación; no tiene planta (la pista se cruza a pie)', () => {
    expect(HITOS.filter((h) => h.id === 'hipodromo')).toEqual([hipodromo])
    expect(validarHitos([hipodromo], PLANO)).toEqual([])
    expect(hipodromo.planta).toEqual([])
    expect(hitosConPlanta().some((h) => h.id === 'hipodromo')).toBe(false)
  })

  test('no existe hasta 1889; la pista de 1911 vive solo en 1911 y la de 1936, en 1936 y 1946', () => {
    expect([hipodromo.nace, hipodromo.muere]).toEqual([4, 0])
    for (const epoca of [1, 2, 3]) {
      expect(verticesEn('hipodromo', epoca)).toEqual([])
      expect(reservadoEn(CAMPO_1936_PX, epoca)).toBe(false)
    }
    expect(PISTAS[1911]).toMatchObject({ nace: 4, muere: 5 })
    expect(PISTAS[1936]).toMatchObject({ nace: 5, muere: 0 })
    const n1911 = verticesEn('hipodromo', 4).length
    const n1936 = verticesEn('hipodromo', 5).length
    expect(n1911).toBeGreaterThan(0)
    expect(n1936).toBeGreaterThan(n1911) // más tramos: la pista es más larga
    expect(verticesEn('hipodromo', 6).length).toBe(n1936)
  })

  test('es solo suelo: dos partes «prismas» de 15 cm, una por plano, con cuadros convexos', () => {
    expect(hipodromo.partes).toHaveLength(2)
    for (const parte of hipodromo.partes) {
      expect(parte.tipo).toBe('prismas')
      expect(parte.alto).toBe(ALTO_PISTA_M)
      expect(parte.sobreTerreno).toBe(true) // cada vértice toma la cota del terreno: la pista ni flota ni se entierra
      for (const poligono of parte.poligonos) expect(esConvexo(poligono)).toBe(true)
    }
    for (const epoca of [4, 5, 6]) expect(Math.max(...verticesEn('hipodromo', epoca))).toBeLessThan(1)
  })
})

describe('las pistas son las de los planos', () => {
  test('la de 1936 pasa a menos de 6 m de los puntos leídos en las rectas y en el extremo este', () => {
    for (const [nombre, punto] of Object.entries(PISTA_1936_PX)) expect(Math.abs(distanciaAlEstadio(PISTAS[1936], punto)), nombre).toBeLessThan(6)
  })

  test('la de 1911 cabe en el rectángulo mínimo de su línea interior, con la pista por fuera', () => {
    const { oeste, este, norte, sur } = PISTA_1911_PX
    // las diagonales del rectángulo mínimo de la línea interior (409 × 214 m) miden lo que la pista exterior menos su ancho
    const diagonal = Math.hypot(PISTAS[1911].largo - 2 * 3, PISTAS[1911].ancho - 2 * 3)
    expect(Math.abs(metros(oeste, este) - diagonal)).toBeLessThan(8)
    expect(Math.abs(metros(norte, sur) - diagonal)).toBeLessThan(8)
    const centro = [(oeste[0] + este[0]) / 2, (oeste[1] + este[1]) / 2]
    expect(metros(centro, PISTAS[1911].centroPx)).toBeLessThan(5)
    expect(PISTAS[1911].largo - PISTAS[1911].ancho).toBeGreaterThan(100) // rectas largas: no es un círculo
  })

  test('las dos pistas difieren: la de 1936 es más larga y está corrida al oeste; la marca lo dice', () => {
    expect(PISTAS[1936].largo).toBeGreaterThan(PISTAS[1911].largo + 200)
    expect(PISTAS[1936].centroPx[0]).toBeLessThan(PISTAS[1911].centroPx[0] - 150)
    const { contorno } = anilloDePista(PISTAS[1936])
    expect(esConvexo(contorno)).toBe(true)
    expect(area(contorno)).toBeGreaterThan(90_000)
    expect(area(contorno)).toBeLessThan(130_000) // unas 10 ha según FAC y la Fundación Polar: la pista las abarca
  })

  test('reserva el óvalo entero de cada pista y nada fuera: el campo sin casas, los árboles solo fuera de la pista', () => {
    expect(reservadoEn(CAMPO_1936_PX, 5)).toBe(true)
    expect(reservadoEn(CAMPO_1936_PX, 4)).toBe(true) // el centro de 1936 cae dentro del óvalo de 1911
    expect(reservadoEn(REDOMA_1911_PX, 4)).toBe(false)
    expect(reservadoEn(REDOMA_1911_PX, 5)).toBe(false)
    expect(reservadoEn([4800, 10200], 5)).toBe(false)
    expect(sinArbolEn(CAMPO_1936_PX, 5)).toBe(false) // el campo interior conserva sus árboles
    const sobreLaPista = anilloDePista(PISTAS[1936]).cuadros[0]
    const medio = sobreLaPista.reduce(([sx, sy], [x, y]) => [sx + x / 4, sy + y / 4], [0, 0])
    expect(sinArbolEn(medio, 5)).toBe(true)
    expect(sinArbolEn(medio, 4)).toBe(false) // en 1911 la pista era otra
    // la ampliación del oeste de 1936 no está reservada en 1911; el borde sur del óvalo de 1911 (más ancho) no lo está en 1936
    const oeste1936 = aPixelesDe(PISTAS[1936], [-300, 0])
    const sur1911 = aPixelesDe(PISTAS[1911], [0, 100])
    expect(reservadoEn(oeste1936, 5)).toBe(true)
    expect(reservadoEn(oeste1936, 4)).toBe(false)
    expect(reservadoEn(sur1911, 4)).toBe(true)
    expect(reservadoEn(sur1911, 5)).toBe(false)
  })

  test('declara las dos pistas, el ancho nominal, las tribunas sin dibujar y la foto cuestionada', () => {
    expect(hipodromo.fuente).toMatch(/fundaayc\.com\/2018\/01\/31/)
    expect(hipodromo.fuente).toMatch(/cronologia_hv/)
    const pendientes = hipodromo.verificar.join(' ')
    expect(pendientes).toMatch(/Dos pistas porque los planos dibujan dos/)
    expect(pendientes).toMatch(/ancho de la pista \(12 m\) es nominal/)
    expect(pendientes).toMatch(/No se dibujan las tribunas/)
    expect(pendientes).toMatch(/hipódromo de Maracay/)
  })
})

describe('marca y fichas de El Paraíso', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = marcas.find((m) => m.id === 'hipodromo')
  const paraiso = marcas.find((m) => m.id === 'el-paraiso')

  test('la marca del hipódromo sale del hito y conserva sus dos nombres', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca.hito).toBe('hipodromo')
    expect([marca.px, marca.py]).toEqual([MARCO_1936.x, MARCO_1936.y])
    expect([marca.nace, marca.naceHito]).toEqual([4, 4])
    expect(vivaEn(marca, 3)).toBe(false)
    expect(nombreEn(marca, 4).nombre).toBe('Hipódromo del Paraíso')
    expect(nombreEn(marca, 5).nombre).toBe('Hipódromo Nacional')
    expect(marca.dudas).toMatch(/Solo se dibuja la pista/)
  })

  test('no hay marcas de La India ni de Washington: sus emplazamientos no se georreferenciaron', () => {
    // la «plaza-washington» del centro (#390, entre Santa Teresa y el Teatro Nacional) es otra plaza
    expect(marcas.some((m) => /india|washington/i.test(m.id) && m.id !== 'plaza-washington')).toBe(false)
    expect(marcas.find((m) => m.id === 'plaza-washington')?.hito).toBe('plaza-washington')
    expect(FICHAS['el-paraiso'].dudas).toMatch(/no se georreferencian/)
  })

  test('las fichas dicen qué dibuja cada plano, qué no se dibuja y qué queda como candidato', () => {
    const texto = (m, ficha, epoca) => contenidoDeFicha({ marca: m, ficha, epoca }).parrafos[0].texto
    const fh = FICHAS.hipodromo
    expect(fh.textos.map(([desde]) => desde)).toEqual([4, 5, 6])
    expect(texto(marca, fh, 4)).toMatch(/1908/)
    expect(texto(marca, fh, 4)).toMatch(/415 × 220 m/)
    expect(texto(marca, fh, 4)).toMatch(/tribunas y edificios no se dibujan/)
    expect(texto(marca, fh, 5)).toMatch(/690 × 185 m/)
    expect(texto(marca, fh, 5)).toMatch(/No se halló fuente escrita de esa ampliación/)
    expect(texto(marca, fh, 6)).toMatch(/Caballerizas/)
    expect(fh.dudas).toMatch(/Maracay/)
    const fp = FICHAS['el-paraiso']
    expect(texto(paraiso, fp, 4)).toMatch(/21 de agosto de 1911/)
    expect(texto(paraiso, fp, 4)).toMatch(/no se comprobó que sea ese cruce/)
    expect(texto(paraiso, fp, 5)).toMatch(/dos plazas gemelas/)
    expect(texto(paraiso, fp, 5)).toMatch(/no pone ninguna estatua/)
  })
})
