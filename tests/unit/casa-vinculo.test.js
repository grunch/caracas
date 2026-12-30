/**
 * La Casa del Vínculo de Las Gradillas como hito (#1055): en pie en 1911, 1936 y 1946, sin volumen antes, con la
 * esquina ochavada, la portada de arco rebajado, la balaustrada y los toldos de la foto de Müller (ca. 1910).
 */
import { describe, expect, test } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { casaVinculo, CORRIMIENTO, ESQUINAS, LINEAS_DCN, FRENTE_LECUNA, FONDO_LECUNA, FRENTES } from '../../src/hitos/datos/casa-vinculo.js'
import { construirHitos } from '../../src/hitos/construir.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { suprimirTechos, zonasDeSupresion, puntoEnPoligono, compartenArea } from '../../src/hitos/suprimir.js'
import { visibleEn } from '../../src/epocas.js'
import { areaConSigno, recortarConvexo } from '../../src/poligono.js'
import { epocasEnPie } from '../../src/vida.js'
import { crearCoords } from '../../src/coords.js'
import { METRO } from '../../src/hitos/datos/marco.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { heredadasEnHitos } from '../../tools/heredadas-hitos-lib.mjs'

const EN_PIE = [4, 5, 6]
const coords = crearCoords({ metro: METRO, plaza: [8968.2, 6839] })
const etapas = hitosConPlanta().filter((h) => h.id === 'casa-vinculo')
const etapaEn = (e) => etapas.filter((h) => visibleEn(h.nace, h.muere, e))
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * METRO
const geo = (nivel = null) => construirHitos([casaVinculo], coords, { nivel })
/** Los vértices de una época, en el marco del mundo: [[x, y, z]…]. */
const verticesEn = (d, e) => Array.from({ length: d.posiciones.length / 3 }, (_, i) => i)
  .filter((i) => visibleEn(d.vidas[i * 2], d.vidas[i * 2 + 1], e))
  .map((i) => [d.posiciones[i * 3], d.posiciones[i * 3 + 1], d.posiciones[i * 3 + 2]])

describe('en qué épocas está', () => {
  test('hay un solo hito y está en pie en 1911, 1936 y 1946, no antes', () => {
    expect(HITOS.filter((h) => h.id === 'casa-vinculo')).toEqual([casaVinculo])
    for (let e = 1; e <= 6; e++) expect(visibleEn(casaVinculo.nace, casaVinculo.muere, e), `época ${e}`).toBe(EN_PIE.includes(e))
  })

  test('cada época en pie tiene una sola etapa de planta y sus vértices', () => {
    const d = geo()
    for (const e of EN_PIE) {
      expect(etapaEn(e), `época ${e}`).toHaveLength(1)
      expect(verticesEn(d, e).length, `época ${e}`).toBeGreaterThan(300)
    }
    for (const e of [1, 2, 3]) expect(verticesEn(d, e), `época ${e}`).toEqual([])
  })
})

describe('la huella', () => {
  test('el frente de la calle de Sociedad se compara con los 31,10 m de Lecuna', () => {
    expect([FRENTE_LECUNA, FONDO_LECUNA]).toEqual([31.1, 47.65])
    expect(FRENTES[1936]).toBeCloseTo(FRENTE_LECUNA, 5)
    expect(Math.abs(FRENTES[1911] / FRENTE_LECUNA - 1)).toBeLessThan(0.1)
  })

  test('en 1936 y 1946 la esquina cae a menos de 2,6 m de los dos frentes que dibuja el plano DCN', () => {
    const aLaRecta = ([x, y], [[x0, y0], [x1, y1]]) => Math.abs((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)) / Math.hypot(x1 - x0, y1 - y0) * METRO
    for (const linea of Object.values(LINEAS_DCN)) expect(aLaRecta(ESQUINAS[1936].px, linea)).toBeLessThan(2.6)
  })

  test('en 1911 va corrida a la línea de su manzana del modelo, y el corrimiento está declarado', () => {
    const [dx, dy] = [0, 1].map((k) => (ESQUINAS[1911].px[k] - ESQUINAS[1936].px[k]) * METRO)
    expect([CORRIMIENTO.este, CORRIMIENTO.sur]).toEqual([expect.closeTo(dx, 1), expect.closeTo(dy, 1)])
    expect(casaVinculo.verificar.join(' ')).toMatch(/corrida/)
  })

  test('la marca queda dentro del recinto de las tres épocas', () => {
    const m = MARCAS.find((f) => f.id === 'casa-vinculo')
    expect(m.hito).toBe('casa-vinculo')
    for (const e of EN_PIE) expect(etapaEn(e)[0].suprime.some((p) => puntoEnPoligono([m.x, m.y], p)), `época ${e}`).toBe(true)
  })

  test('ninguna planta pisa la calzada ni la acera de enfrente: queda del lado de la manzana en los dos frentes', () => {
    for (const [año, e] of [[1911, 4], [1936, 5], [1936, 6]]) {
      const { px, norte, oeste } = ESQUINAS[año]
      for (const [x, y] of etapaEn(e)[0].planta.flat()) {
        const [dx, dy] = [x - px[0], y - px[1]]
        // adentro = al sur del frente norte y al este del frente oeste
        expect(norte[0] * dy - norte[1] * dx, `${año} frente norte`).toBeGreaterThan(-0.01)
        expect(dx * oeste[1] - dy * oeste[0], `${año} frente oeste`).toBeGreaterThan(-0.01)
      }
    }
  })

  test('ninguna pieza de la planta pisa a otra', () => {
    for (const e of EN_PIE) {
      const { planta } = etapaEn(e)[0]
      const chicas = planta.map((p) => { const c = [0, 1].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length); return p.map((v) => v.map((n, k) => c[k] + (n - c[k]) * 0.98)) })
      for (let i = 0; i < chicas.length; i++) for (let j = i + 1; j < chicas.length; j++) expect(compartenArea(chicas[i], chicas[j]), `época ${e}: ${i} y ${j}`).toBe(false)
    }
  })
})

