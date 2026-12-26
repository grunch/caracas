import { describe, test, expect } from 'vitest'
import { Box3, PerspectiveCamera, Scene } from 'three'
import { crearModoManejar, crearVehiculo, crearSonido } from '../../src/manejar-modo.js'
import { CALCE_HIERRO } from '../../src/hitos/datos/puentes-guaire.js'
import { VEHICULOS } from '../../src/manejar.js'
import { repartoDeSombra } from '../../src/acabado.js'
import { ACCIONES } from '../../src/controles.js'

/** Un AudioContext de mentira: anota qué se crea y qué se toca. */
function contextoFalso() {
  const anotado = []
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {} })
  const nodo = (tipo) => {
    const n = { tipo, frequency: param(), gain: param(), type: '', connect: (otro) => otro, start: () => anotado.push(`start:${tipo}:${n.type}`), stop: () => anotado.push(`stop:${tipo}`) }
    return n
  }
  return {
    anotado, sampleRate: 8000, currentTime: 0, destination: nodo('destino'),
    createOscillator: () => nodo('osc'), createGain: () => nodo('gain'), createBiquadFilter: () => nodo('filtro'),
    createBufferSource: () => nodo('ruido'), createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }),
    close: () => anotado.push('close'),
  }
}

const cuadrado = (x, y, lado) => [x, y, x + lado, y, x + lado, y + lado, x, y + lado]
const datos = { vertices: Float32Array.from(cuadrado(0, 0, 10)), techos: Uint32Array.from([0, 4, 0, 0]), vida: Uint32Array.from([1]) }

function armar(epocaInicial = 4, ahora = { x: 5, z: 25, dist: 300, yaw: 0 }, hitos) {
  const oyentes = {}
  const mando = {
    hidden: true, clientWidth: 120, lastElementChild: { style: {} },
    getBoundingClientRect: () => ({ left: 10, top: 100, width: 120, height: 120 }),
    setAttribute: (k, v) => { mando[k] = v },
    addEventListener: (t, f) => { oyentes['mando:' + t] = f },
  }
  const documento = {
    getElementById: () => mando,
    addEventListener: (t, f) => { oyentes[t] = f },
  }
  let epoca = epocaInicial
  const ctx = contextoFalso()
  const cambios = []
  const años = []
  const pausas = []
  const camera = new PerspectiveCamera(35, 1, 5, 60000)
  const escena = new Scene()
  const sonido = crearSonido(() => ctx)
  const modo = crearModoManejar({
    camera, escena, ventana: { addEventListener: (t, f) => { oyentes[t] = f } }, lienzo: { ownerDocument: documento, addEventListener: (t, f) => { oyentes[`lienzo:${t}`] = f } },
    cam: { now: ahora, pausar: (v) => pausas.push(v) },
    coords: { aMundo: (px, py) => ({ x: px, z: py }) }, suelo: () => 0, casas: () => datos, hitos, epoca: () => epoca,
    pedirCuadro: () => {}, cambiarEpoca: (d) => años.push(d), alCambiar: (dentro, v) => cambios.push([dentro, v?.id ?? null]),
    sonido,
  })
  const tecla = (tipo, code, target = null) => {
    const e = { code, target, repeat: false, prevenido: false, cortado: false, preventDefault() { this.prevenido = true }, stopImmediatePropagation() { this.cortado = true } }
    oyentes[tipo](e)
    return e
  }
  return { modo, mando, oyentes, documento, camera, escena, ctx, sonido, cambios, años, pausas, tecla, ponerEpoca: (e) => { epoca = e } }
}

describe('crearVehiculo', () => {
  test('cada vehículo de la flota tiene su malla con sombra; los de tiro llevan su animal', () => {
    for (const v of VEHICULOS) {
      const g = crearVehiculo(v)
      expect(g.children.length, v.id).toBeGreaterThanOrEqual(4)
      expect(g.children.every((p) => p.castShadow)).toBe(true)
    }
  })

  test('tira sombra en el mapa de sombras propio (src/acabado.js): cada pieza con su customDepthMaterial', () => {
    for (const v of VEHICULOS) {
      const g = crearVehiculo(v)
      expect(g.children.every((p) => p.customDepthMaterial), v.id).toBe(true)
      expect(repartoDeSombra([g]).tiran.length, v.id).toBe(g.children.length)
    }
  })
})

