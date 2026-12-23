import { describe, it, expect } from 'vitest'
import { conSusPatios, HOLGURA_PX, MEDIO_NUCLEO_PX, ROCE, cedeAnteUnaNueva, corridaHaciaLaCalle, SIN_CALZADA_DE_1936, calzadaServida, centroDeHuella, fraccionAbierta, fraccionQuePerdioManzana, fraccionSobreLaCalzada, hayManzana, manzanaDe, muertesSinR13, recintosDe, segmentosCerca, texelDe } from '../e2e/continuidad-r13.js'

// Un campo de 12 × 6 texeles de 10 px de lado, un canal por época. `filas`: una cadena por canal y fila, '#' manzana.
function campoDe(...canales) {
  const [ancho, alto] = [canales[0][0].length, canales[0].length]
  const datos = new Uint8Array(ancho * alto * canales.length)
  canales.forEach((filas, c) => filas.forEach((fila, j) => [...fila].forEach((t, i) => {
    datos[(j * ancho + i) * canales.length + c] = t === '#' ? 200 : 60
  })))
  return { caja: [0, 0, ancho * 10, alto * 10], ancho, alto, canales: canales.length, datos }
}

// Época anterior: dos manzanas (A a la izquierda, B a la derecha). En esta, A ya no está.
const ANTES = [
  '............',
  '.####..####.',
  '.####..####.',
  '.####..####.',
  '.####..####.',
  '............',
]
const AHORA = [
  '............',
  '.......####.',
  '.......####.',
  '.......####.',
  '.......####.',
  '............',
]
const campo = campoDe(ANTES, AHORA)
const antes = { campo, canal: 0 }
const ahora = { campo, canal: 1 }
const cuadro = (x, y, lado = 10) => [[x, y], [x + lado, y], [x + lado, y + lado], [x, y + lado]]
const enA = { casa: 7, huella: cuadro(20, 20) }
const enB = { casa: 8, huella: cuadro(80, 20) }
const HITO_SOBRE_A = cuadro(0, 0, 30) // cubre la casa enA: excusa su muerte por sí solo (el solar del hito)
// un hito DENTRO de la manzana A que no toca ninguna de las casas de prueba: obliga a pasar por el camino de la
// manzana (que se haya retirado entera) en vez de por la regla del solar
const HITO_EN_A = cuadro(35, 35, 10)

describe('campo de manzanas', () => {
  it('ubica el texel de un punto y dice −1 fuera de la caja', () => {
    expect(texelDe(campo, [25, 15])).toBe(1 * 12 + 2)
    expect(texelDe(campo, [-1, 15])).toBe(-1)
    expect(texelDe(campo, [25, 60])).toBe(-1)
  })

  it('lee cada época de su canal', () => {
    const k = texelDe(campo, [25, 25])
    expect(hayManzana(campo, 0, k)).toBe(true)
    expect(hayManzana(campo, 1, k)).toBe(false)
    expect(hayManzana(campo, 0, -1)).toBe(false)
  })

  it('el borde (0 m) no es manzana: el byte 127 queda afuera y el 128 adentro', () => {
    const borde = { caja: [0, 0, 20, 10], ancho: 2, alto: 1, canales: 1, datos: Uint8Array.of(127, 128) }
    expect([0, 1].map((k) => hayManzana(borde, 0, k))).toEqual([false, true])
  })

  it('una manzana son sus texeles conexos: no cruza la calle', () => {
    expect(manzanaDe(campo, 0, texelDe(campo, [25, 25]))).toHaveLength(16)
    expect(manzanaDe(campo, 0, texelDe(campo, [5, 5]))).toEqual([])
  })
})

describe('centro de una huella', () => {
  it('es el de área, sin importar cuántos vértices tenga un lado ni el sentido del anillo', () => {
    const conEscalera = [[0, 0], [30, 0], [30, 1], [30, 2], [30, 5], [30, 10], [30, 20], [30, 30], [0, 30]]
    expect(centroDeHuella([[0, 0], [30, 0], [30, 30], [0, 30]])).toEqual([15, 15])
    expect(centroDeHuella(conEscalera)).toEqual([15, 15])
    expect(centroDeHuella([[0, 30], [30, 30], [30, 0], [0, 0]])).toEqual([15, 15])
  })

  it('rechaza una huella sin área', () => {
    expect(() => centroDeHuella([[0, 0], [10, 10]])).toThrow(/sin área/)
  })
})

describe('recintos de los hitos en pie', () => {
  const hitos = [
    { id: 'viejo', nace: 1, muere: 5, planta: [cuadro(0, 0)], suprime: [cuadro(0, 0, 20)] },
    { id: 'nuevo', nace: 5, muere: 0, planta: [cuadro(50, 50)] },
  ]

  it('junta las plantas y lo que reserva cada hito vivo en la época', () => {
    expect(recintosDe(hitos, 4)).toEqual([cuadro(0, 0), cuadro(0, 0, 20)])
    expect(recintosDe(hitos, 5)).toEqual([cuadro(50, 50)])
    expect(recintosDe(hitos, 0)).toEqual([])
  })
})