describe('lo que ve quien camina', () => {
  test('la esquina va cortada: ningún muro llega al vértice de las dos calles', () => {
    for (const [año, e] of [[1911, 4], [1936, 5]]) {
      const cerca = Math.min(...etapaEn(e)[0].planta.flat().map((v) => metros(v, ESQUINAS[año].px)))
      expect(cerca).toBeGreaterThan(2)
      expect(cerca).toBeLessThan(3)
    }
  })

  test('un piso: la balaustrada termina entre 5,5 y 7 m, lo que da la foto con una persona de escala', () => {
    const casa = { ...casaVinculo, partes: casaVinculo.partes.filter((p) => p.tipo === 'casaVinculo') }
    const d = construirHitos([casa], coords)
    for (const e of EN_PIE) {
      const alto = Math.max(...verticesEn(d, e).map((v) => v[1]))
      expect(alto).toBeGreaterThan(5.5)
      expect(alto).toBeLessThan(7)
    }
  })

  test('de lejos conserva el volumen con menos triángulos', () => {
    const [cerca, lejos] = [geo(), geo('lejos')]
    expect(lejos.indices.length).toBeLessThan(cerca.indices.length / 2)
    const alto = (d) => Math.max(...d.posiciones.filter((_, i) => i % 3 === 1))
    expect(alto(lejos)).toBeCloseTo(alto(cerca), 1)
  })

  test('los toldos de 1911 son los que se ven en las fotos; en 1936 siguen por la calle de Sociedad', () => {
    const [de1911, de1936] = [4, 5].map((e) => casaVinculo.partes.find((p) => p.tipo === 'casaVinculo' && p.nace === e).toldos)
    expect(de1911).toEqual({ norte: true, esquina: true, oeste: [0, 1] })
    expect(de1936.oeste.length).toBeGreaterThan(de1911.oeste.length)
  })

  describe('los cuerpos vecinos con sus dos calles, que no se cruzan en ángulo recto', () => {
    const construida = (parte) => {
      const d = construirHitos([{ ...casaVinculo, partes: [parte] }], coords)
      return verticesEn(d, parte.nace)
    }
    const enMundo = (px) => { const { x, z } = coords.aMundo(...px); return [x, z] }
    const lejania = ([x0, z0], [x1, z1]) => Math.hypot(x1 - x0, z1 - z0)
    const deEpoca = (tipo, nace) => casaVinculo.partes.filter((p) => p.tipo === tipo && p.nace === nace)

    test('los muros de cada cuerpo nacen de las cuatro esquinas de su planta, sin entrar en la casa', () => {
      for (const e of [4, 5]) {
        const plantas = etapaEn(e)[0].planta.map((p) => p.map(enMundo))
        for (const parte of deEpoca('cuerpo', e)) {
          const pie = construida(parte).filter((v) => v[1] < 0.01).map(([x, , z]) => [x, z])
          const desajuste = Math.min(...plantas.filter((p) => p.length === 4).map((planta) => Math.max(
            ...planta.map((c) => Math.min(...pie.map((v) => lejania(v, c)))),
            ...pie.map((v) => Math.min(...planta.map((c) => lejania(v, c)))),
          )))
          expect(desajuste, `época ${e}, ${parte.pieza} de ${parte.largo.toFixed(1)} m`).toBeLessThan(0.01)
        }
      }
    })

    test('los vanos van pegados al muro del frente norte, por fuera y sin girar', () => {
      for (const [año, e] of [[1911, 4], [1936, 5]]) {
        const { px, norte } = ESQUINAS[año]
        const [ox, oz] = enMundo(px)
        for (const parte of deEpoca('ventanas', e)) {
          // metros hacia la calle desde la línea del frente
          const salientes = construida(parte).map(([x, , z]) => (x - ox) * norte[1] - (z - oz) * norte[0])
          expect(Math.min(...salientes), `${año}, el borde más metido`).toBeGreaterThan(0.03)
          expect(Math.max(...salientes) - Math.min(...salientes), `${año}, giro contra el muro`).toBeLessThan(0.01)
        }
      }
    })
  })

  test('las casas vecinas van aparte y sin la fachada de la casa', () => {
    const vecinas = casaVinculo.partes.filter((p) => p.pieza === 'vecina')
    expect(vecinas.length).toBeGreaterThan(0)
    for (const v of vecinas) expect(['cuerpo', 'ventanas']).toContain(v.tipo)
    // la joyería tiene un piso alto desde 1927: en 1911, un piso; desde 1936, dos
    const alto = (nace) => Math.max(...vecinas.filter((v) => v.tipo === 'cuerpo' && v.nace === nace).map((v) => v.alto))
    expect(alto(4)).toBeLessThan(5.2)
    expect(alto(5)).toBeGreaterThan(6.5)
  })
})

