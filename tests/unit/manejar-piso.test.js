// Al manejar, las cuatro ruedas apoyan en el piso que se ve: el pavimento de la plaza o la calle como se dibuja, y no
// el relieve de debajo, donde quedaban hundidas (hermano de tests/unit/pisos-andar.test.js, que mide la vista a pie).
import { describe, expect, test } from 'vitest'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { crearModoManejar } from '../../src/manejar-modo.js'
import { CALCE_HIERRO } from '../../src/hitos/datos/puentes-guaire.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { LEVANTE_M } from '../../src/hitos/material.js'
import { pisosParaCaminar } from '../../src/hitos/pisos.js'

const PISOS = pisosParaCaminar() // la misma lista siempre, como en el sitio: si cambia, el modo rearma todo
const PAVIMENTO = 0.25 + LEVANTE_M
const coords = { metro: 0.5, aMundo: (px, py) => ({ x: px * 0.5, z: py * 0.5 }) }
const centro = (id) => { const h = HITOS.find((o) => o.id === id); return coords.aMundo(h.x, h.y) }

function enCoche({ x, z, yaw = 0 }, { epoca = () => 4, suelo = () => 100, pisos = () => PISOS, ...resto } = {}) {
  const oyentes = {}
  const de = () => ({ addEventListener: (t, f) => { oyentes[t] ??= f } })
  const camera = new PerspectiveCamera(35, 1, 5, 60000)
  const escena = new Scene()
  const modo = crearModoManejar({
    camera, escena, lienzo: de(), ventana: de(), cam: { now: { x, z, dist: 10, yaw }, pausar() {} }, coords, suelo, epoca, pisos,
    casas: () => ({ vertices: new Float32Array(), techos: new Uint32Array(), vida: new Uint32Array() }), pedirCuadro() {},
    sonido: { arrancar() {}, parar() {}, actualizar() {} }, ...resto,
  })
  const tecla = (tipo, code) => oyentes[tipo]({ code, target: null, preventDefault() {}, stopImmediatePropagation() {} })
  const malla = () => escena.children.at(-1)
  /** Dónde toca el suelo cada rueda, en el mundo: adelante y atrás, a cada lado. */
  const ruedas = () => {
    const { largo, ancho } = modo.vehiculo
    malla().updateMatrixWorld(true)
    return [-1, 1].flatMap((l) => [-1, 1].map((e) => new Vector3(l * (ancho / 2 - 0.18), 0, e * largo * 0.32).applyMatrix4(malla().matrixWorld)))
  }
  const andar = (cuadros) => { for (let i = 0; i < cuadros; i++) modo.update(1 / 60) }
  return { modo, camera, tecla, malla, ruedas, andar }
}

