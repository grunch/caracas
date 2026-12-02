/**
 * #466: un hito que muere no puede esconder las casas que lo sobreviven.
 *
 * La vida de un techo era un solo tramo [nace, muere): a la casa genérica que un hito efímero tapa se le
 * quitaban las épocas del hito y se quedaba con el tramo de antes, así que no volvía nunca. El precio de no
 * quitárselas era el contrario: el hito quedaba dibujado encima de ella.
 *
 * Lo que se mide acá es lo que ve el shader: el aVida de cada vértice de la geometría (src/ciudad.js), que es
 * de donde sale si una casa está en pie en una época.
 */
import { describe, test, expect } from 'vitest'
import { extruirTechos, empacarTecho } from '../../src/ciudad.js'
import { suprimirTechos } from '../../src/hitos/suprimir.js'
import { visibleEn, SIN_LINEA_DE_TIEMPO } from '../../src/epocas.js'

const METRO = 0.5
const coords = { aMundo: (px, py) => ({ x: px * METRO, z: py * METRO }) }
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
const aPixeles = (anillo) => anillo.map(([x, z]) => [x / METRO, z / METRO])

/** Los datos del pak de unas casas { puntos: [[x, z] en metros…], nace, muere }. */
function ciudadDe(casas) {
  const vertices = []
  const techos = []
  const vida = []
  for (const { puntos, estilo = 0, pisos = 1, semilla = 7, nace = 1, muere = 0 } of casas) {
    techos.push(vertices.length / 2, puntos.length, empacarTecho({ pisos, estilo }), semilla)
    for (const [x, z] of puntos) vertices.push(x / METRO, z / METRO)
    vida.push(nace + 8 * muere)
  }
  return { vertices: new Float32Array(vertices), techos: new Uint32Array(techos), vida: new Uint32Array(vida) }
}

/** Cuántas casas distintas (por su ancla) tienen geometría en pie en la época `e`. */
function casasEnPie(g, e) {
  const anclas = new Set()
  for (let v = 0; v < g.vidas.length / 2; v++) {
    if (visibleEn(g.vidas[v * 2], g.vidas[v * 2 + 1], e)) anclas.add(`${g.anclas[v * 2]},${g.anclas[v * 2 + 1]}`)
  }
  return anclas.size
}

/** Los tramos de vida con que va cada casa de la geometría (por su ancla): «nace-muere» del aVida. */
function tramosPorCasa(g) {
  const por = new Map()
  for (let v = 0; v < g.vidas.length / 2; v++) {
    const ancla = `${g.anclas[v * 2].toFixed(1)},${g.anclas[v * 2 + 1].toFixed(1)}`
    if (!por.has(ancla)) por.set(ancla, new Set())
    por.get(ancla).add(`${g.vidas[v * 2]}-${g.vidas[v * 2 + 1]}`)
  }
  return new Map([...por].map(([ancla, tramos]) => [ancla, [...tramos].sort()]))
}

const EPOCAS = [0, 1, 2, 3, 4, 5, 6]
const CASA = rect(0, 0, 12, 24) // 12 m de frente sobre la calle (z < 0) y 24 de fondo
/** Las casas en pie época por época, con las zonas de supresión puestas. */
const porEpoca = (casas, zonas) => {
  const ciudad = ciudadDe(casas)
  const g = extruirTechos({ ...ciudad, vida: suprimirTechos(ciudad, zonas) }, coords)
  return { epocas: EPOCAS.map((e) => casasEnPie(g, e)), sinLineaDeTiempo: casasEnPie(g, SIN_LINEA_DE_TIEMPO) }
}

describe('una casa genérica bajo un hito que muere', () => {
  test('desaparece mientras el hito está en pie y vuelve cuando el hito ya no está', () => {
    // Arrange: la casa nace en la época 1 y no muere; el hito la tapa en las épocas 3 y 4
    const zona = { poligono: aPixeles(CASA), desde: 3, hasta: 5 }

    // Act
    const { epocas, sinLineaDeTiempo } = porEpoca([{ puntos: CASA, nace: 1 }], [zona])

    // Assert: antes está, bajo el hito no está, y después vuelve
    expect(epocas).toEqual([0, 1, 1, 0, 0, 1, 1])
    // sin línea de tiempo se ve la ciudad final, y en ella la casa sigue en pie
    expect(sinLineaDeTiempo).toBe(1)
  })

  test('el hito que no muere se la queda para siempre', () => {
    // Arrange: el hito nace en la época 3 y no muere (hasta = 0)
    const zona = { poligono: aPixeles(CASA), desde: 3, hasta: 0 }

    // Act
    const { epocas, sinLineaDeTiempo } = porEpoca([{ puntos: CASA, nace: 1 }], [zona])

    // Assert
    expect(epocas).toEqual([0, 1, 1, 0, 0, 0, 0])
    expect(sinLineaDeTiempo).toBe(0)
  })

  test('dos hitos efímeros seguidos le dejan solo las épocas que ninguno tapa', () => {
    // Arrange: uno en la época 2 y otro en la 4; la 3 queda libre entre los dos
    const zonas = [
      { poligono: aPixeles(CASA), desde: 2, hasta: 3 },
      { poligono: aPixeles(CASA), desde: 4, hasta: 5 },
    ]

    // Act
    const { epocas, sinLineaDeTiempo } = porEpoca([{ puntos: CASA, nace: 1 }], zonas)

    // Assert
    expect(epocas).toEqual([0, 1, 0, 1, 0, 1, 1])
    expect(sinLineaDeTiempo).toBe(1)
  })

  test('la vecina se parte en los bordes del hueco: mientras el hito está, no la tiene al lado', () => {
    // Arrange: dos casas pegadas sobre la misma calle; el hito tapa la de la izquierda en las épocas 3 y 4.
    // El entorno de la derecha (dónde puede volar su alero) cambia tres veces: con vecina, sin ella y con ella
    // otra vez, así que su geometría tiene que ir en tres tramos.
    const izquierda = rect(0, 0, 12, 24)
    const derecha = rect(12, 0, 24, 24)
    const ciudad = ciudadDe([{ puntos: izquierda, nace: 1 }, { puntos: derecha, nace: 1 }])
    const zona = { poligono: aPixeles(izquierda), desde: 3, hasta: 5 }

    // Act
    const g = extruirTechos({ ...ciudad, vida: suprimirTechos(ciudad, [zona]) }, coords)
    const tramos = tramosPorCasa(g)

    // Assert
    expect(tramos.get('6.0,12.0'), 'la de la izquierda, la que el hito tapa').toEqual(['1-3', '5-0'])
    expect(tramos.get('18.0,12.0'), 'la de la derecha, su vecina').toEqual(['1-3', '3-5', '5-0'])
  })

  test('la casa que ya moría antes de que el hito se vaya no vuelve', () => {
    // Arrange: nace en la 1 y muere en la 4; el hito la tapa desde la 2 hasta la 5
    const zona = { poligono: aPixeles(CASA), desde: 2, hasta: 5 }

    // Act
    const { epocas, sinLineaDeTiempo } = porEpoca([{ puntos: CASA, nace: 1, muere: 4 }], [zona])

    // Assert
    expect(epocas).toEqual([0, 1, 0, 0, 0, 0, 0])
    expect(sinLineaDeTiempo).toBe(0)
  })
})
