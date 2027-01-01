// A pie, los ojos van a OJOS_M del piso que se ve y no del relieve que hay debajo: las plazas y los suelos de los
// hitos se dibujan entre 0,2 y 1 m por encima, y una terraza en ladera, hasta 4 m.
import { describe, expect, test } from 'vitest'
import { PerspectiveCamera } from 'three'
import { crearModoAPie } from '../../src/a-pie-modo.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { construirHitos } from '../../src/hitos/construir.js'
import { LEVANTE_M } from '../../src/hitos/material.js'
import { pisosParaCaminar } from '../../src/hitos/pisos.js'
import { SOBRE_PISO_M, crearPisos } from '../../src/pisos-andar.js'

const OJOS = 1.6
const coords = { metro: 0.5, aMundo: (px, py) => ({ x: px * 0.5, z: py * 0.5 }) }
const hito = (id) => HITOS.find((h) => h.id === id)
const centro = (id) => coords.aMundo(hito(id).x, hito(id).y)

function aPieEn({ x, z }, { epoca = () => 4, suelo = () => 100, pisos = () => pisosParaCaminar(), ...resto } = {}) {
  const oyentes = {}
  const de = () => ({ addEventListener: (t, f) => { oyentes[t] ??= f }, setPointerCapture() {}, getBoundingClientRect: () => ({ width: 800, height: 600 }) })
  const camera = new PerspectiveCamera(35, 1, 5, 60000)
  const modo = crearModoAPie({
    camera, lienzo: de(), ventana: de(), movimientoReducido: () => true,
    cam: { now: { x, z, dist: 10, yaw: 0 }, pausar() {} }, coords, suelo, epoca, pisos,
    casas: () => ({ vertices: new Float32Array(), techos: new Uint32Array(), vida: new Uint32Array() }),
    pedirCuadro() {}, ...resto,
  })
  const tecla = (tipo, code) => oyentes[tipo]({ code, target: null, preventDefault() {}, stopImmediatePropagation() {} })
  return { modo, camera, tecla }
}

describe('a pie, la vista va a la altura de una persona sobre el piso que se dibuja', () => {
  test.each([1, 2, 3, 4, 5, 6])('en la Plaza Bolívar, época %i: 1,60 m sobre su pavimento, no sobre el terreno', (epoca) => {
    // Arrange: junto al farol del noroeste, en el paseo
    const { x, z } = centro('plaza-bolivar')
    const { modo, camera } = aPieEn({ x: x - 10, z }, { epoca: () => epoca })

    // Act
    modo.entrar()

    // Assert: el pavimento está a 0,25 m del plano de la terraza y el material lo levanta 0,12 m
    expect(camera.position.y).toBeCloseTo(100 + 0.25 + LEVANTE_M + OJOS, 5)
  })

  test('en una plaza en ladera, la losa sigue a la altura de su ancla donde el terreno baja: la cámara no queda enterrada', () => {
    const { x, z } = centro('plaza-panteon')
    const suelo = (_, pz) => 100 - 0.1 * (pz - z)
    const { modo, camera } = aPieEn({ x, z: z + 25 }, { suelo })

    modo.entrar()

    expect(modo.estado.z).toBeGreaterThan(z + 20)
    expect(camera.position.y).toBeCloseTo(100 + 0.25 + LEVANTE_M + OJOS, 5)
  })

  test('en la calle va sobre el suelo tal como se dibuja, con su malla de cuadros, y no sobre el relieve', () => {
    // Arrange: un hoyo de 1 m en el medio de un cuadro de 24 m, que la malla no dibuja
    const suelo = (x, z) => 100 - Math.exp(-((x - 12) ** 2 + (z - 12) ** 2) / 4)
    const { modo, camera } = aPieEn({ x: 12, z: 12 }, {
      suelo, pisos: () => [], hoja: { x0: 0, z0: 0 }, U: { uMallaSuelo: { value: { x: 24, y: 24 } } },
    })

    modo.entrar()

    expect(camera.position.y).toBeCloseTo(100 + OJOS, 3)
  })

  test('al subir a la plaza la vista sube de a poco, sin salto, y llega a su altura', () => {
    // Arrange: a 1 m del borde sur de la plaza, mirando al norte
    const { x, z } = centro('plaza-bolivar')
    const { modo, camera, tecla } = aPieEn({ x, z: z + 43 })
    modo.entrar()
    expect(camera.position.y).toBeCloseTo(100 + OJOS, 5)

    // Act
    tecla('keydown', 'KeyW')
    const alturas = Array.from({ length: 180 }, () => { modo.update(1 / 60); return camera.position.y })

    // Assert
    const saltos = alturas.slice(1).map((y, i) => Math.abs(y - alturas[i]))
    expect(Math.max(...saltos)).toBeLessThan(0.06)
    expect(alturas.at(-1)).toBeCloseTo(100 + 0.25 + LEVANTE_M + OJOS, 2)
  })

  test('si se detiene en el bordillo, sigue pidiendo cuadros hasta terminar de subir', () => {
    const { x, z } = centro('plaza-bolivar')
    const { modo, camera, tecla } = aPieEn({ x, z: z + 43 })
    modo.entrar()
    tecla('keydown', 'KeyW')
    for (let i = 0; i < 120 && camera.position.y < 100 + OJOS + 0.02; i++) modo.update(1 / 60)
    tecla('keyup', 'KeyW')

    expect(modo.update(1 / 60)).toBe(true)
    let cuadros = 0
    while (modo.update(1 / 60) && cuadros < 200) cuadros++

    expect(cuadros).toBeLessThan(200)
    expect(camera.position.y).toBeCloseTo(100 + 0.25 + LEVANTE_M + OJOS, 2)
  })

  test('los pisos que llegan con el paseo empezado se pisan sin volver a entrar', () => {
    let pisos = []
    const { modo, camera } = aPieEn(centro('plaza-la-pastora'), { pisos: () => pisos })
    modo.entrar()
    expect(camera.position.y).toBeCloseTo(100 + OJOS, 5)

    pisos = pisosParaCaminar()
    for (let i = 0; i < 120; i++) modo.update(1 / 60)

    expect(camera.position.y).toBeCloseTo(100 + 0.25 + LEVANTE_M + OJOS, 2)
  })
})