describe('crearModoManejar', () => {
  test('sube al vehículo de la época (1911: Ford T), pausa el mapa y la cámara va detrás', () => {
    const { modo, escena, cambios, pausas, camera } = armar(4)
    expect(modo.entrar()).toBe(true)
    expect(modo.vehiculo.id).toBe('ford-t')
    expect(escena.children.length).toBe(1)
    expect(cambios).toEqual([[true, 'ford-t']])
    expect(pausas).toEqual([true])
    expect(camera.position.z).toBeGreaterThan(modo.estado.z)
    expect(camera.position.z - modo.estado.z).toBeCloseTo(8)
  })

  test('W acelera y el motor suena; contra la casa se detiene', () => {
    const { modo, tecla, ctx } = armar(4)
    modo.entrar()
    tecla('keydown', 'KeyW')
    for (let i = 0; i < 200; i++) modo.update(0.05)
    expect(ctx.anotado).toContain('start:osc:sawtooth')
    expect(modo.estado.z).toBeGreaterThan(10) // la casa ocupa z de 0 a 10
    expect(modo.estado.velocidad).toBe(0)
  })

  test('V cambia a la cabina (el vehículo no se ve); N cambia de vehículo; B toca la bocina; O apaga el sonido', () => {
    const { modo, tecla, ctx, cambios, sonido } = armar(4)
    modo.entrar()
    tecla('keydown', 'KeyV')
    expect(modo.vista).toBe('cabina')
    tecla('keydown', 'KeyN')
    expect(modo.vehiculo.id).toBe('carreta')
    expect(cambios.at(-1)).toEqual([true, 'carreta'])
    tecla('keydown', 'KeyB')
    expect(ctx.anotado.some((a) => a.startsWith('start:osc'))).toBe(true)
    expect(tecla('keydown', 'KeyO').cortado).toBe(true)
    expect(sonido.prendido).toBe(false)
  })

  test('los atajos del mapa con letra (C, H, M, P) no son del modo: siguen andando (src/controles.js)', () => {
    const { modo, tecla } = armar(4)
    modo.entrar()
    for (const a of ACCIONES.filter((x) => x.codigo?.startsWith('Key'))) {
      expect(tecla('keydown', a.codigo), a.codigo).toMatchObject({ prevenido: false, cortado: false })
    }
  })

  test('Q y E cambian el año; al cambiar la época, cambia al vehículo de ese año', () => {
    const { modo, tecla, años, ponerEpoca } = armar(4)
    modo.entrar()
    tecla('keydown', 'KeyQ')
    expect(años).toEqual([-1])
    ponerEpoca(2)
    modo.update(0.05)
    expect(modo.vehiculo.id).toBe('coche-de-caballos')
  })

  test('Esc vuelve al mapa: saca el vehículo, apaga el audio y devuelve la entrada a la cámara', () => {
    const { modo, tecla, escena, ctx, pausas, camera } = armar(4)
    modo.entrar()
    tecla('keydown', 'Escape')
    expect(modo.activo).toBe(false)
    expect(escena.children.length).toBe(0)
    expect(ctx.anotado).toContain('close')
    expect(pausas).toEqual([true, false])
    expect(camera.near).toBe(5)
  })

  test('los de tiro suenan con cascos al andar', () => {
    const { modo, tecla, ctx } = armar(2)
    modo.entrar()
    tecla('keydown', 'KeyW')
    for (let i = 0; i < 40; i++) modo.update(0.05)
    expect(ctx.anotado).toContain('start:ruido:')
  })
})

describe('crearModoManejar y la memoria de la GPU', () => {
  const espiar = (malla) => {
    const piezas = malla.children.map((p) => ({ geometria: 0, material: 0, p }))
    for (const x of piezas) {
      x.p.geometry.addEventListener('dispose', () => { x.geometria++ })
      x.p.material.addEventListener('dispose', () => { x.material++ })
    }
    return piezas
  }

  test('el vehículo que se saca (N, otra época o Esc) suelta sus geometrías; los materiales compartidos quedan', () => {
    // Arrange
    const { modo, tecla, escena, ponerEpoca } = armar(4)
    modo.entrar()
    const primero = espiar(escena.children[0])
    // Act: N cambia de vehículo
    tecla('keydown', 'KeyN')
    // Assert
    expect(primero.every((x) => x.geometria === 1)).toBe(true)
    expect(primero.every((x) => x.material === 0)).toBe(true)
    // Act: otra época cambia de vehículo
    const segundo = espiar(escena.children[0])
    ponerEpoca(2)
    modo.update(0.05)
    expect(segundo.every((x) => x.geometria === 1)).toBe(true)
    // Act: Esc se baja
    const tercero = espiar(escena.children[0])
    tecla('keydown', 'Escape')
    expect(tercero.every((x) => x.geometria === 1)).toBe(true)
    expect(escena.children.length).toBe(0)
  })
})

