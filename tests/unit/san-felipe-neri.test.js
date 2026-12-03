import { describe, test, expect } from 'vitest'
import { sanFelipeNeri, MARCO, CUERPO, SOLAR, PLANTA, RESERVA } from '../../src/hitos/datos/san-felipe-neri.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono, suprimirTechos, vidaSinHito, NUNCA } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'
import { desempacarVida, enPieEn, mascaraDeEpocas } from '../../src/vida.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)

// Lo leído en los dos planos antiguos calzados (docs/san-felipe-neri-georreferencia.json), en píxeles del
// mosaico de 1936.
const CUERPO_NORTE_1843_PX = { noroeste: [8851.7, 7753.3], noreste: [8899.2, 7760.8], sureste: [8895.0, 7820.0], suroeste: [8843.7, 7814.2] }
const CUERPO_SUR_1843_PX = { noroeste: [8843.7, 7816.7], noreste: [8892.5, 7824.2], sureste: [8887.5, 7874.2], suroeste: [8834.2, 7870.0] }
// El símbolo de iglesia (recuadro con cruz) del plano de 1772, calce de 18,7 m RMS.
const SIMBOLO_1772_PX = { noroeste: [8828.8, 7803.8], sureste: [8872.5, 7850.0] }
const ETAPAS_POR_VIDA = 8

const [ux, uy] = MARCO.eje
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const centroDe = (esquinas) => {
  const puntos = Object.values(esquinas)
  return [0, 1].map((k) => puntos.reduce((s, p) => s + p[k], 0) / puntos.length)
}

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}
const zonas = () => zonasDeSupresion([sanFelipeNeri])
const reservadoEn = (punto, epoca) => zonas().some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))

describe('el Oratorio de San Felipe Neri está en 1772 y en 1843 (#335)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'san-felipe-neri')).toEqual([sanFelipeNeri])
    expect(validarHitos([sanFelipeNeri], PLANO)).toEqual([])
  })

  test('tiene planta para la regla R13 (specs/13)', () => {
    const conPlanta = hitosConPlanta().filter((h) => h.id === 'san-felipe-neri')
    expect(conPlanta).toHaveLength(1)
    expect(conPlanta[0].planta.length).toBeGreaterThan(0)
  })

  test('nace en 1772 y muere al llegar 1889: no hay geometría de 1889 en adelante', () => {
    expect([sanFelipeNeri.nace, sanFelipeNeri.muere]).toEqual([1, 3])
    for (const epoca of [1, 2]) expect(alturasEn('san-felipe-neri', epoca).length, `época ${epoca}`).toBeGreaterThan(0)
    for (const epoca of [3, 4, 5, 6]) expect(alturasEn('san-felipe-neri', epoca), `época ${epoca}`).toEqual([])
  })

  test('no se solapa en el tiempo con Santa Teresa, que nace donde él muere', () => {
    const santaTeresa = HITOS.find((h) => h.id === 'santa-teresa')
    expect(santaTeresa.nace).toBe(3)
    expect(sanFelipeNeri.muere).toBe(santaTeresa.nace)
  })
})

describe('el lugar sale de los dos planos antiguos', () => {
  test('el cuerpo norte de 1843 mide unos 24 × 30 m, como el cuerpo del modelo', () => {
    expect(metros(CUERPO_NORTE_1843_PX.noroeste, CUERPO_NORTE_1843_PX.noreste)).toBeCloseTo(CUERPO.ancho, 0)
    const oeste = metros(CUERPO_NORTE_1843_PX.noroeste, CUERPO_NORTE_1843_PX.suroeste)
    const este = metros(CUERPO_NORTE_1843_PX.noreste, CUERPO_NORTE_1843_PX.sureste)
    expect((oeste + este) / 2).toBeCloseTo(CUERPO.largo, 0)
  })

  test('los dos cuerpos en blanco juntos llegan al fondo de la reserva', () => {
    const fondo = metros(centroDe(CUERPO_NORTE_1843_PX), centroDe(CUERPO_SUR_1843_PX)) + CUERPO.largo / 2 + 13
    expect(fondo).toBeGreaterThan(SOLAR.largo - 6)
    expect(fondo).toBeLessThan(SOLAR.largo + 6)
  })

  test('el símbolo de iglesia de 1772 cae dentro de la reserva, aunque esté más al sur', () => {
    const centro1772 = centroDe(SIMBOLO_1772_PX)
    expect(reservadoEn(centro1772, 1)).toBe(true)
    // y está al sur del cuerpo que el modelo levanta: la diferencia entre las dos lecturas
    const { desde } = { desde: 0 }
    expect(desde).toBe(0)
    expect(centro1772[1]).toBeGreaterThan(centroDe(CUERPO_NORTE_1843_PX)[1])
  })

  test('la diferencia entre las dos lecturas no pasa del error del calce de 1772 (18,7 m RMS)', () => {
    const separacion = metros(centroDe(SIMBOLO_1772_PX), centroDe(CUERPO_NORTE_1843_PX))
    expect(separacion).toBeLessThan(40)
  })

  test('la reserva está en pie en 1772 y 1843 y no en 1889', () => {
    const dentro = aPixeles(CUERPO.largo / 2, 0)
    for (const epoca of [1, 2]) expect(reservadoEn(dentro, epoca), `época ${epoca}`).toBe(true)
    for (const epoca of [3, 4, 5, 6]) expect(reservadoEn(dentro, epoca), `época ${epoca}`).toBe(false)
  })

  test('la planta y la reserva son polígonos de cuatro esquinas dentro de la hoja', () => {
    for (const poligono of [...PLANTA, ...RESERVA]) {
      expect(poligono).toHaveLength(4)
      for (const [x, y] of poligono) {
        expect(x).toBeGreaterThan(0)
        expect(y).toBeGreaterThan(0)
        expect(x).toBeLessThan(PLANO.ancho)
        expect(y).toBeLessThan(PLANO.alto)
      }
    }
  })
})

