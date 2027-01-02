import { describe, test, expect } from 'vitest'
import { PerspectiveCamera } from 'three'
import { crearModoAPie } from '../../src/a-pie-modo.js'
import { ofrecerTranvias } from '../../src/tranvias-mov/puerta.js'
import { CALCE_HIERRO } from '../../src/hitos/datos/puentes-guaire.js'

const cuadrado = (x, y, lado) => [x, y, x + lado, y, x + lado, y + lado, x, y + lado]
const datos = { vertices: Float32Array.from(cuadrado(0, 0, 10)), techos: Uint32Array.from([0, 4, 0, 0]), vida: Uint32Array.from([1]) }

function armar({ reducido = false, conCasas = true, dist = 300, x = 5, z = 20, casas = datos, hitos = () => [], epoca = () => 1 } = {}) {
  const oyentes = {}
  const de = () => ({ addEventListener: (t, f) => { oyentes[t] = f }, setPointerCapture() {}, getBoundingClientRect: () => ({ width: 800, height: 600 }) })
  const ventana = de()
  const lienzo = { ...de(), addEventListener: (t, f) => { oyentes[`lienzo:${t}`] = f } }
  const pausas = []
  const cambios = []
  const camera = new PerspectiveCamera(35, 1, 5, 60000)
  const modo = crearModoAPie({
    camera, lienzo, ventana, movimientoReducido: () => reducido,
    cam: { now: { x, z, dist, yaw: 0 }, pausar: (v) => pausas.push(v) },
    coords: { aMundo: (px, py) => ({ x: px, z: py }) },
    suelo: () => 100, casas: () => (conCasas ? casas : null), hitos, epoca, pedirCuadro: () => {},
    alCambiar: (v) => cambios.push(v),
  })
  const tecla = (tipo, code, target = null) => {
    const e = { code, target, prevenido: false, cortado: false, preventDefault() { this.prevenido = true }, stopImmediatePropagation() { this.cortado = true } }
    oyentes[tipo](e)
    return e
  }
  return { modo, camera, pausas, cambios, tecla, oyentes }
}

