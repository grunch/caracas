import { describe, test, expect } from 'vitest'
import { institutoAnatomico, MARCO, BLOQUE, ALAS, ALTO_M } from '../../src/hitos/datos/instituto-anatomico.js'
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
// Lo leído en el plano DCN de 1936, en píxeles del mosaico (docs/instituto-anatomico-georreferencia.json)
const ESQUINAS_PX = {
  'norte-noroeste': [9957, 4650], 'norte-noreste': [10046, 4673],
  'sur-noroeste': [9950, 4689], 'sur-sureste': [10001, 4724],
}
const HOSPITAL_VARGAS_PX = [9796, 4503] // el centro del hospital vecino: su solar no se toca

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
const reservadoEn = (punto, epoca) => zonasDeSupresion([institutoAnatomico]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (punto, epoca) => hitosConPlanta().some((h) => h.id === 'instituto-anatomico' && h.nace <= epoca && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('el Instituto Anatómico está en el mapa (#354)', () => {
  test('está en HITOS una sola vez, al final, y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'instituto-anatomico')).toEqual([institutoAnatomico])
    expect(validarHitos([institutoAnatomico], PLANO)).toEqual([])
  })

  test('no existe antes de 1911; desde 1911 está en pie y no cambia hasta 1946', () => {
    expect([institutoAnatomico.nace, institutoAnatomico.muere]).toEqual([4, 0])
    for (const epoca of [1, 2, 3]) {
      expect(verticesEn('instituto-anatomico', epoca)).toEqual([])
      expect(reservadoEn(aPixeles(0, 0), epoca)).toBe(false)
      expect(chocaEn(aPixeles(0, -9.5), epoca)).toBe(false)
    }
    const n = verticesEn('instituto-anatomico', 4).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [5, 6]) expect(verticesEn('instituto-anatomico', epoca).length).toBe(n)
  })
})

describe('la planta es el rayado «Escuela de Medicina» del plano de 1936', () => {
  test('las esquinas de las alas norte y sur caen a menos de 2 m de las leídas', () => {
    const modelo = {
      'norte-noroeste': aPixeles(ALAS.norte.a0, ALAS.norte.b0),
      'norte-noreste': aPixeles(ALAS.norte.a1, ALAS.norte.b0),
      'sur-noroeste': aPixeles(ALAS.sur.a0, ALAS.sur.b0),
      'sur-sureste': aPixeles(ALAS.sur.a1, ALAS.sur.b1),
    }
    for (const [nombre, leida] of Object.entries(ESQUINAS_PX)) expect(metros(modelo[nombre], leida), nombre).toBeLessThan(2)
  })

  test('las alas no se pisan, chocan, y los patios entre ellas se caminan', () => {
    const alas = Object.values(ALAS)
    for (const ala of alas) expect(chocaEn(aPixeles((ala.a0 + ala.a1) / 2, (ala.b0 + ala.b1) / 2), 4)).toBe(true)
    for (let i = 0; i < alas.length; i++) {
      for (let j = i + 1; j < alas.length; j++) {
        const [p, q] = [alas[i], alas[j]]
        const cruza = p.a0 < q.a1 && q.a0 < p.a1 && p.b0 < q.b1 && q.b0 < p.b1
        expect(cruza, `alas ${i} y ${j}`).toBe(false)
      }
    }
    // el patio del oeste, el del este y el jardín del sur quedan dentro del solar y no chocan
    for (const [a, b] of [[-11, 0], [17, 0], [13, 12]]) expect(chocaEn(aPixeles(a, b), 4), `patio en ${a},${b}`).toBe(false)
  })

  test('el bloque envolvente cubre todas las alas', () => {
    for (const { a0, a1, b0, b1 } of Object.values(ALAS)) {
      expect(a0).toBeGreaterThanOrEqual(BLOQUE.a0)
      expect(a1).toBeLessThanOrEqual(BLOQUE.a1)
      expect(b0).toBeGreaterThanOrEqual(BLOQUE.b0)
      expect(b1).toBeLessThanOrEqual(BLOQUE.b1)
    }
  })
})

