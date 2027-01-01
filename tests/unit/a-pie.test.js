import { hitosConPlanta, piezasQueChocan } from '../../src/hitos/plantas.js'
import { describe, test, expect } from 'vitest'
import {
  rejillaDeCasas, choca, pasoAPie, entradaDeTeclas, joystick, puntoDeEntrada, teclaAjena, RADIO_M, VELOCIDAD,
} from '../../src/a-pie.js'

// px = m: un plano de 1 m por píxel con la plaza en (0, 0)
const aMundo = (px, py) => ({ x: px, z: py })
const cuadrado = (x, y, lado) => [x, y, x + lado, y, x + lado, y + lado, x, y + lado]

// dos casas de 10 × 10: la 0 nace en 1772 y vive siempre; la 1 nace en 1843 y muere en 1911
const datos = {
  vertices: Float32Array.from([...cuadrado(0, 0, 10), ...cuadrado(30, 0, 10)]),
  techos: Uint32Array.from([0, 4, 0, 0, 4, 4, 0, 0]),
  vida: Uint32Array.from([1 + 8 * 0, 2 + 8 * 4]),
}

describe('rejillaDeCasas y choca', () => {
  test('registra una huella extensa en todas las celdas que cruza, incluso con coordenadas negativas', () => {
    const r = rejillaDeCasas({
      vertices: [-41, -50, 42, -50, 42, 49, -41, 49],
      techos: [0, 4, 0, 0],
    }, 6, (x, z) => ({ x, z }))
    expect(r.celdas.size).toBe(36)
    expect(choca(r, -40.9, -49)).toBe(true)
    expect(choca(r, 41.9, 48)).toBe(true)
    expect(choca(r, 44, 48)).toBe(false)
  })

  test('choca dentro de una casa y a menos del radio de su pared; no, en la calle', () => {
    const r = rejillaDeCasas(datos, 1, aMundo)
    expect(choca(r, 5, 5)).toBe(true)
    expect(choca(r, 10 + RADIO_M / 2, 5)).toBe(true)
    expect(choca(r, 10 + RADIO_M * 2, 5)).toBe(false)
    expect(choca(r, 20, 20)).toBe(false)
  })

  test('solo las casas en pie en la época: la 1 está de 1843 a 1911', () => {
    expect(choca(rejillaDeCasas(datos, 1, aMundo), 35, 5)).toBe(false)
    expect(choca(rejillaDeCasas(datos, 3, aMundo), 35, 5)).toBe(true)
    expect(choca(rejillaDeCasas(datos, 4, aMundo), 35, 5)).toBe(false)
  })

  test('sin línea de tiempo (época 99) quedan las casas que no mueren, como en 1936', () => {
    const r = rejillaDeCasas(datos, 99, aMundo)
    expect(choca(r, 5, 5)).toBe(true)
    expect(choca(r, 35, 5)).toBe(false)
  })

  test('sin vida, todas las casas están', () => {
    expect(choca(rejillaDeCasas({ ...datos, vida: undefined }, 1, aMundo), 35, 5)).toBe(true)
  })
})

describe('pasoAPie', () => {
  const r = rejillaDeCasas(datos, 1, aMundo)
  const quieto = { x: 5, z: 20, rumbo: 0, mirada: 0 }

  test('rumbo 0 mira hacia −z (el norte del plano): «adelante» avanza hacia allá a la carrera', () => {
    const e = pasoAPie(quieto, { adelante: 1, lado: 0 }, 1, { choca: () => false })
    expect(e.z).toBeCloseTo(20 - VELOCIDAD.corre)
    expect(e.x).toBeCloseTo(5)
  })

  test('al correr, «lado» va a la derecha', () => {
    const e = pasoAPie(quieto, { adelante: 0, lado: 1, corre: true }, 1, { choca: () => false })
    expect(e.x).toBeCloseTo(5 + VELOCIDAD.corre)
  })

  test('contra una pared de frente no pasa; en diagonal se desliza a lo largo de ella', () => {
    // la casa 0 ocupa z de 0 a 10: desde z = 11 hacia el norte, choca
    const frente = pasoAPie({ ...quieto, z: 11 }, { adelante: 1, lado: 0 }, 1, { choca: (x, z) => choca(r, x, z) })
    expect(frente.z).toBe(11)
    const diagonal = pasoAPie({ ...quieto, z: 11, rumbo: Math.PI / 4 }, { adelante: 1, lado: 0 }, 1, { choca: (x, z) => choca(r, x, z) })
    expect(diagonal.z).toBe(11)
    expect(diagonal.x).toBeGreaterThan(5)
  })

  test('no toca el estado de entrada', () => {
    const e = { ...quieto }
    pasoAPie(e, { adelante: 1, lado: 0 }, 1, { choca: () => false })
    expect(e).toEqual(quieto)
  })
})