describe('al manejar, las ruedas apoyan en el piso que se dibuja', () => {
  test.each([1, 2, 3, 4, 5, 6])('en la Plaza Bolívar, época %i: sobre su pavimento, no hundidas hasta el terreno', (epoca) => {
    const { x, z } = centro('plaza-bolivar')
    const { modo, ruedas } = enCoche({ x: x - 10, z }, { epoca: () => epoca })

    modo.entrar()

    for (const r of ruedas()) expect(r.y).toBeCloseTo(100 + PAVIMENTO, 5)
  })

  test('en una plaza en ladera va sobre la losa, a la altura de su ancla, y no debajo; la cámara también', () => {
    const { x, z } = centro('plaza-panteon')
    const { modo, camera, ruedas, tecla } = enCoche({ x, z: z + 25 }, { suelo: (_, pz) => 100 - 0.1 * (pz - z) })

    modo.entrar()

    expect(modo.estado.z).toBeGreaterThan(z + 20)
    for (const r of ruedas()) expect(r.y).toBeCloseTo(100 + PAVIMENTO, 5)
    tecla('keydown', 'KeyV')
    modo.update(0)
    expect(camera.position.y).toBeCloseTo(100 + PAVIMENTO + 1.7, 5)
  })

  test('en la calle va sobre el suelo tal como se dibuja, con su malla de cuadros, y no sobre el relieve', () => {
    // un hoyo de 1 m en el medio de un cuadro de 24 m, que la malla no dibuja
    const suelo = (x, z) => 100 - Math.exp(-((x - 12) ** 2 + (z - 12) ** 2) / 4)
    const { modo, malla } = enCoche({ x: 12, z: 12 }, {
      suelo, pisos: () => [], hoja: { x0: 0, z0: 0 }, U: { uMallaSuelo: { value: { x: 24, y: 24 } } },
    })

    modo.entrar()

    expect(malla().position.y).toBeCloseTo(100, 3)
  })

  test.each([['cuesta arriba', 0], ['de costado', Math.PI / 2], ['en diagonal', 0.7]])('en una calle en cuesta, %s, se inclina con ella: ninguna rueda se hunde', (_, yaw) => {
    const suelo = (x, z) => 100 - 0.1 * z + 0.03 * x
    const { modo, ruedas } = enCoche({ x: 0, z: 0, yaw }, { suelo, pisos: () => [] })

    modo.entrar()

    for (const r of ruedas()) expect(Math.abs(r.y - suelo(r.x, r.z))).toBeLessThan(0.01)
  })

  test('al subir a la plaza sube de a poco, primero adelante, y termina con las ruedas en el pavimento', () => {
    // a 5 m del borde sur de la plaza, mirando al norte
    const { x, z } = centro('plaza-bolivar')
    const { modo, malla, ruedas, tecla, andar } = enCoche({ x, z: z + 47 })
    modo.entrar()
    expect(malla().position.y).toBeCloseTo(100, 5)

    tecla('keydown', 'KeyW')
    const cuadros = Array.from({ length: 200 }, () => { andar(1); return { y: malla().position.y, cabeceo: malla().rotation.x } })
    tecla('keyup', 'KeyW')
    andar(120)

    expect(Math.max(...cuadros.slice(1).map((c, i) => Math.abs(c.y - cuadros[i].y)))).toBeLessThan(0.06)
    expect(Math.max(...cuadros.map((c) => c.cabeceo))).toBeGreaterThan(0.05)
    for (const r of ruedas()) expect(r.y).toBeCloseTo(100 + PAVIMENTO, 2)
  })

  test('en el borde de una losa muy alta no se para de punta: se inclina hasta un tope', () => {
    // la losa del Panteón, casi 3 m sobre la calle del lado bajo
    const { x, z } = centro('plaza-panteon')
    const { modo, malla, tecla } = enCoche({ x, z: z + 25, yaw: Math.PI }, { suelo: (_, pz) => 100 - 0.1 * (pz - z) })
    modo.entrar()
    tecla('keydown', 'KeyW')

    let mayor = 0
    for (let i = 0; i < 300; i++) { modo.update(1 / 60); mayor = Math.max(mayor, Math.abs(malla().rotation.x)) }

    expect(malla().position.y).toBeLessThan(99) // bajó a la calle
    expect(mayor).toBeLessThanOrEqual(0.35)
  })

  test('a toda velocidad por una losa sobre terreno inclinado, las ruedas no se despegan ni se hunden', () => {
    const { x, z } = centro('plaza-panteon')
    const { modo, ruedas, tecla } = enCoche({ x, z: z + 28 }, { suelo: (_, pz) => 100 - 0.1 * (pz - z), epoca: () => 6 })
    modo.entrar()
    tecla('keydown', 'KeyW')

    // hasta el centro de la plaza la losa es plana, a la cota de su ancla
    let error = 0
    let velocidad = 0
    while (modo.estado.z > z + 3 && velocidad >= 0) {
      const antes = modo.estado.z
      modo.update(1 / 60)
      if (modo.estado.z === antes) break
      velocidad = modo.estado.velocidad
      error = Math.max(error, ...ruedas().map((r) => Math.abs(100 + PAVIMENTO - r.y)))
    }

    expect(velocidad).toBeGreaterThan(8)
    expect(error).toBeLessThan(0.04)
  })

  test('en el Puente de Hierro de 1936, pegado al bordillo: la rueda de afuera va por el tablero y no cae al cauce', () => {
    const [a, b] = CALCE_HIERRO.cabezas.map(([px, py]) => coords.aMundo(px, py))
    const largo = Math.hypot(b.x - a.x, b.z - a.z)
    const eje = { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo }
    let medidas = 0
    for (const lado of [-2.6, 2.6]) {
      for (let u = 3; u < largo - 3; u += 4) {
        const p = { x: a.x + eje.x * u - eje.z * lado, z: a.z + eje.z * u + eje.x * lado }
        const { modo, ruedas } = enCoche({ ...p, yaw: -Math.atan2(eje.x, -eje.z) }, { epoca: () => 5, pisos: () => [] })
        modo.entrar()
        if (Math.hypot(modo.estado.x - p.x, modo.estado.z - p.z) > 0.01) continue // ahí no se puede estar: el cauce lo cierra
        medidas++
        for (const r of ruedas()) expect(r.y, `a ${u} m`).toBeCloseTo(100 + LEVANTE_M, 3)
      }
    }
    expect(medidas).toBeGreaterThan(0)
  })

  test('los pisos que llegan con el paseo empezado se pisan sin volver a subir', () => {
    let pisos = []
    const { modo, malla, andar } = enCoche(centro('plaza-la-pastora'), { pisos: () => pisos })
    modo.entrar()
    expect(malla().position.y).toBeCloseTo(100, 5)

    pisos = PISOS
    andar(120)

    expect(malla().position.y).toBeCloseTo(100 + PAVIMENTO, 2)
  })
})