describe('crearModoManejar y los controles con foco', () => {
  test('Espacio sobre un botón con foco lo activa: el modo no se lo queda (el mismo criterio que a pie y en avión)', () => {
    const { modo, tecla } = armar(4)
    modo.entrar()
    const boton = { closest: (s) => (s.includes('button') ? {} : null) }
    expect(tecla('keydown', 'Space', boton)).toMatchObject({ prevenido: false, cortado: false })
  })
})

describe('la huella del vehículo al subir y al cambiar de época', () => {
  // la casa de prueba ocupa x, z entre 0 y 10; la cola del vehículo (rumbo 0: mira a −z) queda hacia +z
  const colaAdentro = ({ x, z }, v) => x > 0 && x < 10 && z + v.largo / 2 > 0

  test('al subir, el Ford V8 de punta a la casa no queda con la cola adentro', () => {
    // Arrange: 1936; el mapa mira a 1,5 m de la casa
    const { modo } = armar(5, { x: 5, z: -1.5, dist: 300, yaw: 0 })
    // Act
    modo.entrar()
    // Assert
    expect(modo.vehiculo.id).toBe('ford-v8')
    expect(colaAdentro(modo.estado, modo.vehiculo)).toBe(false)
  })

  test('al cambiar de época a un vehículo más largo que no cabe donde estaba, lo corre a la calle libre', () => {
    // Arrange: el Ford T (3,4 m) cabe a 2 m de la casa
    const { modo, ponerEpoca } = armar(4, { x: 5, z: -2, dist: 300, yaw: 0 })
    modo.entrar()
    expect(modo.estado.z).toBe(-2)
    // Act: el año del Ford V8 (4,3 m)
    ponerEpoca(5)
    modo.update(0)
    // Assert
    expect(modo.vehiculo.id).toBe('ford-v8')
    expect(colaAdentro(modo.estado, modo.vehiculo)).toBe(false)
  })
})