describe('el entorno', () => {
  // una casa por fila, con entradas sintéticas: [anillo en px, nace, muere]
  const ciudad = (anillos) => {
    const vertices = anillos.flat(2)
    let inicio = 0
    const techos = anillos.flatMap((a) => { const fila = [inicio, a.length, 0, 0]; inicio += a.length; return fila })
    return { vertices, techos, vida: Uint32Array.from(anillos, () => 1) }
  }
  const zonas = zonasDeSupresion([casaVinculo])
  const cuadrado = (x, y, l) => [[x, y], [x + l, y], [x + l, y + l], [x, y + l]]

  test('las casas genéricas de sus dos calles que no pisa siguen en pie', () => {
    const { vertices, techos, vida } = ciudad([
      cuadrado(9110, 6985, 12), // la calle hacia San Jacinto, en 1936
      cuadrado(9040, 7075, 12), // la calle hacia Sociedad
      cuadrado(9000, 6990, 20), // la acera de enfrente
    ])
    const salida = suprimirTechos({ vertices, techos, vida }, zonas.filter((z) => z.desde === 5))
    expect([...salida]).toEqual([...vida])
  })

  test('la casa grande que heredaba la esquina no queda detrás de la nueva en ninguna época', () => {
    // el lote de 50 × 28 m de la manzana de 1772 (releases datos-*), que en 1936 y 1946 asomaba a un metro de la casa
    const lote = [[9155, 7071.1], [9055, 7052.4], [9066.6, 6999.2], [9165.4, 7015.4]]
    const { vertices, techos, vida } = ciudad([lote])
    const salida = suprimirTechos({ vertices, techos, vida }, zonas)
    for (const e of EN_PIE) expect((epocasEnPie(salida[0]) >> e) & 1, `época ${e}`).toBe(0)
    // y el sitio no queda baldío: la casa y sus vecinas cubren al menos la mitad del lote
    for (const e of [5, 6]) {
      const m2 = etapaEn(e)[0].planta.reduce((s, p) => s + Math.abs(areaConSigno(recortarConvexo(p, lote))), 0)
      expect(m2 / Math.abs(areaConSigno(lote)), `época ${e}`).toBeGreaterThan(0.5)
    }
  })

  test('la casa heredada que solo entra un poco en el recinto se recorta al regenerar los datos', () => {
    // 100 × 60 px al sur del lote de 1911, que mete 6 px en él: menos de un cuarto, así que el visor no la quita
    const { px, norte, oeste } = ESQUINAS[1911]
    const en = (e, s) => [0, 1].map((k) => px[k] + (e * norte[k] + s * oeste[k]) / METRO)
    const F = FRENTES[1911]
    const huella = [en(0, F - 3), en(50, F - 3), en(50, F + 27), en(0, F + 27)]
    const datos = { vertices: huella.flat(), techos: [[0, 4]], vida: [[1, 4]], paletas: [1] }
    const zonasDe1911 = zonas.filter((z) => z.desde === 4)
    expect(heredadasEnHitos(datos, 4, { plantas: etapas, zonas: zonasDe1911 }).map((c) => c.i)).toEqual([0])
  })

  test('en 1911 no rellena el sitio de la cuña de #1051 (centro 9055, 6981), que en el modelo es calle', () => {
    expect(etapaEn(4)[0].planta.some((p) => puntoEnPoligono([9055, 6981], p))).toBe(false)
  })

  test('el recinto es chico para su manzana: ni un sexto de una cuadra de 105 × 113 m', () => {
    for (const e of EN_PIE) {
      const m2 = etapaEn(e)[0].suprime.reduce((s, p) => s + Math.abs(areaConSigno(p)), 0) * METRO * METRO
      expect(m2 / (105 * 113)).toBeLessThan(1 / 6)
    }
  })
})
