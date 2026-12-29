import { describe, expect, test } from 'vitest'
import {
  BANDA_CALLE_M, DIST_MAX_M, EPOCAS_SUELO, M_POR_PX, PLAZA_MAX_M2,
  poligonosDeInforme, cajaDeManzanas, distanciaFirmada, plazasDeEpoca, despejarPlazas, codificar, soloCalles, MEDIA_CALLE_M, metaSueloManzanas,
  recintosDeHitos, recintosEnCuadraPropia, conCalleDeHitos, sinFranjaAlPie,
} from '../../tools/suelo-manzanas-lib.mjs'

const METRO = 0.5 // m por px del plano, como el mosaico de 1936
// un cuadrado de 40 m de lado (80 px) con la esquina en (100, 100) px
const CUADRADO = [[100, 100], [180, 100], [180, 180], [100, 180]]
const leer = (campo, x, y, caja) => campo.distancias[
  Math.floor(((y - caja[1]) * METRO) / campo.pasoY) * campo.ancho + Math.floor(((x - caja[0]) * METRO) / campo.pasoX)]

describe('poligonosDeInforme', () => {
  test('devuelve el contorno de cada manzana como anillos, congelados, y salta las que no tienen tres puntos', () => {
    // Arrange
    const informe = { manzanas: [{ id: 'A', poligono: CUADRADO }, { id: 'B', poligono: [[0, 0], [1, 1]] }, { id: 'C' }] }
    // Act
    const manzanas = poligonosDeInforme(informe)
    // Assert
    expect(manzanas).toEqual([[CUADRADO]])
    expect(Object.isFrozen(manzanas[0][0])).toBe(true)
  })

  test('prefiere el límite real (con sus huecos) al rectángulo del plan', () => {
    const limite = [[100, 100], [140, 100], [140, 180], [100, 180]]
    const hueco = [[110, 110], [120, 110], [120, 120], [110, 120]]
    const manzanas = poligonosDeInforme({ manzanas: [{ id: 'A', poligono: CUADRADO, limite, huecos: [hueco, [[0, 0]]] }] })
    expect(manzanas).toEqual([[limite, hueco]])
  })

  test('falla sin lista de manzanas o con una coordenada que no es un par de números', () => {
    expect(() => poligonosDeInforme({})).toThrow(/manzanas/)
    expect(() => poligonosDeInforme({ manzanas: [{ id: 'X', poligono: [[0, 0], [1, 'a'], [2, 2]] }] })).toThrow(/X/)
    expect(() => poligonosDeInforme({ manzanas: [{ id: 'Y', poligono: CUADRADO, limite: CUADRADO, huecos: [[[0, 0], [1, null], [2, 2]]] }] })).toThrow(/Y/)
  })
})

describe('cajaDeManzanas', () => {
  test('envuelve todos los contornos con DIST_MAX_M de margen, en px enteros', () => {
    const margen = DIST_MAX_M / METRO
    expect(cajaDeManzanas([[[CUADRADO]]], METRO)).toEqual([100 - margen, 100 - margen, 180 + margen, 180 + margen])
  })
})

describe('distanciaFirmada', () => {
  const caja = cajaDeManzanas([[[CUADRADO]]], METRO)
  const campo = distanciaFirmada([[CUADRADO]], caja, { metro: METRO })

  test('es positiva adentro de la manzana y negativa afuera, en metros hasta el borde', () => {
    // el centro del cuadrado está a 20 m de cada lado (saturado a DIST_MAX_M)
    expect(leer(campo, 140, 140, caja)).toBeCloseTo(Math.min(20, DIST_MAX_M), 0)
    // 3 m adentro del lado oeste
    expect(leer(campo, 106, 140, caja)).toBeCloseTo(3, 0)
    // 3 m afuera del lado oeste (el centro del texel que tiene a x = 94 px)
    expect(leer(campo, 94, 140, caja)).toBeCloseTo(-3, 0)
  })

  test('satura en ±DIST_MAX_M', () => {
    for (const d of campo.distancias) expect(Math.abs(d)).toBeLessThanOrEqual(DIST_MAX_M)
  })

  test('un hueco de la manzana queda afuera (calle), aunque otra manzana no lo tape', () => {
    const hueco = [[120, 120], [160, 120], [160, 160], [120, 160]] // 20 m de lado, en el medio
    const c = cajaDeManzanas([[[CUADRADO, hueco]]], METRO)
    const conHueco = distanciaFirmada([[CUADRADO, hueco]], c, { metro: METRO })
    expect(leer(conHueco, 140, 140, c)).toBeLessThan(0)
    expect(leer(conHueco, 106, 140, c)).toBeGreaterThan(0)
  })

  test('une las manzanas que se pisan sin restarse', () => {
    const otro = CUADRADO.map(([x, y]) => [x + 40, y])
    const c = cajaDeManzanas([[[CUADRADO], [otro]]], METRO)
    const unidos = distanciaFirmada([[CUADRADO], [otro]], c, { metro: METRO })
    // (160, 140) está adentro de los dos
    expect(leer(unidos, 160, 140, c)).toBeGreaterThan(0)
  })
})