describe('crearModoAPie', () => {
  test('al entrar baja a la calle a la altura de los ojos, pausa el mapa y acerca el plano cercano de la cámara', () => {
    // Arrange
    const { modo, camera, pausas, cambios } = armar()

    // Act
    expect(modo.entrar()).toBe(true)

    // Assert
    expect(modo.activo).toBe(true)
    expect(modo.estado).toMatchObject({ x: 5, z: 20 })
    expect(camera.position.y).toBeCloseTo(101.6)
    expect(camera.near).toBe(0.1)
    expect(pausas).toEqual([true])
    expect(cambios).toEqual([true])
  })

  test('sin las casas todavía, no entra', () => {
    const { modo } = armar({ conCasas: false })
    expect(modo.entrar()).toBe(false)
    expect(modo.activo).toBe(false)
  })

  test('W corre hacia adelante y la casa lo detiene; las teclas no llegan a los atajos del mapa', () => {
    // Arrange: a 10 m al sur de la casa (que ocupa z de 0 a 10), mirando al norte
    const { modo, tecla } = armar()
    modo.entrar()

    // Act
    const e = tecla('keydown', 'KeyW')
    for (let i = 0; i < 400; i++) modo.update(0.02)

    // Assert
    expect(e).toMatchObject({ prevenido: true, cortado: true })
    expect(modo.estado.z).toBeGreaterThan(10)
    expect(modo.estado.z).toBeLessThan(11)
    tecla('keyup', 'KeyW')
    const quieto = modo.estado.z
    modo.update(1)
    expect(modo.estado.z).toBe(quieto)
  })

  test('Esc vuelve al mapa: la cámara recupera su plano cercano y el mapa su entrada', () => {
    const { modo, camera, pausas, cambios, tecla } = armar()
    modo.entrar()
    tecla('keydown', 'Escape')
    expect(modo.activo).toBe(false)
    expect(camera.near).toBe(5)
    expect(pausas).toEqual([true, false])
    expect(cambios).toEqual([true, false])
  })

  test('fuera del modo las teclas pasan de largo', () => {
    const { tecla } = armar()
    expect(tecla('keydown', 'KeyW')).toMatchObject({ prevenido: false, cortado: false })
  })

  test('arrastrar con el ratón mira alrededor', () => {
    const { modo, oyentes } = armar()
    modo.entrar()
    oyentes['lienzo:pointerdown']({ pointerId: 1, pointerType: 'mouse', clientX: 600, clientY: 300 })
    oyentes['lienzo:pointermove']({ pointerId: 1, clientX: 700, clientY: 250 })
    expect(modo.estado.rumbo).toBeGreaterThan(0)
    expect(modo.estado.mirada).toBeGreaterThan(0)
  })

  test('al mantener Mayús camina y al soltarla vuelve a correr sin soltar W', () => {
    const { modo, tecla } = armar({ x: 30 })
    modo.entrar()
    tecla('keydown', 'KeyW')
    modo.update(0.1)
    modo.update(0.1)

    const inicio = modo.estado.z
    tecla('keydown', 'ShiftLeft')
    modo.update(0.1)
    expect(inicio - modo.estado.z).toBeCloseTo(0.145, 3)

    const aPaso = modo.estado.z
    tecla('keyup', 'ShiftLeft')
    modo.update(0.1)
    expect(aPaso - modo.estado.z).toBeCloseTo(0.7, 3)
  })

  test('el joystick permite caminar despacio cerca del centro y correr al llegar al borde', () => {
    const { modo, oyentes } = armar()
    modo.entrar()
    const dedo = { pointerId: 7, pointerType: 'touch', clientX: 100, clientY: 400 }
    oyentes['lienzo:pointerdown'](dedo)
    const avance = (distancia) => {
      oyentes['lienzo:pointermove']({ ...dedo, clientY: dedo.clientY - distancia })
      const z = modo.estado.z
      modo.update(0.1)
      return z - modo.estado.z
    }
    expect(avance(3)).toBe(0)
    avance(10)
    avance(10)
    const despacio = avance(10)
    expect(despacio).toBeGreaterThan(0)
    expect(despacio).toBeLessThan(0.145)
    expect(avance(60)).toBeCloseTo(0.7, 3)
  })

  test('Espacio sobre un botón con foco es del botón (lo activa); fuera de un control, el paseo lo calla', () => {
    // Arrange
    const { modo, tecla } = armar()
    modo.entrar()
    const enBoton = { closest: (sel) => (sel.split(',').map((s) => s.trim()).includes('button') ? {} : null) }
    const enLienzo = { closest: () => null }

    // Act
    const sobreBoton = tecla('keydown', 'Space', enBoton)
    const sobreLienzo = tecla('keydown', 'Space', enLienzo)

    // Assert
    expect(sobreBoton).toMatchObject({ prevenido: false, cortado: false })
    expect(sobreLienzo).toMatchObject({ prevenido: true, cortado: true })
  })

  test('dentro de un diálogo modal (el visor del plano) las teclas y Esc son del diálogo, no del paseo', () => {
    // Arrange
    const { modo, tecla } = armar()
    modo.entrar()
    const enDialogo = { closest: (sel) => (sel.includes('dialog') ? {} : null) }

    // Act
    const flecha = tecla('keydown', 'ArrowUp', enDialogo)
    const esc = tecla('keydown', 'Escape', enDialogo)
    modo.update(1)

    // Assert
    expect(flecha).toMatchObject({ prevenido: false, cortado: false })
    expect(esc).toMatchObject({ prevenido: false, cortado: false })
    expect(modo.activo).toBe(true)
    expect(modo.estado).toMatchObject({ x: 5, z: 20 })
  })

  test('si al cambiar de época aparece una casa donde estaba, sale a la calle más cercana', () => {
    // Arrange: una segunda casa (z de 15 a 25) que nace en la época 3, justo donde se entra (5, 20)
    const dosCasas = {
      vertices: Float32Array.from([...cuadrado(0, 0, 10), ...cuadrado(0, 15, 10)]),
      techos: Uint32Array.from([0, 4, 0, 0, 4, 4, 0, 0]),
      vida: Uint32Array.from([1, 3]),
    }
    let epoca = 1
    const { modo } = armar({ casas: dosCasas, epoca: () => epoca })
    modo.entrar()
    expect(modo.estado).toMatchObject({ x: 5, z: 20 })

    // Act
    epoca = 3
    modo.update(0.02)

    // Assert: ya no está dentro de la casa nueva
    const { x, z } = modo.estado
    expect(x > 0 && x < 10 && z > 15 && z < 25).toBe(false)
  })

  test('si las plantas de los hitos llegan después de entrar, rearma la rejilla y sale de adentro del hito', () => {
    let plantas = []
    const { modo } = armar({ hitos: () => plantas })
    modo.entrar()
    expect(modo.estado).toMatchObject({ x: 5, z: 20 })

    plantas = [{ nace: 1, muere: 0, planta: [[[0, 15], [10, 15], [10, 25], [0, 25]]] }]
    modo.update(0.02)

    const { x, z } = modo.estado
    expect(x > 0 && x < 10 && z > 15 && z < 25).toBe(false)
  })
})