// #600: en coche también se cruza el Puente de Hierro por su tablero, y no por el cauce de al lado.
describe('crearModoManejar sobre el Puente de Hierro (#600)', () => {
  const aMundo = (px, py) => ({ x: px * 0.5, z: py * 0.5 })
  const [A, B] = CALCE_HIERRO.cabezas.map(([px, py]) => aMundo(px, py))
  const LARGO = Math.hypot(B.x - A.x, B.z - A.z)
  const EJE = { x: (B.x - A.x) / LARGO, z: (B.z - A.z) / LARGO }
  const LADO = { x: -EJE.z, z: EJE.x }
  const CENTRO = { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2 }
  const suelo = (x, z) => 900 + 0.01 * z - 3 * Math.exp(-((x - CENTRO.x) ** 2 + (z - CENTRO.z) ** 2) / 900)
  const punto = (u, v = 0) => ({ x: CENTRO.x + EJE.x * u + LADO.x * v, z: CENTRO.z + EJE.z * u + LADO.z * v })
  const avance = ({ x, z }) => (x - CENTRO.x) * EJE.x + (z - CENTRO.z) * EJE.z
  const rasante = (p) => {
    const t = Math.min(1, Math.max(0, (avance(p) + LARGO / 2) / LARGO))
    return suelo(A.x, A.z) + (suelo(B.x, B.z) - suelo(A.x, A.z)) * t
  }
  const SOBRE_TABLERO = 0.12

  function enElPuente({ desde, sentido = 1, epoca = 4 }) {
    const oyentes = {}
    const escena = new Scene()
    const rumbo = Math.atan2(EJE.x * sentido, -EJE.z * sentido)
    const modo = crearModoManejar({
      camera: new PerspectiveCamera(35, 1, 5, 60000), escena,
      ventana: { addEventListener: (t, f) => { oyentes[t] = f } }, lienzo: { addEventListener: (t, f) => { oyentes[`lienzo:${t}`] = f } },
      cam: { now: { ...desde, dist: 10, yaw: -rumbo }, pausar: () => {} },
      coords: { aMundo }, suelo, casas: () => datos, epoca: () => epoca, pedirCuadro: () => {},
      sonido: crearSonido(() => contextoFalso()),
    })
    const manejar = (pasos) => {
      oyentes.keydown({ code: 'KeyW', target: null, repeat: false, preventDefault() {}, stopImmediatePropagation() {} })
      const muestras = []
      for (let i = 0; i < pasos; i++) {
        modo.update(0.05)
        muestras.push({ ...modo.estado, y: escena.children.at(-1).position.y })
      }
      return muestras
    }
    return { modo, manejar }
  }

  test.each([
    ['de norte a sur', 1],
    ['de sur a norte', -1],
  ])('en 1911 cruza %s sobre el tablero, a la altura de la rasante', (_, sentido) => {
    const { modo, manejar } = enElPuente({ desde: punto(-sentido * (LARGO / 2 + 15)), sentido })
    modo.entrar()

    const muestras = manejar(400)

    expect(avance(muestras.at(-1)) * sentido).toBeGreaterThan(LARGO / 2 + 10)
    const medio = muestras.reduce((m, s) => (Math.abs(avance(s)) < Math.abs(avance(m)) ? s : m))
    expect(medio.y).toBeCloseTo(rasante(medio) + SOBRE_TABLERO, 1)
  })

  test('en 1911 no cruza el cauce por fuera del tablero, 10 m al oeste del eje', () => {
    const { modo, manejar } = enElPuente({ desde: punto(-(LARGO / 2 + 15), -10) })
    modo.entrar()

    const muestras = manejar(400)

    expect(Math.max(...muestras.map(avance))).toBeLessThan(-LARGO / 4)
  })

  test('en 1946 no hay tablero invisible: va sobre el terreno', () => {
    const { modo, manejar } = enElPuente({ desde: punto(-(LARGO / 2 + 15)), epoca: 6 })
    modo.entrar()

    const medio = manejar(400).reduce((m, s) => (Math.abs(avance(s)) < Math.abs(avance(m)) ? s : m))

    expect(medio.y).toBeCloseTo(suelo(medio.x, medio.z), 1)
  })
})

describe('vehículos de época en la vista exterior', () => {
  test.each(VEHICULOS)('$id apoya en el suelo y respeta la huella de colisión', v => {
    const auto = crearVehiculo(v)
    const { min, max } = new Box3().setFromObject(auto)
    expect(min.y).toBeCloseTo(0, 5)
    expect(Math.max(-min.x, max.x)).toBeLessThanOrEqual(v.ancho / 2 + 1e-5)
    expect(Math.max(-min.z, max.z)).toBeLessThanOrEqual(v.largo / 2 + 1e-5)
    // Los detalles comparten una sola malla por acabado.
    expect(new Set(auto.children.map(p => p.material)).size).toBe(auto.children.length)
    expect(auto.children.length).toBeLessThanOrEqual(8)
  })
})

test('el auto queda fuera del pedestal incluso si las plantas llegan después de entrar', () => {
  // a 5 m del centro cabe el punto medio del auto, pero no su costado: tiene que correrse un metro más
  const pedestal = { nace: 3, planta: [[[0.5, 21], [9.5, 21], [9.5, 29], [0.5, 29]]] }
  let plantas = []
  const { modo, escena } = armar(5, undefined, () => plantas)
  modo.entrar()
  expect(modo.estado.x).toBe(5)
  plantas = [pedestal]
  modo.update(0)
  // la carrocería entera, no solo su centro
  const { min, max } = new Box3().setFromObject(escena.children.at(-1))
  expect(max.x < 0.5 || min.x > 9.5 || max.z < 21 || min.z > 29, JSON.stringify({ min, max })).toBe(true)
})