describe('plazasDeEpoca', () => {
  const marcas = [
    { id: 'plaza-mayor', nombres: [[1, 'Plaza Mayor'], [3, 'Plaza Bolívar']], hito: 'plaza' },
    { id: 'sj', nombre: 'Plaza de San Jacinto', x: 10, y: 20, nace: 1, muere: 3 },
    { id: 'iglesia', nombre: 'San Pablo', x: 5, y: 5, nace: 1 },
    { id: 'nueva', nombre: 'Plaza Henry Clay', x: 7, y: 7, nace: 5 },
  ]
  const hitos = [{ id: 'plaza', x: 1, y: 2, nace: 1 }]

  test('da la posición de las plazas en pie y nombradas como plaza en la época', () => {
    expect(plazasDeEpoca(marcas, hitos, 1)).toEqual([{ id: 'plaza-mayor', x: 1, y: 2 }, { id: 'sj', x: 10, y: 20 }])
    expect(plazasDeEpoca(marcas, hitos, 3)).toEqual([{ id: 'plaza-mayor', x: 1, y: 2 }])
  })

  test('falla si una marca apunta a un hito que no existe', () => {
    expect(() => plazasDeEpoca([{ id: 'p', nombre: 'Plaza X', hito: 'nada' }], [], 1)).toThrow(/nada/)
  })
})

describe('despejarPlazas', () => {
  // dos manzanas de 40 m separadas por 60 m de plaza; afuera de todo, campo abierto sin límite
  const oeste = CUADRADO
  const este = CUADRADO.map(([x, y]) => [x + 200, y])
  const caja = cajaDeManzanas([[[oeste], [este]]], METRO)
  const campo = distanciaFirmada([[oeste], [este]], caja, { metro: METRO })

  test('la plaza (el claro cerrado más lejos que la banda de calle) queda como calle', () => {
    // la plaza, en (230, 140): a 25 m de las dos manzanas → abierto antes de despejar
    expect(leer(campo, 230, 140, caja)).toBeLessThan(-BANDA_CALLE_M)
    const despejado = despejarPlazas(campo, caja, [{ id: 'p', x: 230, y: 140 }], { metro: METRO, maxM2: 1e9 })
    expect(leer(despejado, 230, 140, caja)).toBeGreaterThan(-BANDA_CALLE_M)
    expect(leer(despejado, 230, 140, caja)).toBeLessThan(0)
    // no toca el campo original
    expect(leer(campo, 230, 140, caja)).toBeLessThan(-BANDA_CALLE_M)
  })

  test('no despeja un claro más grande que el límite: es campo, no una plaza', () => {
    const despejado = despejarPlazas(campo, caja, [{ id: 'p', x: 230, y: 140 }], { metro: METRO, maxM2: 100 })
    expect(leer(despejado, 230, 140, caja)).toBeLessThan(-BANDA_CALLE_M)
  })

  test('ignora la plaza cuyo punto cae en una manzana, en la banda de calle o fuera de la caja', () => {
    const plazas = [{ id: 'a', x: 140, y: 140 }, { id: 'b', x: 92, y: 140 }, { id: 'c', x: -999, y: 0 }]
    const despejado = despejarPlazas(campo, caja, plazas, { metro: METRO, maxM2: 1e9 })
    expect(Array.from(despejado.distancias)).toEqual(Array.from(campo.distancias))
  })

  test('el límite por omisión deja pasar una plaza mayor de ~120 m de lado', () => {
    expect(PLAZA_MAX_M2).toBeGreaterThan(120 * 120)
  })
})