// #600: a pie se cruza el Puente de Hierro por su tablero, a la altura que se dibuja, y no por el cauce de al lado.
// El puente es el de los datos (src/hitos/datos/puentes-guaire.js), en metros del mundo a 0,5 m por píxel.
describe('crearModoAPie sobre el Puente de Hierro (#600)', () => {
  const aMundo = (px, py) => ({ x: px * 0.5, z: py * 0.5 })
  const [A, B] = CALCE_HIERRO.cabezas.map(([px, py]) => aMundo(px, py))
  const LARGO = Math.hypot(B.x - A.x, B.z - A.z)
  const EJE = { x: (B.x - A.x) / LARGO, z: (B.z - A.z) / LARGO }
  const LADO = { x: -EJE.z, z: EJE.x }
  const CENTRO = { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2 }
  // el terreno baja 3 m bajo el medio del puente: el tablero no lo sigue, va recto de una cabeza a la otra
  const suelo = (x, z) => 900 + 0.01 * z - 3 * Math.exp(-((x - CENTRO.x) ** 2 + (z - CENTRO.z) ** 2) / 900)
  const punto = (u, v = 0) => ({ x: CENTRO.x + EJE.x * u + LADO.x * v, z: CENTRO.z + EJE.z * u + LADO.z * v })
  const avance = ({ x, z }) => (x - CENTRO.x) * EJE.x + (z - CENTRO.z) * EJE.z
  const lado = ({ x, z }) => (x - CENTRO.x) * LADO.x + (z - CENTRO.z) * LADO.z
  const rasante = (p) => {
    const t = Math.min(1, Math.max(0, (avance(p) + LARGO / 2) / LARGO))
    return suelo(A.x, A.z) + (suelo(B.x, B.z) - suelo(A.x, A.z)) * t
  }
  const OJOS = 1.6
  const SOBRE_TABLERO = 0.12 // lo que el material levanta los hitos (LEVANTE_M)

  function enElPuente({ desde, sentido = 1, epoca = () => 4 }) {
    const oyentes = {}
    const de = () => ({ addEventListener: (t, f) => { oyentes[t] = f }, setPointerCapture() {}, getBoundingClientRect: () => ({ width: 800, height: 600 }) })
    const camera = new PerspectiveCamera(35, 1, 5, 60000)
    const rumbo = Math.atan2(EJE.x * sentido, -EJE.z * sentido)
    const modo = crearModoAPie({
      camera, lienzo: { ...de(), addEventListener: (t, f) => { oyentes[`lienzo:${t}`] = f } }, ventana: de(),
      cam: { now: { ...desde, dist: 10, yaw: -rumbo }, pausar: () => {} },
      coords: { aMundo }, suelo, casas: () => datos, epoca, pedirCuadro: () => {},
    })
    const caminar = (pasos) => {
      oyentes.keydown({ code: 'KeyW', target: null, preventDefault() {}, stopImmediatePropagation() {} })
      const muestras = []
      for (let i = 0; i < pasos; i++) {
        modo.update(0.05)
        muestras.push({ ...modo.estado, y: camera.position.y })
      }
      return muestras
    }
    return { modo, camera, caminar }
  }
  const masCerca = (muestras, u) => muestras.reduce((m, s) => (Math.abs(avance(s) - u) < Math.abs(avance(m) - u) ? s : m))

  test.each([
    ['de norte a sur, en 1911', 1, 4],
    ['de sur a norte, en 1911', -1, 4],
    ['de norte a sur, en 1889', 1, 3],
    ['de norte a sur, en 1936', 1, 5],
  ])('cruza por el tablero %s, a la altura de la rasante y no a la del terreno', (_, sentido, epoca) => {
    // Arrange: en el acceso, 15 m antes de la cabeza, mirando a lo largo del eje
    const { modo, caminar } = enElPuente({ desde: punto(-sentido * (LARGO / 2 + 15)), sentido, epoca: () => epoca })
    modo.entrar()

    // Act
    const muestras = caminar(2200)

    // Assert: llegó al otro lado, y en el medio y a un cuarto los ojos van sobre el tablero
    expect(avance(muestras.at(-1)) * sentido).toBeGreaterThan(LARGO / 2 + 10)
    for (const u of [0, LARGO / 4, -LARGO / 4]) {
      const s = masCerca(muestras, u)
      expect(Math.abs(lado(s))).toBeLessThan(1)
      expect(s.y).toBeCloseTo(rasante(s) + SOBRE_TABLERO + OJOS, 1)
    }
  })

  test.each([
    ['al oeste', -10],
    ['al este', 10],
  ])('en 1911 no cruza el cauce por fuera del tablero, 10 m %s del eje', (_, v) => {
    // Arrange: paralelo al puente, fuera de su ancho (7 m)
    const { modo, caminar } = enElPuente({ desde: punto(-(LARGO / 2 + 15), v) })
    modo.entrar()

    // Act
    const muestras = caminar(2200)

    // Assert: no llega al agua, que cruza el lecho de 2,6 a 8,1 m al sur del centro (AGUA de puentes-guaire.js): por
    // el lado hondo lo frena el talud; por la orilla baja, la franja del río
    expect(Math.max(...muestras.map(avance))).toBeLessThan(2.7)
    expect(muestras.every((s) => avance(s) < 0 || Math.abs(lado(s)) > 13)).toBe(true)
  })

  test('en 1946 no hay tablero invisible: el Puente de Hierro de 1875 ya no está y se anda sobre el terreno', () => {
    const { modo, caminar } = enElPuente({ desde: punto(-(LARGO / 2 + 15)), epoca: () => 6 })
    modo.entrar()

    const s = masCerca(caminar(2200), 0)

    expect(s.y).toBeCloseTo(suelo(s.x, s.z) + OJOS, 1)
  })

  test('si al cambiar de época queda en medio del cauce que se abre, sale a donde se puede pisar', () => {
    // Arrange: en 1946, 10 m al oeste del medio del puente (ahí, en 1911, está el lecho hondo)
    let epoca = 6
    const { modo, camera } = enElPuente({ desde: punto(0, -10), epoca: () => epoca })
    modo.entrar()
    expect(lado(modo.estado)).toBeCloseTo(-10, 5)

    // Act
    epoca = 4
    modo.update(0.02)

    // Assert: o sobre el tablero, o en la orilla alta del cauce; nunca flotando sobre el lecho
    const v = Math.abs(lado(modo.estado))
    expect(v < 2.8 || v > 13).toBe(true)
    if (v < 2.8) expect(camera.position.y).toBeCloseTo(rasante(modo.estado) + SOBRE_TABLERO + OJOS, 1)
  })

  test('si al cambiar de época desaparece el tablero, baja al terreno', () => {
    let epoca = 4
    const { modo, camera } = enElPuente({ desde: punto(0), epoca: () => epoca })
    modo.entrar()
    expect(camera.position.y).toBeCloseTo(rasante(modo.estado) + SOBRE_TABLERO + OJOS, 1)

    epoca = 6
    modo.update(0.02)

    expect(camera.position.y).toBeCloseTo(suelo(modo.estado.x, modo.estado.z) + OJOS, 1)
  })
})