describe('entradaDeTeclas', () => {
  test('WASD y las flechas corren por defecto y cualquiera de las dos Mayús permite caminar', () => {
    expect(entradaDeTeclas(new Set(['KeyW']))).toEqual({ adelante: 1, lado: 0, corre: true })
    expect(entradaDeTeclas(new Set(['ArrowDown', 'KeyD', 'ShiftLeft']))).toEqual({ adelante: -1, lado: 1, corre: false })
    expect(entradaDeTeclas(new Set(['ArrowUp', 'ShiftRight']))).toEqual({ adelante: 1, lado: 0, corre: false })
    expect(entradaDeTeclas(new Set(['KeyW', 'KeyS']))).toEqual({ adelante: 0, lado: 0, corre: true })
  })
})

describe('joystick', () => {
  test('el corrimiento del dedo, hasta el radio: arriba es adelante', () => {
    expect(joystick({ x: 100, y: 100 }, { x: 100, y: 74 })).toEqual({ adelante: 0.5, lado: 0 })
    const lejos = joystick({ x: 100, y: 100 }, { x: 300, y: 100 })
    expect(lejos.lado).toBe(1)
    expect(lejos.adelante).toBeCloseTo(0)
  })
})

describe('puntoDeEntrada', () => {
  const r = rejillaDeCasas(datos, 1, aMundo)
  test('donde mira la cámara si está cerca; si no, en la plaza', () => {
    expect(puntoDeEntrada({ x: 20, z: 20, dist: 400 }, (x, z) => choca(r, x, z))).toMatchObject({ x: 20, z: 20 })
    expect(puntoDeEntrada({ x: 900, z: 900, dist: 5000 }, () => false)).toMatchObject({ x: 0, z: 0 })
  })

  test('si ese lugar está dentro de una casa, busca el más cercano que no', () => {
    const p = puntoDeEntrada({ x: 5, z: 5, dist: 400 }, (x, z) => choca(r, x, z))
    expect(choca(r, p.x, p.z)).toBe(false)
    expect(Math.hypot(p.x - 5, p.z - 5)).toBeLessThan(12)
  })
})

describe('teclaAjena', () => {
  const en = (selectores) => ({ closest: (s) => (selectores.some((x) => s.split(',').map((y) => y.trim()).includes(x)) ? {} : null) })

  test('lo que nace en un campo de texto o en un diálogo es suyo, sea la tecla que sea', () => {
    // Arrange
    const teclas = ['ArrowLeft', 'KeyW', 'KeyE', 'Escape', 'Space']
    // Act
    const ajenas = teclas.flatMap((code) => [en(['input']), en(['dialog']), en(['[role="dialog"]'])].map((target) => teclaAjena({ code, target })))
    // Assert
    expect(ajenas.every(Boolean)).toBe(true)
  })

  test('Espacio sobre un botón o un enlace es del control; las demás teclas sobre un botón son del modo', () => {
    // Arrange
    const boton = en(['button'])
    // Act y Assert
    expect(teclaAjena({ code: 'Space', target: en(['summary']) })).toBe(true)
    expect(teclaAjena({ code: 'Space', target: boton })).toBe(true)
    expect(teclaAjena({ code: 'Space', target: en(['a']) })).toBe(true)
    expect(teclaAjena({ code: 'KeyW', target: boton })).toBe(false)
    expect(teclaAjena({ code: 'Space', target: en([]) })).toBe(false)
    expect(teclaAjena({ code: 'Space', target: null })).toBe(false)
  })
})