describe('la calle entre dos hitos con cuadra propia es calle, no campo', () => {
  // dos cuadras de 80 × 50 m con una calle de 16 m en medio (y de 300 a 332 px), lejos de toda otra manzana
  const NORTE = [[300, 200], [460, 200], [460, 300], [300, 300]]
  const SUR = [[300, 332], [460, 332], [460, 432], [300, 432]]
  const LEJOS = [[900, 900], [940, 900], [940, 940], [900, 940]]
  const caja = [100, 100, 1000, 1000]
  const campo = distanciaFirmada([[LEJOS]], caja, { metro: METRO })
  const poner = (recintos) => conCalleDeHitos(campo, caja, recintos, { metro: METRO })
  const arreglado = poner([NORTE, SUR])
  const esCalle = (d) => d < 0 && d > -BANDA_CALLE_M

  test('sin los hitos la calle queda como campo; con ellos, es calle de lado a lado', () => {
    expect(leer(campo, 380, 316, caja)).toBe(-DIST_MAX_M)
    for (const y of [302, 316, 330]) expect(esCalle(leer(arreglado, 380, y, caja)), `y=${y}`).toBe(true)
  })

  test('alrededor de la cuadra también hay calle, y más allá sigue el campo', () => {
    expect(esCalle(leer(arreglado, 290, 250, caja))).toBe(true)
    expect(leer(arreglado, 240, 250, caja)).toBeLessThan(-BANDA_CALLE_M)
  })

  test('en una calle más ancha que dos bandas no queda una tira verde por el medio', () => {
    const lejos = SUR.map(([x, y]) => [x, y + 24]) // 28 m entre cuadras
    const ancha = poner([NORTE, lejos])
    for (const x of [320, 380, 440]) expect(esCalle(leer(ancha, x, 328, caja)), `x=${x}`).toBe(true)
  })

  test('si el hito se retiró de su cuadra, el retiro es calle hasta la fachada', () => {
    // el recinto queda 14 m (28 px) adentro del contorno viejo, como la Universidad desde 1889
    const recinto = [[300, 200], [460, 200], [460, 272], [300, 272]]
    const retirado = poner([recinto, SUR])
    for (const y of [274, 284, 296, 304]) expect(esCalle(leer(retirado, 380, y, caja)), `y=${y}`).toBe(true)
  })

  test('adentro del recinto (claustros, jardines, plazas) no cambia nada, y al pie del muro no asoma verde', () => {
    for (const y of [210, 250, 290]) expect(leer(arreglado, 380, y, caja), `y=${y}`).toBe(leer(campo, 380, y, caja))
    expect(esCalle(leer(arreglado, 380, 299, caja))).toBe(true)
  })

  test('un recinto en varias piezas no deja calle en la costura entre ellas', () => {
    // la misma cuadra partida por x = 380, con las piezas pegadas
    const piezas = [[[300, 200], [380, 200], [380, 300], [300, 300]], [[380, 200], [460, 200], [460, 300], [380, 300]]]
    const partido = poner([...piezas, SUR])
    for (const x of [376, 378, 380, 382, 384]) expect(leer(partido, x, 250, caja), `x=${x}`).toBe(-DIST_MAX_M)
    expect(esCalle(leer(partido, 380, 299, caja))).toBe(true) // y el muro de afuera sigue igual
  })

  test('las manzanas que siguen en pie no cambian y el campo original no se toca', () => {
    expect(leer(arreglado, 920, 920, caja)).toBe(leer(campo, 920, 920, caja))
    expect(leer(campo, 380, 316, caja)).toBe(-DIST_MAX_M)
    expect(poner([])).toBe(campo)
  })
})