test.each([20, 60, 120])('la carrera arranca gradualmente y a los 10 s coincide a %i Hz', hz => {
  const { modo, tecla, camera } = armar({ x: 30 })
  modo.entrar()
  tecla('keydown', 'KeyW')
  modo.update(1 / hz)
  expect(20 - modo.estado.z).toBeLessThan(1 / hz)
  for (let i = 1; i < 10 * hz; i++) modo.update(1 / hz)
  expect(20 - modo.estado.z).toBeCloseTo(69.3, 3) // 7 m/s con una rampa de 200 ms
  const z = modo.estado.z
  tecla('keyup', 'KeyW')
  for (let i = 0; i < hz; i++) modo.update(1 / hz)
  expect(modo.estado.z).toBe(z)
  expect(camera.position.toArray()).toEqual([30, 101.6, z])
  expect(modo.update(0.05)).toBe(false)
})

test.each([true, false])('la oscilación sigue los pasos, queda en reposo al chocar y respeta movimiento reducido (%s)', reducido => {
  const { modo, tecla, camera } = armar({ reducido })
  modo.entrar()
  tecla('keydown', 'KeyW')
  const alturas = new Set()
  for (let i = 0; i < 30; i++) {
    modo.update(0.05)
    alturas.add(camera.position.y)
    expect(Math.abs(camera.position.y - 101.6)).toBeLessThan(0.021)
    expect(modo.estado.x).toBe(5)
  }
  expect(alturas.size > 1).toBe(!reducido)
  for (let i = 0; i < 190; i++) modo.update(0.05)
  expect(camera.position.toArray()).toEqual([5, 101.6, modo.estado.z])
})