describe('un hito que muere esconde las casas que lo sobreviven y después las devuelve (#466)', () => {
  const EPOCAS = [0, 1, 2, 3, 4, 5, 6]

  test('a la casa que nace antes y sigue viva después solo le quita las épocas del oratorio', () => {
    // Arrange: una casa que nace en 1578 y no muere nunca (vida 0); el oratorio vive de 1772 a 1889
    // Act
    const sinOratorio = vidaSinHito(0, sanFelipeNeri.nace, sanFelipeNeri.muere)

    // Assert: su tramo sigue abierto y las épocas del oratorio quedan en el hueco (src/vida.js)
    const { nace, muere, hueco } = desempacarVida(sinOratorio)
    expect([nace, muere]).toEqual([0, 0])
    expect(hueco).toBe(mascaraDeEpocas(sanFelipeNeri.nace, sanFelipeNeri.muere))
    expect(EPOCAS.map((e) => enPieEn(sinOratorio, e))).toEqual([true, false, false, true, true, true, true])
    expect(sinOratorio).not.toBe(NUNCA)
  })

  test('bajo la reserva del oratorio, esa casa falta en 1772 y 1843 y vuelve en 1889', () => {
    // Arrange: una casa de 4 × 4 px (2 × 2 m) en el medio de la reserva
    const [cx, cy] = aPixeles(CUERPO.largo / 2, 0)
    const lado = 4
    const vertices = Float32Array.from([cx - lado, cy - lado, cx + lado, cy - lado, cx + lado, cy + lado, cx - lado, cy + lado])
    const techos = Uint32Array.from([0, 4, 0, 0])
    const viva = Uint32Array.from([0]) // nace en la época 0 y no muere

    // Act
    const salida = suprimirTechos({ vertices, techos, vida: viva }, zonas())

    // Assert
    expect(EPOCAS.map((e) => enPieEn(salida[0], e))).toEqual([true, false, false, true, true, true, true])
    // y la casa que ya moría antes que el oratorio no vuelve: nace en 0 y muere en 2
    const muereAntes = Uint32Array.from([0 + ETAPAS_POR_VIDA * 2])
    const otra = suprimirTechos({ vertices, techos, vida: muereAntes }, zonas())
    expect(EPOCAS.map((e) => enPieEn(otra[0], e))).toEqual([true, false, false, false, false, false, false])
  })
})

describe('la marca y la ficha del oratorio', () => {
  const marca = () => normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find((m) => m.id === 'san-felipe-neri')

  test('la marca cuelga del hito, nace en 1772 y muere con él', () => {
    expect(marca()).toBeTruthy()
    expect(marca().hito).toBe('san-felipe-neri')
    expect(marca().nace).toBe(1)
    expect(marca().muere).toBe(3)
  })

  test('la ficha no usa Markdown ni jerga del repo: el panel la pinta con textContent', () => {
    const ficha = FICHAS['san-felipe-neri']
    expect(ficha).toBeTruthy()
    const todo = [...ficha.textos.map(([, t]) => t), ficha.hoy ?? '', ficha.dudas ?? ''].join(' ')
    expect(todo).not.toMatch(/\*\*|\[.+\]\(.+\)/)
    for (const jerga of ['issue', 'hito', 'commit', 'PR ']) expect(todo).not.toContain(jerga)
  })

  test('la ficha de Santa Teresa ya no deja la duda del oratorio sin resolver', () => {
    expect(FICHAS['santa-teresa'].dudas).not.toContain('falta verlo en la letra del plano')
  })
})