describe('rejillaDeCasas con las plantas de los hitos (T33j.7b, I1772-013)', () => {
  const plantas = [
    { id: 'catedral', nace: 1, muere: 0, planta: [[[100, 100], [120, 100], [120, 130], [100, 130]]] },
    { id: 'plaza', nace: 1, muere: 0, transitable: true, planta: [[[200, 200], [260, 200], [260, 260], [200, 260]]] },
  ]

  test('el caminante choca con la planta de un hito en pie, y no antes de que nazca', () => {
    expect(choca(rejillaDeCasas(datos, 1, aMundo, plantas), 110, 115)).toBe(true)
    expect(choca(rejillaDeCasas(datos, 0, aMundo, plantas), 110, 115)).toBe(false)
  })

  test('la planta de un hito transitable (una plaza) se camina', () => {
    expect(choca(rejillaDeCasas(datos, 1, aMundo, plantas), 230, 230)).toBe(false)
  })

  test('con `choque`, choca eso y no la planta: una galería abierta se camina entre el muro y los postes', () => {
    const galeria = [{ id: 'estacion', nace: 1, muere: 0, planta: [[[300, 300], [340, 300], [340, 320], [300, 320]]],
      choque: [[[300, 300], [340, 300], [340, 310], [300, 310]], [[319.8, 319.8], [320.2, 319.8], [320.2, 320.2], [319.8, 320.2]]] }]
    const r = rejillaDeCasas(datos, 1, aMundo, galeria)
    expect(choca(r, 320, 305)).toBe(true) // el cuerpo cerrado
    expect(choca(r, 320, 315)).toBe(false) // la galería, a 5 m del muro y de los postes
    expect(choca(r, 320, 320)).toBe(true) // un poste
  })

  test('una pieza de `choque` con su propia vida solo choca mientras está en pie', () => {
    const corta = [{ id: 'estacion', nace: 1, muere: 0, planta: [[[300, 300], [340, 300], [340, 320], [300, 320]]],
      choque: [{ nace: 1, muere: 3, poligono: [[319.8, 319.8], [320.2, 319.8], [320.2, 320.2], [319.8, 320.2]] }] }]
    expect(choca(rejillaDeCasas(datos, 2, aMundo, corta), 320, 320)).toBe(true)
    expect(choca(rejillaDeCasas(datos, 3, aMundo, corta), 320, 320)).toBe(false)
    expect(choca(rejillaDeCasas(datos, 0, aMundo, corta), 320, 320)).toBe(false)
  })
})

describe('la colisión de los hitos grandes y la entrada (revisión de #152)', () => {
  const grande = [{ id: 'capitolio', nace: 1, muere: 0, patio: true, planta: [[[0, 0], [92, 0], [92, 108], [0, 108]]] }]
  const chica = [{ id: 'capilla', nace: 1, muere: 0, planta: [[[200, 0], [212, 0], [212, 30], [200, 30]]] }]

  test('en un hito grande choca la crujía junto al borde, no el patio del medio', () => {
    const rejilla = rejillaDeCasas(datos, 1, aMundo, grande)
    expect(choca(rejilla, 3, 50)).toBe(true)
    expect(choca(rejilla, 46, 54)).toBe(false)
  })

  test('un hito chico (una nave) choca entero', () => {
    expect(choca(rejillaDeCasas(datos, 1, aMundo, chica), 206, 15)).toBe(true)
  })

  test('una planta grande sin patio declarado (la nave de la Catedral, 78 × 27 m) choca entera: el patio no se infiere del tamaño', () => {
    const nave = [{ id: 'catedral', nace: 1, muere: 0, planta: [[[300, 0], [378, 0], [378, 27], [300, 27]]] }]
    expect(choca(rejillaDeCasas(datos, 1, aMundo, nave), 339, 13.5)).toBe(true)
    expect(choca(rejillaDeCasas(datos, 1, aMundo, grande.map(({ patio, ...h }) => h)), 46, 54)).toBe(true)
  })

  test('hitosConPlanta conserva el patio de los hitos que lo modelan (Capitolio, Miraflores, Hospital Civil, Beneficencia) y nada más', () => {
    const conPatio = hitosConPlanta().filter((h) => h.patio).map((h) => h.id).sort()
    // el Hospital Civil para hombres (#351): cuatro crujías de 8 m alrededor de un patio de 33 × 24 m; la Casa de
    // Beneficencia (#348) y el Asilo de Huérfanos (#349): cuatro crujías alrededor de patios de 33 × 32 y 11 × 7 m
    expect(conPatio).toEqual(['capitolio', 'casa-beneficencia', 'hospital-civil-hoyo', 'miraflores'])
  })

  test('desde dentro de una planta sólida grande la entrada encuentra la calle aunque esté a más de 40 m', () => {
    const solida = [{ id: 'cuadra', nace: 1, muere: 0, planta: [[[500, 500], [612, 500], [612, 612], [500, 612]]] }]
    const rejilla = rejillaDeCasas({ vertices: new Float32Array(), techos: new Uint32Array(), vida: new Uint32Array() }, 1, aMundo,
      solida)
    const p = puntoDeEntrada({ x: 556, z: 556, dist: 0 }, (x, z) => choca(rejilla, x, z))
    expect(choca(rejilla, p.x, p.z)).toBe(false)
  })

  test.each([[5, 1936], [6, 1946]])('desde el centro del Cementerio General del Sur se sale a un lugar libre (época %i, %i)', (epoca) => {
    const plantas = hitosConPlanta().filter((h) => h.id === 'cementerio-sur')
    const mundo = (px, py) => ({ x: (px - 7100) * 0.5, z: (py - 12500) * 0.5 }) // medio metro por píxel, como el mosaico
    const rejilla = rejillaDeCasas({ vertices: new Float32Array(), techos: new Uint32Array(), vida: new Uint32Array() }, epoca, mundo, plantas)
    expect(choca(rejilla, 0, 0)).toBe(true)
    const p = puntoDeEntrada({ x: 0, z: 0, dist: 0 }, (x, z) => choca(rejilla, x, z))
    expect(choca(rejilla, p.x, p.z)).toBe(false)
    expect(Math.hypot(p.x, p.z)).toBeLessThan(250) // el borde más cercano, no cualquier lugar
  })
})