test.each(['blur', 'lostpointercapture', 'pointercancel'])('al recibir %s se detiene aunque no llegue pointerup', evento => {
  const { modo, oyentes } = armar()
  modo.entrar()
  const dedo = { pointerId: 3, pointerType: 'touch', clientX: 130, clientY: 360 }
  oyentes['lienzo:pointerdown'](dedo)
  oyentes['lienzo:pointermove']({ ...dedo, clientY: 300 })
  modo.update(0.05)
  const z = modo.estado.z
  oyentes[evento === 'blur' ? evento : 'lienzo:' + evento](dedo)
  modo.update(0.05)
  expect(modo.estado.z).toBe(z)
})

describe('a pie y en tranvía', () => {
  const marco = (x = 0, rumbo = 0) => ({ x, y: 100, z: 20, rumbo, f: [Math.cos(rumbo), 0, Math.sin(rumbo)], u: [0, 1, 0], s: [-Math.sin(rumbo), 0, Math.cos(rumbo)] })
  function conTranvia(mas = {}) {
    const coche = { marco: marco() }
    ofrecerTranvias({ coches: () => [{ ruta: 'r', marco: coche.marco }], marcoDe: () => coche.marco, viaCerca: () => null, llamar() {}, llevar() {} })
    return { ...armar({ x: 0, z: 23, ...mas }), coche }
  }
  const seguir = (modo, s) => { for (let k = 0; k < s * 30; k++) modo.update(1 / 30) }

  test('E sube sin salto de la vista, la cámara viaja con el coche y E deja de pie en la calle', () => {
    const { modo, camera, tecla, coche } = conTranvia()
    modo.entrar()
    modo.update(1 / 30)
    const antes = camera.position.clone()
    expect(tecla('keydown', 'KeyE').cortado).toBe(true)
    modo.update(1 / 30)
    expect(modo.enTranvia).toBe(true)
    expect(camera.position.distanceTo(antes)).toBeLessThan(0.15)
    seguir(modo, 1)
    const sentado = camera.position.clone()
    expect(sentado.y).toBeGreaterThan(102)
    coche.marco = marco(30)
    modo.update(1 / 30)
    expect(camera.position.x - sentado.x).toBeCloseTo(30)
    tecla('keydown', 'KeyE')
    seguir(modo, 1)
    expect(modo.enTranvia).toBe(false)
    expect(camera.position.y).toBeCloseTo(101.6)
    expect(modo.estado.x).toBeGreaterThan(20)
    ofrecerTranvias(null)
  })

  test('si al bajar acaba de llegar la planta de un hito justo ahí, no queda adentro', () => {
    let plantas = []
    const { modo, tecla } = conTranvia({ hitos: () => plantas })
    modo.entrar()
    modo.update(1 / 30)
    tecla('keydown', 'KeyE')
    seguir(modo, 1)
    tecla('keydown', 'KeyE')
    plantas = [{ nace: 1, muere: 0, planta: [[[-8, 20.5], [8, 20.5], [8, 26], [-8, 26]]] }]
    modo.update(1 / 30)
    const { x, z } = modo.estado
    expect(modo.enTranvia).toBe(false)
    expect(Math.abs(x) < 8 && z > 20.5 && z < 26).toBe(false)
    ofrecerTranvias(null)
  })

  test('dejar E apretada no sube y baja sin parar, y cambiar de puesto a mitad de un cambio no corta la vista', () => {
    const { modo, camera, tecla, oyentes } = conTranvia()
    modo.entrar()
    modo.update(1 / 30)
    tecla('keydown', 'KeyE')
    oyentes.keydown({ code: 'KeyE', repeat: true, target: null, preventDefault() {}, stopImmediatePropagation() {} })
    expect(modo.enTranvia).toBe(true)
    seguir(modo, 1)
    tecla('keydown', 'KeyD')
    seguir(modo, 0.2)
    const antes = camera.position.clone()
    tecla('keydown', 'KeyD')
    modo.update(1 / 60)
    expect(camera.position.distanceTo(antes)).toBeLessThan(0.25)
    ofrecerTranvias(null)
  })

  test('las teclas de caminar no mueven a quien va sentado, y Esc vuelve al mapa', () => {
    const { modo, tecla } = conTranvia()
    modo.entrar()
    modo.update(1 / 30)
    tecla('keydown', 'KeyE')
    seguir(modo, 1)
    const { x, z } = modo.estado
    tecla('keydown', 'KeyW')
    seguir(modo, 1)
    expect(modo.estado).toMatchObject({ x, z })
    tecla('keydown', 'Escape')
    expect(modo.activo).toBe(false)
    expect(modo.enTranvia).toBe(false)
    ofrecerTranvias(null)
  })
})