describe('sinFranjaAlPie: ninguna fachada pisa césped por el lado de la calle', () => {
  // una manzana de 100 × 100 m con un hito cuyo frente quedó 3 m (6 px) detrás del borde sur
  const MANZANA = [[300, 300], [500, 300], [500, 500], [300, 500]]
  const RECINTO = [[340, 420], [420, 420], [420, 494], [340, 494]]
  const caja = [200, 200, 600, 600]
  const campo = distanciaFirmada([[MANZANA]], caja, { metro: METRO })
  const limpio = sinFranjaAlPie(campo, caja, [RECINTO], { metro: METRO })

  test('la calle entra un poco bajo las casas: el verde empieza adentro', () => {
    expect(leer(campo, 301, 350, caja)).toBeGreaterThan(0)
    expect(leer(limpio, 301, 350, caja)).toBeLessThan(0)
    expect(leer(limpio, 310, 350, caja)).toBeGreaterThan(0)
  })

  test('delante del hito, la franja entre el borde de la manzana y la fachada es calle', () => {
    expect(leer(campo, 380, 495, caja)).toBeGreaterThan(0)
    expect(leer(limpio, 380, 495, caja)).toBeLessThan(0)
  })

  test('un jardín delantero de más de 5 m sigue verde entero, sin rayas', () => {
    for (const retiro of [7, 9]) {
      const alFondo = [[340, 420], [420, 420], [420, 500 - 2 * retiro], [340, 500 - 2 * retiro]]
      const jardin = sinFranjaAlPie(campo, caja, [alFondo], { metro: METRO })
      for (let m = 3; m < retiro; m++) expect(leer(jardin, 380, 500 - 2 * m, caja), `retiro ${retiro}, a ${m} m`).toBeGreaterThan(0)
    }
  })

  test('en un borde inclinado el filo del verde no se dentea: siempre cae adentro, parejo', () => {
    const [cx, cy, giro] = [400, 400, 3 * Math.PI / 180]
    const girar = ([x, y]) => [cx + (x - cx) * Math.cos(giro) - (y - cy) * Math.sin(giro), cy + (x - cx) * Math.sin(giro) + (y - cy) * Math.cos(giro)]
    const inclinada = sinFranjaAlPie(distanciaFirmada([[MANZANA.map(girar)]], caja, { metro: METRO }), caja, [], { metro: METRO })
    // de afuera hacia adentro, a cada metro del borde, en 60 puntos a lo largo
    const alLado = (metros) => Array.from({ length: 60 }, (_, k) => leer(inclinada, ...girar([325 + 2.5 * k, 500 - 2 * metros]), caja))
    expect(Math.max(...alLado(-1))).toBeLessThan(-1)
    expect(Math.max(...alLado(0))).toBeLessThan(0)
    expect(Math.min(...alLado(4))).toBeGreaterThan(0.5)
  })

  test('el solar de atrás y el resto de la manzana siguen verdes, y la calle no cambia', () => {
    expect(leer(limpio, 380, 414, caja)).toBeGreaterThan(0)
    expect(leer(limpio, 460, 490, caja)).toBeGreaterThan(0)
    expect(leer(limpio, 280, 350, caja)).toBeLessThan(0)
    expect(leer(limpio, 220, 350, caja)).toBe(leer(campo, 220, 350, caja))
  })
})

describe('recintosDeHitos y recintosEnCuadraPropia', () => {
  const PLANTA = [[110, 110], [170, 110], [170, 170]]
  const retirada = { id: 'U1', poligono: CUADRADO, limite: CUADRADO, huecos: [], hitos: ['capitolio'] }
  const hitos = [
    { id: 'capitolio', nace: 3, muere: 0, planta: [PLANTA], suprime: [CUADRADO] },
    { id: 'capitolio', nace: 1, muere: 3, planta: [PLANTA], suprime: [] },
    { id: 'otro', nace: 1, muere: 0, planta: [PLANTA], suprime: [] },
  ]

  test('el recinto de un hito es su planta y lo que reserva, en la época en que está en pie', () => {
    expect(recintosDeHitos(hitos, 4)).toEqual([PLANTA, CUADRADO, PLANTA])
    expect(recintosDeHitos(hitos, 2)).toEqual([PLANTA, PLANTA])
  })

  test('con cuadra propia, solo los hitos que el informe dice que ocupan una cuadra retirada', () => {
    expect(recintosEnCuadraPropia({ manzanas: [], retiradasPorHito: [retirada] }, hitos, 4)).toEqual([PLANTA, CUADRADO])
    expect(recintosEnCuadraPropia({ manzanas: [] }, hitos, 4)).toEqual([])
  })
})

