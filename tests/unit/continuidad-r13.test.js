import { describe, it, expect } from 'vitest'
import { centroDeHuella, hayManzana, manzanaDe, muertesSinR13, recintosDe, texelDe } from '../e2e/continuidad-r13.js'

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
    // un eje de calle lejos tampoco la salva: la casa va de 80 a 90 px y el eje, en 300
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], ejes: [{ x: 300, y: 0, dx: 0, dy: 1, largo: 50 }] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  it('un eje de calle encima sí la explica, dentro de la banda declarada', () => {
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], ejes: [{ x: 85, y: 0, dx: 0, dy: 1, largo: 25 }] }))
      .toEqual([])
  })

  // `decodificarCalles` devuelve el PUNTO MEDIO del tramo en x,y (así lo genera tools/geo/hoy.py y así lo usan
  // src/calles.js::ubicar y tools/red-vial-corredor-lib.mjs::muestrasDeTramo), no su extremo. Tomarlo por extremo
  // corre cada segmento media longitud hacia su dirección positiva: rechaza casas que están sobre la calle y excusa
  // otras pasadas del extremo real. Lo encontraron Codex y CodeRabbit en el #441, ya fusionado.
  it('el eje se proyecta alrededor de su punto medio, no desde un extremo', () => {
    // el tramo va de y=0 a y=200 px (largo 100 m, px de 0,5 m) con su medio en y=100; la casa enB está en y=20–30
    const tramo = { x: 85, y: 100, dx: 0, dy: 1, largo: 100 }
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], ejes: [tramo] })).toEqual([])
    // y al otro lado del medio, igual: un tramo cuyo medio queda más allá de la casa
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], ejes: [{ ...tramo, y: -60 }] })).toEqual([])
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
  // La franja va de y=22 a y=26 sobre la casa enB (80–90 × 20–30 px): 10 × 4 de 10 × 10, el 40 % de la huella.
  const FRANJA_SOBRE_B = { poligono: [[78, 22], [92, 22], [92, 26], [78, 26]] }

  it('el núcleo de calzada de 1936 explica la muerte: es el dato que usa el generador', () => {
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], calzada: [FRANJA_SOBRE_B] })).toEqual([])
  })

  it('un eje de calle de OpenStreetMap ya no explica ninguna muerte: no son las calles de 1936', () => {
    // el eje pasa por el medio de la casa enB, que es lo que la regla vieja daba por bueno
    expect(muertesSinR13({ muertas: [enB], antes, ahora, recintos: [], ejes: [{ x: 85, y: 25, dx: 0, dy: 1, largo: 25 }] }))
      .toEqual([{ casa: 8, motivo: 'su manzana sigue en pie' }])
  })

  it('las épocas pueden venir de campos distintos (1889 y 1911 están en dos imágenes)', () => {
    const viejo = { campo: campoDe(ANTES), canal: 0 }
    const nuevo = { campo: { ...campoDe(AHORA), caja: [-60, -10, 60, 50] }, canal: 0 }
    // en el campo nuevo, corrido, bajo la casa de A hay manzana: el texel se busca con la caja de cada campo
    expect(muertesSinR13({ muertas: [enA], antes: viejo, ahora: nuevo, recintos: [HITO_EN_A] }))
      .toEqual([{ casa: 7, motivo: 'su manzana sigue en pie' }])
  })
})