describe('volumen y reserva', () => {
  test('es una envolvente de techo plano a una altura estimada', () => {
    expect(institutoAnatomico.partes).toHaveLength(1)
    const [parte] = institutoAnatomico.partes
    expect(parte.tipo).toBe('prismas')
    expect(parte.alto).toBe(ALTO_M)
    expect(parte.poligonos).toHaveLength(Object.keys(ALAS).length)
    for (const epoca of [4, 6]) {
      const cima = Math.max(...verticesEn('instituto-anatomico', epoca))
      expect(cima).toBeCloseTo(ALTO_M, 0)
    }
  })

  test('los prismas caen donde dice la planta: el eje gira una sola vez', () => {
    const { desde, hasta } = datos.rangos.find((r) => r.id === 'instituto-anatomico')
    const construidos = []
    for (let i = desde; i < hasta; i++) construidos.push([datos.posiciones[i * 3], datos.posiciones[i * 3 + 2]])
    for (const [px, py] of institutoAnatomico.planta.flat()) {
      const { x, z } = coords.aMundo(px, py)
      const cerca = Math.min(...construidos.map(([cx, cz]) => Math.hypot(cx - x, cz - z)))
      expect(cerca, `esquina ${px},${py}`).toBeLessThan(0.1)
    }
  })

  test('reserva el bloque envolvente y nada más: ni el Hospital Vargas ni la calle', () => {
    expect(reservadoEn(aPixeles(0, 0), 4)).toBe(true)
    expect(reservadoEn(aPixeles(-11, 0), 5)).toBe(true) // el patio del oeste
    expect(reservadoEn(HOSPITAL_VARGAS_PX, 5)).toBe(false)
    for (const [a, b] of [[0, -16], [0, 21], [-29, 0], [31, 0]]) {
      expect(reservadoEn(aPixeles(a, b), 5), `afuera en ${a},${b}`).toBe(false)
    }
    expect(institutoAnatomico.sinArboles).toEqual(institutoAnatomico.suprime)
    expect(institutoAnatomico.solarCompleto).toBe(true)
  })

  test('declara lo que no tiene fuente: alturas, la planta llevada hacia atrás y el rayado entre letras', () => {
    expect(institutoAnatomico.fuente).toMatch(/lawebdelasalud\.com/)
    expect(institutoAnatomico.fuente).toMatch(/n\.º 17/)
    const pendientes = institutoAnatomico.verificar.join(' ')
    expect(pendientes).toMatch(/Alturas sin fuente/)
    expect(pendientes).toMatch(/se lleva hacia atrás a 1911/)
    expect(pendientes).toMatch(/entre las letras del rótulo/)
    expect(pendientes).toMatch(/borde oeste del ala sur/)
  })
})

describe('marca y ficha', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = marcas.find((m) => m.id === 'instituto-anatomico')

  test('la marca sale del hito, nace en 1911 y cambia de nombre con el rótulo de 1936', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca.hito).toBe('instituto-anatomico')
    expect([marca.nace, marca.naceHito]).toEqual([4, 4])
    expect(vivaEn(marca, 3)).toBe(false)
    for (const epoca of [4, 5, 6]) expect(vivaEn(marca, epoca)).toBe(true)
    expect(nombreEn(marca, 4).nombre).toBe('Instituto Anatómico')
    expect(nombreEn(marca, 5).nombre).toBe('Escuela de Medicina')
    expect(nombreEn(marca, 6).nombre).toBe('Escuela de Medicina')
    expect(marca.fuente).toMatch(/lawebdelasalud/)
    expect(marca.dudas).toMatch(/llevada hacia atrás/)
  })

  test('la ficha tiene un párrafo por época y cada uno dice qué dibuja el plano de esa época', () => {
    const ficha = FICHAS['instituto-anatomico']
    expect(ficha.textos.map(([desde]) => desde)).toEqual([4, 5, 6])
    const texto = (epoca) => contenidoDeFicha({ marca, ficha, epoca }).parrafos[0].texto
    expect(texto(4)).toMatch(/25 de junio de 1911/)
    expect(texto(4)).toMatch(/Ricardo Razetti/)
    expect(texto(4)).toMatch(/mancha roja/)
    expect(texto(4)).toMatch(/llevada hacia atrás/)
    expect(texto(4)).toMatch(/altura estimada/)
    expect(texto(5)).toMatch(/«Escuela de Medicina»/)
    expect(texto(6)).toMatch(/1960/)
    expect(ficha.dudas).toMatch(/Alturas sin fuente|Ninguna altura/)
    expect(ficha.dudas).toMatch(/se lleva hacia atrás a 1911/)
    expect(ficha.hoy).toMatch(/José María Vargas/)
  })
})