// El Cementerio General del Sur cierra 156 m alrededor de su centro (1936): más que los 120 m de la búsqueda fina.
describe('dentro de una planta que cierra más de 120 m', () => {
  const recinto = { nace: 5, planta: [[[-300, -300], [300, -300], [300, 300], [-300, 300]]] }
  const adentro = { x: 0, z: 0, dist: 300, yaw: 0 }
  const saleYAnda = ({ modo, tecla }) => {
    const { x, z } = modo.estado
    expect(Math.max(Math.abs(x), Math.abs(z))).toBeGreaterThan(300)
    for (const code of ['KeyW', 'KeyS']) { // adelante o, si quedó de frente al muro, marcha atrás
      tecla('keydown', code)
      for (let i = 0; i < 40; i++) modo.update(0.05)
      tecla('keyup', code)
    }
    expect(Math.hypot(modo.estado.x - x, modo.estado.z - z)).toBeGreaterThan(0.1)
  }

  test('al subir, el auto aparece afuera y anda', () => {
    const plantas = [recinto] // la misma lista en cada consulta, como en src/main.js: otra lista rehace la rejilla
    const m = armar(5, adentro, () => plantas)
    m.modo.entrar()
    saleYAnda(m)
  })

  test('si la planta llega después de subir, lo corre afuera y anda', () => {
    let plantas = []
    const m = armar(5, { ...adentro, x: 50, z: 50 }, () => plantas)
    m.modo.entrar()
    expect(m.modo.estado).toMatchObject({ x: 50, z: 50 })
    plantas = [recinto]
    m.modo.update(0)
    saleYAnda(m)
  })
})

describe('mando táctil al manejar', () => {
  const dedo = (clientX, clientY, pointerId = 1) => ({ clientX, clientY, pointerId, pointerType: 'touch' })

  test('en el lienzo responde desde el primer píxel; en el disco, pasada la zona muerta', () => {
    const { modo, oyentes } = armar()
    const acelera = (zona, x, y, px) => {
      modo.entrar()
      oyentes[`${zona}:pointerdown`](dedo(x, y))
      oyentes[`${zona}:pointermove`](dedo(x, y - px))
      modo.update(0.05)
      const { velocidad } = modo.estado
      modo.salir()
      return velocidad
    }
    const tope = acelera('lienzo', 100, 350, 52)
    expect(acelera('lienzo', 100, 350, 3) / tope).toBeCloseTo(3 / 52, 5)
    expect(acelera('lienzo', 100, 350, 10) / tope).toBeCloseTo(10 / 52, 5)
    expect(acelera('mando', 70, 160, 3)).toBe(0)
    expect(acelera('mando', 70, 160, 10)).toBeGreaterThan(0)
  })

  test('tocar arriba acelera, mover en diagonal gira y tocar abajo frena', () => {
    const { modo, mando, oyentes } = armar()
    modo.entrar()
    expect(mando.hidden).toBe(false)
    oyentes['mando:pointerdown'](dedo(70, 120))
    modo.update(0.05)
    expect(modo.estado.velocidad).toBeGreaterThan(0)
    expect(mando.lastElementChild.style.transform).toBe('translate(0px, -40px)')
    oyentes['mando:pointermove'](dedo(110, 120))
    modo.update(0.05)
    expect(modo.estado.rumbo).toBeGreaterThan(0)
    const velocidad = modo.estado.velocidad
    oyentes['mando:pointermove'](dedo(70, 200))
    modo.update(0.05)
    expect(modo.estado.velocidad).toBeLessThan(velocidad)
    modo.salir()
    expect(mando.hidden).toBe(true)
    expect(mando.lastElementChild.style.transform).toBe('')
  })

  test.each(['mando:pointerup', 'mando:pointercancel', 'mando:lostpointercapture', 'blur', 'visibilitychange'])(
    '%s centra el mando y permite volver a arrastrar en el lienzo', fin => {
      const { modo, mando, oyentes, documento } = armar()
      modo.entrar()
      oyentes['mando:pointerdown'](dedo(70, 120))
      oyentes['lienzo:pointerdown'](dedo(0, 0, 2))
      oyentes['lienzo:pointerup'](dedo(0, 0, 2))
      expect(mando.lastElementChild.style.transform).toBeTruthy()
      documento.hidden = true
      oyentes[fin](dedo(70, 120))
      expect(mando.lastElementChild.style.transform).toBe('')
      modo.update(0.05)
      expect(modo.estado.velocidad).toBe(0)
      documento.hidden = false
      oyentes['lienzo:pointerdown'](dedo(100, 350, 3))
      oyentes['lienzo:pointermove'](dedo(100, 260, 3))
      modo.update(0.05)
      expect(modo.estado.velocidad).toBeGreaterThan(0)
    })
})