describe('codificar', () => {
  test('lleva la distancia de cada época a su canal: 0 m es el medio, ±DIST_MAX_M los extremos', () => {
    const a = { ancho: 2, alto: 1, distancias: Float32Array.from([0, DIST_MAX_M]) }
    const b = { ancho: 2, alto: 1, distancias: Float32Array.from([-DIST_MAX_M, DIST_MAX_M / 2]) }
    const c = { ancho: 2, alto: 1, distancias: Float32Array.from([DIST_MAX_M, -DIST_MAX_M]) }
    const { datos, canales } = codificar([a, b, c])
    expect(canales).toBe(3)
    expect(Array.from(datos)).toEqual([128, 0, 255, 255, 191, 0])
  })

  test('falla si los campos no tienen las mismas medidas', () => {
    expect(() => codificar([{ ancho: 1, alto: 1, distancias: [0] }, { ancho: 2, alto: 1, distancias: [0, 0] }])).toThrow(/medidas/)
  })
})

describe('metaSueloManzanas', () => {
  test('dice dónde va la textura, qué época va en cada canal y con qué medidas', () => {
    const meta = metaSueloManzanas({ caja: [0, 0, 10, 10], ancho: 3, alto: 3, manzanas: { 1772: 2, 1843: 3, 1889: 4 } })
    expect(meta).toMatchObject({
      imagen: 'plano/suelo-manzanas.png', caja: [0, 0, 10, 10], ancho: 3, alto: 3,
      m_por_px: M_POR_PX, dist_max_m: DIST_MAX_M, banda_calle_m: BANDA_CALLE_M, canales: [1772, 1843, 1889],
    })
    expect(meta.manzanas).toEqual({ 1772: 2, 1843: 3, 1889: 4 })
    expect(EPOCAS_SUELO.map((e) => e.año)).toEqual([1772, 1843, 1889])
  })
})