describe('la velocidad a pie', () => {
  test('corre a 25,2 km/h y con Mayús camina a 5,22 km/h', () => {
    expect(VELOCIDAD.paso * 3.6).toBeCloseTo(5.22)
    expect(VELOCIDAD.corre * 3.6).toBeCloseTo(25.2)
  })
})

 test('El Silencio bloquea la planta baja desde1945 y deja abiertos patios y galerías', async () => {
  const { PLANTAS_SILENCIO } = await import('../../src/hitos/datos/el-silencio-plantas.js')
  const { pixelSilencio } = await import('../../src/hitos/datos/el-silencio.js')
  const plantas = hitosConPlanta().filter(h => h.id.startsWith('silencio-bloque-'))
  expect(plantas).toHaveLength(7)
  const vacio = { vertices: [], techos: [], vida: [] }
  const antes = rejillaDeCasas(vacio, 5, aMundo, plantas)
  const despues = rejillaDeCasas(vacio, 6, aMundo, plantas)
  for (const h of plantas) {
    const centro = h.planta[0].reduce((s,p)=>[s[0]+p[0]/3,s[1]+p[1]/3],[0,0])
    expect(choca(antes,...centro)).toBe(false)
    expect(choca(despues,...centro)).toBe(true)
  }
  const centro = ps => ps.reduce((s,p)=>[s[0]+p[0]/ps.length,s[1]+p[1]/ps.length],[0,0])
  for (const id of ['6','7']) {
    const p = PLANTAS_SILENCIO[id].plantas[0]
    expect(choca(despues,...pixelSilencio(centro(p.patios[0])))).toBe(false)
    const [a,b] = p.exterior
    const medio = [(a[0]+b[0])/2,(a[1]+b[1])/2]
    expect(choca(despues,...pixelSilencio(medio))).toBe(false)
  }
 })

test('el pedestal ocupa el centro de la plaza solo desde 1889', () => {
  const piezas = piezasQueChocan().filter(p => p.id === 'plaza-bolivar')
  const rejilla = e => rejillaDeCasas({ vertices: [], techos: [] }, e, aMundo, piezas)
  expect(choca(rejilla(2), 8964.25, 6834.5)).toBe(false)
  for (const e of [3, 4, 5, 6]) expect(choca(rejilla(e), 8964.25, 6834.5)).toBe(true)
})

test('la palanca ignora el temblor en el centro y acota la diagonal', () => {
  const centro = { x: 0, y: 0 }
  expect(joystick(centro, { x: 2, y: 2 }, 40, 5)).toEqual({ lado: 0, adelante: 0 })
  const { adelante, lado } = joystick(centro, { x: 100, y: -100 })
  expect(adelante).toBeCloseTo(Math.SQRT1_2)
  expect(lado).toBeCloseTo(adelante)
})