describe('muertes que la R13 no explica', () => {
  it('ninguna si la manzana de la casa ya no está y un hito la pisa', () => {
    expect(muertesSinR13({ muertas: [enA], antes, ahora, recintos: [HITO_EN_A] })).toEqual([])
  })

  it('una casa que muere en una manzana que sigue en pie', () => {
    expect(muertesSinR13({ muertas: [enA, enB], antes, ahora, recintos: [HITO_EN_A] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  // Antes esto era una falta: se exigía que la manzana se retirara ENTERA. Dejó de serlo cuando entraron los dos
  // mecanismos que matan casas dentro de una manzana que sobrevive, y eso es la regla del dueño: «si es un edificio
  // pequeño puedes agregarlo dentro de la manzana pero si es grande hay que quitar la manzana». Medido en los datos
  // de datos-2026-11-29-324c5f9: de las 43 muertes de 1889, 40 las cubre el recinto de un hito y 3 perdieron su
  // suelo; en 1911, 6 y 1. El informe del generador las cuenta en casasRetiradasPorHito (43 y 7).
  it('el solar de un hito se lleva la casa aunque su manzana siga en pie', () => {
    const casiVacia = ['............', '............', '............', '............', '.#.....####.', '............']
    const hueco = { campo: campoDe(ANTES, casiVacia), canal: 1 }
    expect(muertesSinR13({ muertas: [enA], antes, ahora: hueco, recintos: [HITO_SOBRE_A] })).toEqual([])
    // y en una manzana intacta, igual: el hito le hizo sitio adentro
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [cuadro(75, 15, 20)] })).toEqual([])
  })

  // El recorte de las heredadas (#491, tools/heredadas-hitos-lib.mjs): la casa que comparte área con el recinto de un
  // hito en pie termina en la época anterior y renace sin lo que el recinto le pisa. Es la forma del Gran Hotel
  // (#728) en 1889, en datos-2026-12-19-f4bbff7: la esquina de su recinto entra 37,7 m² en una casa de 618,5 m² de
  // 1843 sin cubrir su centro ni ninguno de sus vértices, y la casa renace en 1889 con esa muesca.
  it('el recinto de un hito que se mete en la casa sin cubrir su centro ni sus vértices: la recortó', () => {
    const muesca = [[84, 40], [86, 27], [88, 27], [90, 40]] // entra 3 px por el lado de abajo de B (y = 30), entre x 84 y 90
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [muesca] })).toEqual([])
  })

  it('un recinto que solo toca el borde de la casa no explica su muerte', () => {
    const alLado = [[90, 22], [100, 22], [100, 28], [90, 28]] // comparte un tramo del lado x = 90 con B, sin área común
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [alLado] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  it('la casa cuyo suelo dejó de ser manzana, con el resto en pie: la partió una calle', () => {
    // la franja bajo la casa deja de ser manzana y el resto de B sigue (las calles de 1936 del #423)
    const partida = ['............', '.......####.', '.......####.', '.......#.##.', '.......####.', '............']
    const conFranja = { campo: campoDe(ANTES, partida), canal: 1 }
    const enLaFranja = { casa: 11, huella: cuadro(80, 30) }
    expect(muertesSinR13({ muertas: [enLaFranja], antes, ahora: conFranja, recintos: [] })).toEqual([])
  })

  it('sin hito, sin perder su suelo y sin una calle encima: eso sigue siendo un hueco', () => {
    // la única manera que le queda a un error del generador de pasar inadvertido, y no pasa
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [HITO_SOBRE_A] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
    // un eje de calzada lejos tampoco la salva: la casa va de 80 a 90 px y el eje, en 300
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: [[[300, 0], [300, 60]]] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  // Acá vivían dos tests de la regla vieja: que un eje de OSM dentro de la banda de 30 m explicaba la muerte, y que
  // el eje se proyectaba alrededor de su punto medio y no desde un extremo (un fallo que Codex y CodeRabbit
  // encontraron en el #441). El #442 quitó esa regla entera, así que no hay banda ni eje que proyectar. Lo que
  // seguía siendo cierto —la convención del punto medio de `decodificarCalles`— se prueba donde nace,
  // en tests/unit/calles.test.js « lee punto medio, dirección unitaria, nombre y largo de cada tramo ».

  // #639: la cuadra que el plano de la época parte en unidades propias (tools/geo/referencias/1936-cuadras.json).
  // El generador quita las heredadas con la mitad o más del área en su zona (tools/cuadras-1936-lib.mjs), sus casas
  // mueren, y pone las unidades del plano, que vuelven a ser manzana con casas nuevas. En 1911 (San Jacinto, #649)
  // eso dejaba 11 «manzana sigue en pie» en la muestra de datos-2026-12-07-3a722f5.
  it('la manzana que sustituye una cuadra de la época: sus casas mueren aunque las unidades la vuelvan a cubrir', () => {
    // la zona cubre toda B (de 70 a 110 px en x): B sigue siendo manzana ahora, pero es la de las unidades
    const zonaSobreB = [[65, 5], [115, 5], [115, 55], [65, 55]]
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], cuadras: [zonaSobreB] })).toEqual([])
  })

  it('la cuadra no excusa la manzana que tiene menos de la mitad en su zona, como el generador', () => {
    // la zona toma una columna de las cuatro de B (de 100 a 110 px): un cuarto
    const zonaDeUnCuarto = [[98, 5], [115, 5], [115, 55], [98, 55]]
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], cuadras: [zonaDeUnCuarto] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
    // con justo la mitad, sí (FRACCION_DENTRO): dos columnas de cuatro
    const zonaDeLaMitad = [[88, 5], [115, 5], [115, 55], [88, 55]]
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], cuadras: [zonaDeLaMitad] })).toEqual([])
  })

  it('con patio, la fracción es sobre el contorno de afuera, como el generador (que no resta los huecos)', () => {
    // 8 × 6 texeles de manzana con un patio de 4 × 4 al este: el contorno lleno son 48 y el anillo, 32
    const CON_PATIO = [
      '..........',
      '.########.',
      '.###....#.',
      '.###....#.',
      '.###....#.',
      '.###....#.',
      '.########.',
      '..........',
    ]
    const c = campoDe(CON_PATIO, CON_PATIO)
    const casa = { casa: 9, huella: cuadro(20, 30) }
    // la zona toma las tres columnas del oeste: 18 de 48 del contorno (menos de la mitad), aunque sean 18 de 32 del anillo
    const zonaOeste = [[5, 5], [38, 5], [38, 75], [5, 75]]
    expect(muertesSinR13({ muertas: [casa], antes: { campo: c, canal: 0 }, ahora: { campo: c, canal: 1 }, recintos: [], cuadras: [zonaOeste] }))
      .toEqual([{ casa: 9, motivo: 'su manzana sigue en pie' }])
  })

  it('el contorno lleno de una manzana suma sus patios, también si la manzana toca los bordes del campo', () => {
    const c = campoDe(['####', '#..#', '####'])
    const manzana = manzanaDe(c, 0, 0)
    expect(manzana).toHaveLength(10)
    expect(conSusPatios(c, manzana).sort((a, b) => a - b)).toEqual([...Array(12).keys()])
  })

  it('la cuadra solo excusa las manzanas de su zona: la de al lado sigue siendo un hueco', () => {
    const zonaSobreA = [[5, 5], [55, 5], [55, 55], [5, 55]]
    const AMBAS = { campo: campoDe(ANTES, ANTES), canal: 1 }
    expect(muertesSinR13({ muertas: [enA, enB], antes, ahora: AMBAS, recintos: [], cuadras: [zonaSobreA] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  it('un claro vial del plano explica la muerte de la casa que pisa, y solo la de esa (#269, #270, #275)', () => {
    const [x, y] = centroDeHuella(enA.huella)
    const sobreLaCasa = cuadro(x, y, 2)
    expect(muertesSinR13({ muertas: [enA, enB], antes, ahora: { campo: campoDe(ANTES, ANTES), canal: 1 }, recintos: [], claros: [sobreLaCasa] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
    // la manzana que desaparece entera: el claro tiene que pisar la casa, no basta con otro punto de la manzana
    expect(muertesSinR13({ muertas: [enA], antes, ahora, recintos: [], claros: [sobreLaCasa] })).toEqual([])
    expect(muertesSinR13({ muertas: [enA], antes, ahora, recintos: [], claros: [cuadro(70, 10, 40)] }))
      .toEqual([{ casa: 7, motivo: 'ningún hito pisa su manzana' }])
  })

  it('una manzana que desaparece sin que ningún hito la pise', () => {
    expect(muertesSinR13({ muertas: [enA], antes, ahora, recintos: [] }))
      .toEqual([{ casa: 7, motivo: 'ningún hito pisa su manzana' }])
    // el hito de la manzana vecina no cuenta
    expect(muertesSinR13({ muertas: [enA], antes, ahora, recintos: [cuadro(70, 10, 40)] }))
      .toEqual([{ casa: 7, motivo: 'ningún hito pisa su manzana' }])
  })

  it('una casa que no estaba en ninguna manzana, ni dentro del campo', () => {
    const suelta = { casa: 3, huella: cuadro(52, 22, 6) }
    const lejos = { casa: 4, huella: cuadro(500, 500) }
    expect(muertesSinR13({ muertas: [suelta, lejos], antes, ahora, recintos: [cuadro(40, 0, 600)] })).toEqual([
      { casa: 3, motivo: 'no estaba en una manzana' },
      { casa: 4, motivo: 'no estaba en una manzana' },
    ])
  })

  // Una casa más angosta que un texel, pegada al borde de su manzana: está adentro, pero el centro del texel bajo
  // su centro cae afuera (la casa 2520 de los datos del 28-11-2026: 7 m² contra un chaflán, en una manzana que El
  // Silencio retira en 1946; el campo tiene texeles de 2 m)
  const astilla = { casa: 2520, huella: [[6, 22], [12, 22], [12, 28], [6, 28]] }

  it('una casa angosta en el borde de su manzana: la manzana es la que pisa su huella, aunque su centro caiga en un texel de afuera', () => {
    expect(hayManzana(campo, 0, texelDe(campo, centroDeHuella(astilla.huella)))).toBe(false)
    expect(muertesSinR13({ muertas: [astilla], antes, ahora, recintos: [HITO_EN_A] })).toEqual([])
  })

  it('la casa angosta del borde no se salva sola: su manzana tiene que haberse retirado por un hito', () => {
    expect(muertesSinR13({ muertas: [astilla], antes, ahora, recintos: [] }))
      .toEqual([{ casa: 2520, motivo: 'ningún hito pisa su manzana' }])
    expect(muertesSinR13({ muertas: [astilla], antes, ahora: antes, recintos: [HITO_EN_A] }))
      .toEqual([{ casa: 2520, motivo: 'su manzana sigue en pie' }])
  })

  it('entre los texeles que pisa la huella, la manzana es la del que está más adentro', () => {
    // dos manzanas separadas por una calle de un texel; la casa pisa el borde de las dos y está más adentro de la derecha
    const fila = (bytes) => ({ caja: [0, 0, bytes.length * 10, 10], ancho: bytes.length, alto: 1, canales: 1, datos: Uint8Array.from(bytes) })
    const antesDos = { campo: fila([200, 130, 100, 150, 200]), canal: 0 }
    const sinDerecha = { campo: fila([200, 130, 100, 60, 60]), canal: 0 }
    const sinIzquierda = { campo: fila([60, 60, 100, 150, 200]), canal: 0 }
    const entreDos = { casa: 5, huella: [[18, 2], [32, 2], [32, 8], [18, 8]] }
    const hitos = [[[33, 0], [50, 0], [50, 10], [33, 10]]] // cubre los texeles 3 y 4, sin tocar la casa (18–32)
    expect(muertesSinR13({ muertas: [entreDos], antes: antesDos, ahora: sinDerecha, recintos: hitos })).toEqual([])
    expect(muertesSinR13({ muertas: [entreDos], antes: antesDos, ahora: sinIzquierda, recintos: hitos }))
      .toEqual([{ casa: 5, motivo: 'su manzana sigue en pie' }])
  })

  it('mide cada manzana una sola vez y no toca lo que recibe', () => {
    const otraEnA = { casa: 9, huella: cuadro(30, 30) }
    const muertas = Object.freeze([enA, otraEnA])
    expect(muertesSinR13({ muertas, antes, ahora, recintos: Object.freeze([HITO_EN_A]) })).toEqual([])
  })

  // Regresión del issue #442, que encontró Codex en el #441: la tercera regla comprobaba las muertes contra
  // `datos/calles.bin`, que lo genera tools/geo/hoy.py con las calles de OpenStreetMap de HOY, sin filtrar por
  // época. O sea que validaba otra ciudad: una casa que desaparezca mal junto a una avenida de los años cincuenta
  // quedaba excusada, y una calle de 1936 que ya no exista hoy no estaba representada. El mecanismo que la regla
  // dice comprobar es otro: tools/solar-hitos.mjs::nucleosDeCalzada engorda por la mitad de 4 m las polilíneas con
  // `en1936` de fuentes/derivados/1936/tramos.json y las une, y tools/geo/calles_manzanas.py mata la casa heredada
  // con un décimo o más de su huella sobre lo que esa calzada abre.
  // El eje cruza la casa enB (80–90 × 20–30 px) por y=24, y el núcleo llega a MEDIO_NUCLEO_PX (4 px) de él: cubre
  // de y=20 a y=28, o sea 8 de los 10 px de fondo, el 80 % de la huella.
  const EJE_SOBRE_B = [[78, 24], [92, 24]]

  it('el núcleo de calzada de 1936 explica la muerte: es el dato que usa el generador', () => {
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: [EJE_SOBRE_B] })).toEqual([])
  })

  it('un eje de calle de OpenStreetMap ya no explica ninguna muerte: no son las calles de 1936', () => {
    // el eje pasa por el medio de la casa enB, que es lo que la regla vieja daba por bueno
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], ejes: [{ x: 85, y: 25, dx: 0, dy: 1, largo: 25 }] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  it('sin los núcleos de calzada no decide: lo dice, en vez de dar la muerte por buena o por mala', () => {
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: null }))
      .toEqual([{ casa: 8, motivo: SIN_CALZADA_DE_1936 }])
  })

  it('una calzada vacía no excusa nada: antes de 1936 el mecanismo no existe', () => {
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: [] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
    // y omitirla es lo mismo: lo que se pierde es la excusa, no la falta (la guardia falla, no se apaga)
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  it('un eje que solo roza la casa no la explica: hace falta el décimo del generador', () => {
    // el eje corre por y=15,5, a 4,5 px del borde de arriba de enB (y=20): el núcleo llega a y=19,5 y no la toca
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: [[[78, 15.5], [92, 15.5]]] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
    // y rozando de verdad: el eje por y=16,5 cubre hasta y=20,5, o sea medio píxel de los diez de fondo (5 %)
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: [[[78, 16.5], [92, 16.5]]] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  // Lo que un circuito de calles encierra no es calzada. Con la unión engordada eso eran los huecos de cada pieza,
  // que había que respetar aparte; midiendo la distancia a los ejes el terreno de adentro queda fuera solo.
  it('el terreno que encierra un circuito de calles no es calzada', () => {
    // cuatro ejes alrededor de la casa enB, a más de MEDIO_NUCLEO_PX de ella por los cuatro lados
    const circuito = [[[70, 15], [100, 15]], [[70, 35], [100, 35]], [[75, 10], [75, 40]], [[95, 10], [95, 40]]]
    expect(fraccionSobreLaCalzada(circuito, cuadro(80, 20))).toBe(0)
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: circuito }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })
})

/**
 * Regresión del segundo hallazgo de Codex en el #481: `partir_por_calles` mete en `aperturas` el núcleo de calzada
 * **y los restos que descarta por angostos** (los que no llegan a 100 m² o a 25 m de ancho), y
 * `casas_sobre_franjas` mata la casa contra las aperturas completas. Así que una casa puede morir bien por un
 * resto descartado teniendo casi nada sobre el núcleo. Las dos clases de apertura dejan de ser manzana, así que
 * esta regla las ve a las dos leyendo el campo.
 */
describe('la fracción de la huella que perdió su suelo de manzana', () => {
  // texeles de 10 px. En la época vieja, una manzana de 10 texeles de ancho; en la nueva, dos calles verticales
  // (texeles 3 y 5) con una tira entre ellas (el 4) que la partición descarta por angosta: las tres franjas dejan
  // de ser manzana, y la del medio no es núcleo de calzada.
  const llena = ['............', '.##########.', '.##########.', '.##########.', '.##########.', '............']
  const partida = ['............', '.##...####.', '.##...####.', '.##...####.', '.##...####.', '............']
  const campoDos = campoDe(llena, ['............', '.##...#####.', '.##...#####.', '.##...#####.', '.##...#####.', '............'])
  const viejo = { campo: campoDos, canal: 0 }
  const nuevo = { campo: campoDos, canal: 1 }
  const casa = (x, ancho) => [[x, 12], [x + ancho, 12], [x + ancho, 28], [x, 28]]
  // los texeles de la manzana vieja, que es la que la casa pierde: toda la fila de '#' de `llena`
  const suyos = new Set(manzanaDe(campoDos, 0, texelDe(campoDos, [25, 25])))

  it('mide la parte de la huella que era manzana suya y dejó de serlo', () => {
    // una casa sobre la parte que sobrevive (texeles 1 y 2): no perdió nada
    expect(fraccionQuePerdioManzana(viejo, nuevo, casa(12, 16), suyos)).toBe(0)
    // una casa sobre las tres franjas abiertas (texeles 3, 4 y 5): lo perdió todo
    expect(fraccionQuePerdioManzana(viejo, nuevo, casa(32, 28), suyos)).toBe(1)
    // y una a caballo entre el texel 2 y el 3: la mitad
    expect(fraccionQuePerdioManzana(viejo, nuevo, casa(25, 10), suyos)).toBeCloseTo(0.5, 1)
  })

  it('«perdió» y no «está fuera»: lo que ya asomaba del borde no cuenta', () => {
    // una casa que ya asomaba del borde oeste de la manzana (el texel 0 nunca fue manzana) y nada cambió debajo
    expect(fraccionQuePerdioManzana(viejo, viejo, [[5, 12], [15, 12], [15, 28], [5, 28]], suyos)).toBe(0)
  })

  // El suelo que perdió una manzana VECINA no explica nada acá: las aperturas son de una manzana concreta y
  // `casas_sobre_franjas` mide contra las de esa. Si la vecina desapareció sin hito, eso es otra falta.
  it('solo cuenta el suelo de su propia manzana', () => {
    expect(fraccionQuePerdioManzana(viejo, nuevo, casa(32, 28), new Set())).toBe(0)
  })

  it('explica la muerte de la casa que pierde un décimo, aunque su texel siga siendo manzana', () => {
    // la casa va del texel 1 al 4: su centro cae en el 2 o el 3, y pierde más de un décimo
    const aCaballo = { casa: 3, huella: casa(12, 33) }
    expect(muertesSinR13({ muertas: [aCaballo], antes: viejo, ahora: nuevo, recintos: [], calzada: [] })).toEqual([])
  })

  it('no explica la que pierde menos del décimo del generador', () => {
    // la casa va de x=12 a x=31: 1 px de 19 sobre el texel 3, o sea el 5 %
    const roza = { casa: 4, huella: casa(12, 19) }
    const f = fraccionQuePerdioManzana(viejo, nuevo, roza.huella, suyos)
    expect(f).toBeGreaterThan(0)
    expect(f).toBeLessThan(ROCE)
    expect(muertesSinR13({ muertas: [roza], antes: viejo, ahora: nuevo, recintos: [], calzada: [] }))
      .toEqual([{ casa: 4, motivo: 'su manzana sigue en pie' }])
  })

  // `casas_sobre_franjas` mide la huella contra la UNIÓN de las aperturas de su manzana (núcleo de calzada y restos
  // descartados): un 6 % sobre el núcleo y un 5 % sobre un resto suman el décimo, aunque ninguno lo alcance solo.
  // Pasó en 1936 con los datos completos de datos-2026-12-19-f4bbff7: la casa 3553 (8965, 5122) tenía el 9,95 % sobre
  // el núcleo y el 9,44 % sobre suelo perdido, y el 10,40 % sobre la unión, que es lo que el generador midió.
  describe('suma el núcleo de calzada y el suelo perdido, como el generador', () => {
    const roza = { casa: 5, huella: casa(12, 19) } // x 12 a 31, y 12 a 28: 1 px de 19 sobre el texel 3 que se abrió

    it('explica la casa que llega al décimo solo con las dos aperturas juntas', () => {
      // el núcleo de un eje por y=9 llega a y=13: 1 px de los 16 de fondo, el 6 %, casi sin pisar el texel 3
      const calzada = [[[0, 9], [60, 9]]]
      expect(fraccionSobreLaCalzada(calzada, roza.huella)).toBeLessThan(ROCE)
      expect(fraccionQuePerdioManzana(viejo, nuevo, roza.huella, suyos)).toBeLessThan(ROCE)
      expect(muertesSinR13({ muertas: [roza], antes: viejo, ahora: nuevo, recintos: [], calzada })).toEqual([])
    })

    it('cuenta una vez la muestra que está a la vez sobre el núcleo y sobre suelo perdido', () => {
      const huella = casa(32, 28) // toda sobre los texeles abiertos 3 a 5
      expect(fraccionAbierta(viejo, nuevo, huella, suyos, [[[30, 20], [60, 20]]])).toBe(1)
      expect(fraccionAbierta(viejo, nuevo, huella, suyos, [])).toBe(fraccionQuePerdioManzana(viejo, nuevo, huella, suyos))
      expect(fraccionAbierta(viejo, nuevo, casa(12, 16), new Set(), [[[0, 20], [60, 20]]]))
        .toBeCloseTo(fraccionSobreLaCalzada([[[0, 20], [60, 20]]], casa(12, 16)), 6)
    })

    it('no la explica si la calzada no la toca: el suelo perdido solo no llega', () => {
      // el núcleo de un eje por y=7 llega a y=11, justo antes de la huella
      expect(muertesSinR13({ muertas: [roza], antes: viejo, ahora: nuevo, recintos: [], calzada: [[[0, 7], [60, 7]]] }))
        .toEqual([{ casa: 5, motivo: 'su manzana sigue en pie' }])
    })
  })

  it('una huella fuera del campo no perdió nada: ahí nunca hubo manzana', () => {
    expect(fraccionQuePerdioManzana(viejo, nuevo, [[500, 500], [510, 500], [510, 510], [500, 510]], suyos)).toBe(0)
  })
})

describe('la fracción de la huella sobre el núcleo de calzada', () => {
  const casa = cuadro(80, 20) // 10 × 10 px del plano, o sea 5 × 5 m: 100 px² de área

  it('mide el área común, con las constantes del generador', () => {
    // el núcleo mide 4 m de ancho sobre un plano de 0,5 m por píxel: 4 px de media anchura
    expect([MEDIO_NUCLEO_PX, ROCE]).toEqual([4, 0.1])
    // un eje por y=15: el núcleo llega a y=19, justo por debajo de la casa (20–30). Nada en común.
    expect(fraccionSobreLaCalzada([[[78, 15], [92, 15]]], casa)).toBe(0)
    // un eje por y=18: el núcleo llega a y=22, o sea 2 px de los 10 de fondo, el 20 %
    expect(fraccionSobreLaCalzada([[[78, 18], [92, 18]]], casa)).toBeCloseTo(0.2, 2)
    // un eje por el medio (y=25): el núcleo cubre de y=21 a y=29, el 80 %
    expect(fraccionSobreLaCalzada([[[78, 25], [92, 25]]], casa)).toBeCloseTo(0.8, 2)
  })

  it('un eje que solo entra en parte del ancho cubre solo esa parte', () => {
    // el eje va de x=78 a x=85 por y=25: cubre hasta x=89 por el remate redondo de la punta, y de y=21 a y=29
    const f = fraccionSobreLaCalzada([[[78, 25], [85, 25]]], casa)
    expect(f).toBeGreaterThan(0.4)
    expect(f).toBeLessThan(0.8)
  })

  it('no cuenta dos veces la misma muestra, aunque dos ejes la cubran', () => {
    const cruz = [[[78, 25], [92, 25]], [[85, 10], [85, 40]]]
    expect(fraccionSobreLaCalzada(cruz, casa)).toBeGreaterThan(0.8)
    expect(fraccionSobreLaCalzada(cruz, casa)).toBeLessThanOrEqual(1)
  })

  it('un eje lejos no aporta nada', () => {
    expect(fraccionSobreLaCalzada([[[300, 300], [310, 310]]], casa)).toBe(0)
  })
})

/**
 * El descarte por caja no es cosmético: son 2.447 ejes con 9.133 puntos, y medir cada muestra contra todos costaba
 * segundos por casa. Si el descarte se pasara de listo y dejara fuera un segmento que sí toca la huella, la
 * fracción saldría de menos y la guardia acusaría una muerte que la calle explica, así que va con sus casos.
 */
describe('el descarte de segmentos por caja', () => {
  const caja = [80, 20, 90, 30]

  it('toma el segmento que cruza la caja y el que solo la roza por el núcleo', () => {
    expect(segmentosCerca([[[78, 25], [92, 25]]], caja)).toHaveLength(1)
    // a MEDIO_NUCLEO_PX justos del borde de arriba: su núcleo llega al borde, así que cuenta
    expect(segmentosCerca([[[78, 16], [92, 16]]], caja)).toHaveLength(1)
  })

  it('deja fuera el que no llega ni con el núcleo', () => {
    expect(segmentosCerca([[[78, 15.9], [92, 15.9]]], caja)).toEqual([])
    expect(segmentosCerca([[[300, 0], [300, 60]]], caja)).toEqual([])
  })

  it('parte cada polilínea en sus segmentos y descarta los que se van lejos', () => {
    // la polilínea cruza la caja y sigue hacia el este. Quedan sus dos primeros segmentos: el que la cruza y el
    // que arranca en x=92, a 2 px del borde (x=90), o sea dentro del núcleo. El de x=200 a x=300 se descarta.
    const eje = [[78, 25], [92, 25], [200, 25], [300, 25]]
    expect(segmentosCerca([eje], caja)).toEqual([[[78, 25], [92, 25]], [[92, 25], [200, 25]]])
  })

  it('una polilínea de un solo punto no tiene segmentos', () => {
    expect(segmentosCerca([[[85, 25]]], caja)).toEqual([])
  })
})

/**
 * El filtro que elige el dato, que es la parte frágil: cuando deja pasar lo que no debe, el test PASA. Acá va con
 * casos literales, los que tiene que reconocer y los que tiene que rechazar. Lo que no cubre: que las piezas sean
 * las de los tramos de este release (eso lo dice `tramos_sha256`, que la guardia no puede cotejar sin `fuentes/`).
 */
describe('el filtro de la calzada que sirve el sitio', () => {
  const eje = [[0, 0], [10, 0]]
  const bien = (extra) => ({ año: 1936, nucleo_m: 4, m_por_px: 0.5, ejes: [eje], ...extra })
  const cuerpo = (datos) => ({ ok: true, tipo: 'application/json', texto: JSON.stringify(datos) })

  it('devuelve los ejes del archivo publicado', () => {
    expect(calzadaServida(cuerpo(bien()))).toEqual([eje])
  })

  it('una calzada vacía es un dato, no una ausencia', () => {
    expect(calzadaServida(cuerpo(bien({ ejes: [] })))).toEqual([])
  })

  it('si el release no lo trae, dice que no está: 404, o el index.html con que Vite responde 200', () => {
    expect(calzadaServida({ ok: false, tipo: 'application/json', texto: 'no existe' })).toBeNull()
    expect(calzadaServida({ ok: true, tipo: 'text/html', texto: '<!doctype html>' })).toBeNull()
    expect(calzadaServida({ ok: true, tipo: '', texto: '{}' })).toBeNull()
  })

  it('un archivo roto revienta: no es lo mismo que uno ausente', () => {
    expect(() => calzadaServida({ ok: true, tipo: 'application/json', texto: '<!doctype html>' })).toThrow()
    expect(() => calzadaServida(cuerpo({ año: 1936, nucleo_m: 4, m_por_px: 0.5 }))).toThrow(/ejes/)
    expect(() => calzadaServida(cuerpo(bien({ ejes: [[[0, 0]]] })))).toThrow(/eje 0/)
    expect(() => calzadaServida(cuerpo(bien({ ejes: [[[0, 0], [1, 'x']]] })))).toThrow(/eje 0/)
    expect(() => calzadaServida(cuerpo(bien({ ejes: [[0, 0]] })))).toThrow(/eje 0/)
  })

  // Si el generador cambiara el ancho del núcleo o la escala del plano, MEDIO_NUCLEO_PX quedaría viejo y la
  // guardia mediría otra franja sin avisar. Así que el ancho se comprueba contra el archivo, no se lee de él.
  it('un núcleo que no mide lo que esta guardia supone revienta, en vez de medir otra franja', () => {
    expect(() => calzadaServida(cuerpo(bien({ nucleo_m: 6 })))).toThrow(/media anchura/)
    expect(() => calzadaServida(cuerpo(bien({ m_por_px: 1 })))).toThrow(/media anchura/)
    expect(() => calzadaServida(cuerpo(bien({ nucleo_m: undefined })))).toThrow(/media anchura/)
  })
})

describe('muertes que la R13 no explica, con campos de cajas distintas', () => {
  const cuadro = (x, y, lado = 10) => [[x, y], [x + lado, y], [x + lado, y + lado], [x, y + lado]]
  const enA = { casa: 7, huella: cuadro(20, 20) }
  const HITO_EN_A = cuadro(35, 35, 10)

  it('las épocas pueden venir de campos distintos (1889 y 1911 están en dos imágenes)', () => {
    const viejo = { campo: campoDe(ANTES), canal: 0 }
    const nuevo = { campo: { ...campoDe(AHORA), caja: [-60, -10, 60, 50] }, canal: 0 }
    // en el campo nuevo, corrido, bajo la casa de A hay manzana: el texel se busca con la caja de cada campo
    expect(muertesSinR13({ muertas: [enA], antes: viejo, ahora: nuevo, recintos: [HITO_EN_A] }))
      .toEqual([{ casa: 7, motivo: 'su manzana sigue en pie' }])
  })
})

// La fila vieja detrás de un frente de 1936 (#574, decisión del dueño): la heredada cuya fachada mira a la franja cede
// ante la casa nueva del frente; se recorta hasta la franja o, si no le queda fondo, se retira. En el pak las dos cosas
// son una muerte (la recortada renace con la huella nueva), y la guardia las ve con la misma condición con que el
// generador decide que cede (tools/manzanas-1843-lib.mjs, filaQueCede): su huella, o la misma corrida la holgura del
// alero hacia la calle, comparte área con una casa que nace en la época.
describe('la fila vieja que cede ante una casa nueva del frente de 1936', () => {
  // enB va de 80 a 90 × 20 a 30 px; su fachada mira hacia y = 20 (la calle, arriba): eu = [1, 0], ev = [0, 1]
  const FACHADA_ARRIBA = [1, 0]

  it('la holgura es la del generador: 0,8 m del alero más largo, en px de 0,5 m', () => {
    expect(HOLGURA_PX).toBeCloseTo(1.6)
  })

  it('corre la huella la holgura desde su fachada hacia la calle, sin tocar la original', () => {
    const huella = cuadro(80, 20)
    expect(corridaHaciaLaCalle(huella, FACHADA_ARRIBA).map(([x, y]) => [x, +y.toFixed(6)]))
      .toEqual([[80, 18.4], [90, 18.4], [90, 28.4], [80, 28.4]])
    expect(huella).toEqual(cuadro(80, 20))
    // con eu = [0, −1] es ev = [1, 0]: la calle queda hacia −ev, a la izquierda
    expect(corridaHaciaLaCalle(huella, [0, -1])[0].map((v) => +v.toFixed(6))).toEqual([78.4, 20])
  })

  it('cede si su huella comparte área con una casa que nace en la época', () => {
    const frente = cuadro(78, 14, 8) // pisa la esquina de arriba a la izquierda de enB
    expect(cedeAnteUnaNueva({ huella: enB.huella }, [frente])).toBe(true)
  })

  it('cede si la toca su huella corrida la holgura hacia la calle, aunque la original no la pise', () => {
    const frente = [[80, 10], [90, 10], [90, 19], [80, 19]] // a 1 px de la fachada: dentro de la holgura
    expect(cedeAnteUnaNueva({ huella: enB.huella }, [frente])).toBe(false)
    expect(cedeAnteUnaNueva({ huella: enB.huella, corrida: corridaHaciaLaCalle(enB.huella, FACHADA_ARRIBA) }, [frente])).toBe(true)
  })

  it('no cede ante la casa nueva que solo la toca por un borde, ni ante la que está más lejos que la holgura', () => {
    const corrida = corridaHaciaLaCalle(enB.huella, FACHADA_ARRIBA)
    expect(cedeAnteUnaNueva({ huella: enB.huella, corrida }, [[[90, 20], [100, 20], [100, 30], [90, 30]]])).toBe(false)
    expect(cedeAnteUnaNueva({ huella: enB.huella, corrida }, [[[80, 10], [90, 10], [90, 18], [80, 18]]])).toBe(false)
  })

  it('explica la muerte de la casa que cede, con su manzana en pie', () => {
    const frente = cuadro(78, 14, 8)
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], nuevas: [frente] })).toEqual([])
    // también la recortada: renace dentro de su huella vieja, con la fachada mirando a la franja
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], nuevas: [cuadro(80, 22, 8)] })).toEqual([])
  })

  it('la explica aunque el release no traiga la calzada de 1936: no depende de ella', () => {
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: null, nuevas: [cuadro(78, 14, 8)] })).toEqual([])
  })

  it('sin una casa nueva encima ni a la holgura sigue siendo un hueco', () => {
    const lejos = cuadro(40, 40, 5)
    const enBCorrida = { ...enB, corrida: corridaHaciaLaCalle(enB.huella, FACHADA_ARRIBA) }
    expect(muertesSinR13({ muertas: [enBCorrida], antes, ahora, recintos: [], nuevas: [lejos] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
    // y sin casas nuevas (antes de 1936 no hay frentes: no se pasan) nada se excusa
    expect(muertesSinR13({ muertas: [enBCorrida], antes, ahora, recintos: [] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  // medido en los datos completos de datos-2026-12-05-5d5bf49: una casa de 6 m² que ya en 1911 caía fuera de toda
  // manzana cede en 1936 ante una casa del frente (la 3987 del pak, en px 10862, 7646)
  it('explica también la de una casa que no estaba en una manzana: cedió igual', () => {
    const fuera = { casa: 9, huella: cuadro(50, 20, 4) } // entre A y B, en la calle de antes
    expect(muertesSinR13({ muertas: [fuera], antes, ahora, recintos: [] })).toEqual([{ casa: 9, motivo: 'no estaba en una manzana' }])
    expect(muertesSinR13({ muertas: [fuera], antes, ahora, recintos: [], nuevas: [cuadro(48, 18, 4)] })).toEqual([])
  })

  it('no excusa la muerte de una casa cuya manzana desapareció sin hito: eso es otra falta', () => {
    expect(muertesSinR13({ muertas: [enA], antes, ahora, recintos: [], nuevas: [cuadro(18, 18, 8)] }))
      .toEqual([{ casa: 7, motivo: 'ningún hito pisa su manzana' }])
  })
})