describe('soloCalles: en 1772 es calle lo que el plano dibuja como calle (#972)', () => {
  // una manzana de 40 m con una calle a 4,2 m de su lado oeste y nada de los otros lados
  const caja = [0, 0, 400, 400]
  const campo = distanciaFirmada([[CUADRADO]], caja, { metro: METRO })
  const eje = [[91.6, 20], [91.6, 260]]
  const suelo = soloCalles(campo, caja, { ejes: [eje], plazas: [], metro: METRO })

  test('la calle es de tierra de pared a pared', () => {
    expect(leer(suelo, 91, 140, caja)).toBeLessThan(0)
    expect(leer(suelo, 96, 140, caja)).toBeLessThan(0)
    expect(leer(suelo, 91, 240, caja)).toBeLessThan(0) // y sigue donde ya no hay manzana
  })

  test('del lado sin calle queda solo un paso al pie de la manzana, no una banda de 12 m', () => {
    expect(leer(campo, 196, 140, caja)).toBeGreaterThan(-BANDA_CALLE_M) // antes, tierra
    expect(leer(suelo, 196, 140, caja)).toBeGreaterThan(0)
    expect(leer(suelo, 184, 140, caja)).toBeLessThan(0)
  })

  test('una casa suelta en el campo no tiene halo: su paso no lleva a ninguna calle', () => {
    const suelta = [[300, 300], [330, 300], [330, 330], [300, 330]]
    const dos = distanciaFirmada([[CUADRADO], [suelta]], caja, { metro: METRO })
    const conSuelta = soloCalles(dos, caja, { ejes: [eje], plazas: [], metro: METRO })
    expect(leer(conSuelta, 334, 315, caja)).toBeGreaterThan(0)
    expect(leer(conSuelta, 184, 140, caja)).toBeLessThan(0)
  })

  test('el hueco entre dos manzanas enfrentadas es calle aunque el plano no trace su eje, salvo junto al agua', () => {
    const vecina = CUADRADO.map(([x, y]) => [x + 120, y]) // a 20 m
    const dos = distanciaFirmada([[CUADRADO], [vecina]], caja, { metro: METRO })
    const hueco = (agua) => leer(soloCalles(dos, caja, { ejes: [eje], plazas: [], agua, metro: METRO }), 200, 140, caja)
    expect(hueco([])).toBeLessThan(0)
    expect(hueco([[[[196, 60], [204, 60], [204, 220], [196, 220]]]])).toBeGreaterThan(0)
  })

  test('adentro de la manzana no cambia nada y no toca el campo original', () => {
    expect(leer(suelo, 140, 140, caja)).toBe(leer(campo, 140, 140, caja))
    expect(leer(campo, 190, 140, caja)).toBeLessThan(0)
  })

  test('un frente retirado de su calle no deja una franja verde al pie de la pared (#971)', () => {
    const lejos = soloCalles(campo, caja, { ejes: [[[78, 20], [78, 260]]], plazas: [], metro: METRO }) // eje a 11 m
    for (const x of [97, 92, 88, 84, 80]) expect(leer(lejos, x, 140, caja)).toBeLessThan(0)
  })

  test('una plazuela es suelo público aunque ninguna calle la cruce (#973)', () => {
    const plaza = [[200, 200], [260, 200], [260, 260], [200, 260]]
    const conPlaza = soloCalles(campo, caja, { ejes: [eje], plazas: [plaza], metro: METRO })
    expect(leer(suelo, 230, 230, caja)).toBeGreaterThan(0)
    expect(leer(conPlaza, 230, 230, caja)).toBeLessThan(0)
  })

  test('el claustro de un hito es de tierra, y también el paso entre la calle y su fachada retirada (#973)', () => {
    const iglesia = [[116, 120], [150, 120], [150, 160], [116, 160]] // a 12,2 m del eje, dentro de la manzana
    const conHito = soloCalles(campo, caja, { ejes: [eje], plazas: [], edificios: [iglesia], metro: METRO })
    expect(leer(suelo, 130, 140, caja)).toBeGreaterThan(0)
    expect(leer(conHito, 130, 140, caja)).toBeLessThan(0)
    expect(leer(conHito, 108, 140, caja)).toBeLessThan(0)
    expect(leer(conHito, 172, 140, caja)).toBe(leer(campo, 172, 140, caja)) // el solar de atrás sigue verde
  })

  test('un edificio a más de 16 m, el tope del campo, no abre paso en la manzana junto al eje', () => {
    const lejano = [[250, 250], [262, 250], [262, 262], [250, 262]]
    const pegado = [[[102, 20], [102, 260]]] // el eje, dentro de la manzana
    const [sin, con] = [[], [lejano]].map((edificios) => soloCalles(campo, caja, { ejes: pegado, edificios, metro: METRO }))
    for (const x of [102, 104, 106]) expect(leer(con, x, 140, caja)).toBe(leer(sin, x, 140, caja))
  })

  test('el claustro encerrado por las alas de un hito también es de tierra', () => {
    const alas = [[[110, 110], [170, 110], [170, 122], [110, 122]], [[110, 158], [170, 158], [170, 170], [110, 170]],
      [[110, 110], [122, 110], [122, 170], [110, 170]], [[158, 110], [170, 110], [170, 170], [158, 170]]]
    const conAlas = soloCalles(campo, caja, { ejes: [eje], edificios: alas, metro: METRO })
    expect(leer(conAlas, 140, 140, caja)).toBeLessThan(0)
    const abierto = soloCalles(campo, caja, { ejes: [eje], edificios: alas.slice(0, 3), metro: METRO })
    expect(leer(abierto, 150, 140, caja)).toBeGreaterThan(0) // sin cerrar, es el solar de la manzana
  })

  test('no queda una mancha verde encerrada en medio de una calle', () => {
    // dos calles que dejan entre ellas un hueco de unos 10 m, cerrado en las puntas
    const anillo = [[230, 230], [270, 230], [270, 270], [230, 270], [230, 230]]
    const cruce = soloCalles(campo, caja, { ejes: [eje, anillo], metro: METRO })
    expect(leer(cruce, 250, 250, caja)).toBeLessThan(0)
  })

  test('nunca llega a la banda en que el visor vuelve a pintar verde', () => {
    expect(Math.min(...suelo.distancias)).toBeGreaterThan(-BANDA_CALLE_M + 1)
    expect(MEDIA_CALLE_M).toBeCloseTo(4.2)
  })
})