// Lo que se pisa sale de las definiciones; lo que se ve, de la geometría. Que un piso nuevo no se quede fuera.
describe('los pisos que se pisan son los que se dibujan', () => {
  const ALTO_PISO_MAX_M = 1
  const TOLERANCIA_M = 0.08
  const conPiso = HITOS.filter((h) => h.transitable || h.partes.some((p) => p.tipo === 'terraza'))
  const esRiel = (h) => h.partes.every((p) => p.soloCaraSuperior || p.tipo === 'hiloTranvia' || p.tipo === 'tendidoTranvia')

  /** Las caras horizontales bajas de un hito en una época: [centro del triángulo, altura, área]. */
  function carasBajas({ posiciones, normales, vidas, indices }, epoca) {
    const caras = []
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = [indices[i], indices[i + 1], indices[i + 2]]
      const [nace, muere] = [vidas[a * 2], vidas[a * 2 + 1]]
      if (normales[a * 3 + 1] < 0.99 || nace > epoca || (muere && muere <= epoca)) continue
      const [p, q, r] = [a, b, c].map((k) => [posiciones[k * 3], posiciones[k * 3 + 1], posiciones[k * 3 + 2]])
      if (Math.max(p[1], q[1], r[1]) > ALTO_PISO_MAX_M) continue
      const area = Math.abs((q[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (q[2] - p[2])) / 2
      caras.push({ x: (p[0] + q[0] + r[0]) / 3, z: (p[2] + q[2] + r[2]) / 3, y: p[1], area })
    }
    return caras
  }

  test('el levante es el del material de los hitos', () => {
    expect(SOBRE_PISO_M).toBe(LEVANTE_M)
  })

  test.each(conPiso.filter((h) => !esRiel(h)).map((h) => [h.id, h]))('%s: su piso, en cada época', (_, h) => {
    const datos = construirHitos([h], coords)
    const pisos = pisosParaCaminar()
    for (let epoca = Math.max(1, h.nace); epoca <= 6 && !(h.muere && epoca >= h.muere); epoca++) {
      const caras = carasBajas(datos, epoca)
      const total = caras.reduce((s, c) => s + c.area, 0)
      if (total < 1) continue
      const { alturaEn } = crearPisos(pisos, { epoca, aMundo: coords.aMundo, suelo: () => 0 })
      // un escalón, un mesón o la tapa de un pedestal no son el piso: se tolera un 6 % de la superficie
      // (lo que más ocupan: las gradas de los pedestales de El Venezolano, 57 de 1300 m²)
      const hundida = caras.filter(({ x, z, y }) => (alturaEn(x, z) ?? 0) < y + SOBRE_PISO_M - TOLERANCIA_M)
      expect(hundida.reduce((s, c) => s + c.area, 0) / total, `época ${epoca}`).toBeLessThan(0.06)
    }
  })

  test('los rieles empotrados en la calzada no son un piso: no se sube a cada uno', () => {
    const rieles = HITOS.filter((h) => h.transitable && esRiel(h))
    expect(rieles.length).toBeGreaterThan(0)
    expect(pisosParaCaminar(rieles)).toEqual([])
  })
})
