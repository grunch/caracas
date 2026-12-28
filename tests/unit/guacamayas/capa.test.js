// La capa de las guacamayas (src/guacamayas/capa.js): qué dibuja, con qué detalle y cuándo pide cuadros.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { InstancedBufferGeometry, InstancedBufferAttribute, PerspectiveCamera, Texture } from 'three'
import { crearCapaGuacamayas, leerDeAPoco } from '../../../src/guacamayas/capa.js'
import { MALLAS } from '../../../src/guacamayas/malla.js'
import { CAMPOS_PERCHA } from '../../../src/guacamayas/perchas.js'
import { empacarHistoria } from '../../../src/historia-casa.js'
import { alcanzables } from '../../../tools/rendimiento/grafo-imports.mjs'

const SRC = fileURLToPath(new URL('../../../src/', import.meta.url))

const recursos = () => ({
  color: new Texture(), detalle: new Texture(),
  geometrias: Object.fromEntries(MALLAS.map((n) => {
    const g = new InstancedBufferGeometry()
    g.setAttribute('aAve', new InstancedBufferAttribute(new Float32Array(80 * 4), 4)); g.instanceCount = 0
    return [n, g]
  })),
})
const uniforms = (extra = {}) => ({ uEpocaDe: { value: 1 }, uEpocaA: { value: 1 }, uOlaEpoca: { value: 9000 }, uAnchoOla: { value: 100 }, uOla: { value: 9000 }, ...extra })

/** Cumbreras de 8 m a 6 m de alto, en una cuadrícula alrededor del origen. */
function cumbreras(n = 60, pisos = Array(6).fill(1)) {
  const [h0, h1] = empacarHistoria(pisos.map((p) => p * 16)), lista = []
  for (let k = 0; k < n; k++) {
    const x = (k % 8) * 9 - 32, z = Math.floor(k / 8) * 9 - 30
    lista.push(x - 4, 6, z, x + 4, 6, z, x, z, 1, 0, 1000 + k * 37, 1, h0, h1, 0, 0, 0, 0, 0)
  }
  expect(lista).toHaveLength(n * CAMPOS_PERCHA)
  return Float64Array.from(lista)
}

/** Una capa con reloj de mentira. */
function capa(opciones = {}, conCumbreras = true) {
  const pedidos = []
  let t = 100
  const c = crearCapaGuacamayas({ recursos: recursos(), U: uniforms(), suelo: () => 0, pedirCuadro: (n) => pedidos.push(n), reloj: () => t, altoPx: () => 900, azar: () => 0.4, ...opciones })
  if (conCumbreras) c.perchas(cumbreras())
  const correr = (s, camara, extra = {}) => { for (let k = 0; k < s * 30; k++) { t += 1 / 30; c.actualizar({ camara, ...extra }) } }
  return { c, pedidos, correr }
}
function camara([x, y, z], hacia = [0, 6, 0]) {
  const cam = new PerspectiveCamera(35, 1.6, 0.1, 60000)
  cam.position.set(x, y, z); cam.lookAt(...hacia); cam.updateMatrixWorld()
  return cam
}
const DE_CERCA = camara([0, 40, 70]), DE_LEJOS = camara([0, 800, 1300])
const dibujadas = (c) => c.grupo.children.reduce((s, m) => s + (m.visible ? m.geometry.instanceCount : 0), 0)

describe('lo que dibuja', () => {
  test('las posadas de los tejados de alrededor; de lejos, ninguna', () => {
    const { c, correr } = capa({ quieto: true })
    correr(0.1, DE_LEJOS)
    expect(dibujadas(c)).toBe(0)
    correr(0.1, DE_CERCA)
    expect(dibujadas(c)).toBeGreaterThan(5)
    expect(c.estado().aves.every((a) => a.malla === 'posada')).toBe(true)
  })

  test('de cerca, la malla con cada pluma; lejos, la simple', () => {
    const { c, correr } = capa({ quieto: true })
    const cuantas = (n) => c.grupo.children.find((m) => m.name === n).geometry.instanceCount
    correr(0.1, DE_CERCA)
    expect(cuantas('posada0')).toBe(0); expect(cuantas('posada1')).toBeGreaterThan(5)
    const [una] = c.estado().aves
    correr(0.1, camara([una.p[0], una.p[1] + 0.4, una.p[2] + 4], una.p))
    expect(cuantas('posada0')).toBeGreaterThan(0)
  })

  test('si la ventana crece o la cámara cambia de ángulo sin moverse, se vuelve a elegir la malla', () => {
    let alto = 900
    const { c, correr } = capa({ quieto: true, altoPx: () => alto })
    const deCerca = () => c.grupo.children.find((m) => m.name === 'posada0').geometry.instanceCount
    correr(0.1, DE_CERCA)
    const [una] = c.estado().aves, frente = camara([una.p[0], una.p[1] + 1, una.p[2] + 16], una.p)
    correr(0.1, frente)
    expect(deCerca()).toBe(0)
    alto = 1800
    correr(0.1, frente)
    expect(deCerca()).toBeGreaterThan(0)
    alto = 900
    correr(0.1, frente)
    expect(deCerca()).toBe(0)
    frente.fov = 15; frente.updateProjectionMatrix()
    correr(0.1, frente)
    expect(deCerca()).toBeGreaterThan(0)
  })

  test('ninguna antes de que la ciudad se levante', () => {
    const U = uniforms({ uOla: { value: 0 } })
    const { c, correr } = capa({ U, quieto: true })
    correr(0.5, DE_CERCA)
    expect(dibujadas(c)).toBe(0)
    U.uOla.value = 9000
    correr(0.5, DE_CERCA)
    expect(dibujadas(c)).toBeGreaterThan(0)
  })

  test('no arrojan sombra: rehacer el mapa de sombras en cada aletazo costaría más que las aves', () => {
    for (const m of capa().c.grupo.children) expect(m.castShadow).toBe(false)
  })

  test('las matrices que lee el vértice ponen al ave donde está', () => {
    const { c, correr } = capa({ quieto: true })
    correr(0.1, DE_CERCA)
    const { data, width } = c.huesos.image, [una] = c.estado().aves
    expect([3, 7, 11].map((k) => data[una.fila * width * 4 + k])).toEqual(una.p.map((v) => expect.closeTo(v, 0)))
  })
})

test('mientras pasa la ola de otra época, las posadas van a la altura que dibuja el vértice de las casas', () => {
  const U = uniforms({ uEpocaA: { value: 2 }, uOlaEpoca: { value: 0 } })
  const { c, correr } = capa({ U, quieto: true }, false)
  c.perchas(cumbreras(60, [1, 1, 2, 2, 2, 2]))
  correr(0.1, DE_CERCA)
  expect(c.estado().aves.every((a) => Math.abs(a.p[1] - 6) < 1e-6)).toBe(true)
  U.uOlaEpoca.value = 60 // el frente va por la mitad de las de alrededor
  correr(1 / 30, DE_CERCA)
  const altos = c.estado().aves.map(({ p: [x, y, z] }) => {
    const casa = [Math.round((x + 32) / 9) * 9 - 32, Math.round((z + 30) / 9) * 9 - 30], f = Math.min(1, Math.max(0, (60 - Math.hypot(...casa)) / 100))
    expect(y).toBeCloseTo(6 + 6 * f * f * (3 - 2 * f), 4) // smoothstep, como frenteEpoca en src/shader/epocas.js
    return y
  })
  expect(Math.max(...altos) - Math.min(...altos)).toBeGreaterThan(2)
})

describe('cuándo pide cuadros', () => {
  test('si el terreno cambia de alto (llegó el relieve), las posadas quietas suben con él', () => {
    let alto = 0
    const { c, pedidos, correr } = capa({ quieto: true, suelo: () => alto })
    correr(1, DE_CERCA)
    const { data, width } = c.huesos.image, y = () => { const [una] = c.estado().aves; return data[una.fila * width * 4 + 7] }
    const antes = y(), pedia = pedidos.length
    alto = 0.4
    correr(1, DE_CERCA)
    expect(y()).toBeCloseTo(antes + 0.4, 3)
    expect(pedidos.length).toBeGreaterThan(pedia)
    const luego = pedidos.length
    correr(3, DE_CERCA)
    expect(pedidos.length).toBe(luego)
  })

  test('quieta (?capture, ?vitrina, ?quieto): los de aparecer y nada más', () => {
    const { pedidos, correr } = capa({ quieto: true })
    correr(5, DE_CERCA)
    expect(pedidos.length).toBeGreaterThan(0)
    expect(pedidos.length).toBeLessThan(4)
  })

  test('con una bandada a la vista, en cada cuadro; con la vista quieta un buen rato, ninguno', () => {
    const { c, pedidos, correr } = capa({}, false)
    const vuelaAlguna = () => c.estado().aves.some((a) => a.malla === 'vuelo')
    for (let k = 0; k < 12 * 30 && !vuelaAlguna(); k++) correr(1 / 30, DE_LEJOS)
    expect(vuelaAlguna()).toBe(true)
    const alVerla = pedidos.length
    correr(1, DE_LEJOS)
    expect(pedidos.length - alVerla).toBe(30)
    correr(90, DE_LEJOS)
    const antes = pedidos.length
    correr(20, DE_LEJOS)
    expect(pedidos.length).toBe(antes)
  })

  test('con «reducir movimiento» o sin GPU están posadas y no se mueven', () => {
    for (const opciones of [{ reducirMovimiento: () => true }, { porSoftware: true }]) {
      const { c, pedidos, correr } = capa(opciones)
      correr(20, DE_CERCA)
      expect(dibujadas(c)).toBeGreaterThan(5)
      expect(c.estado().aves.some((a) => a.malla === 'vuelo')).toBe(false)
      expect(pedidos.length).toBeLessThan(4)
    }
  })

  test('si el equipo no llega (holgado: false), pronto se queda todo quieto', () => {
    const cuadros = (holgado) => {
      const { pedidos, correr } = capa()
      correr(30, DE_CERCA, { holgado })
      const antes = pedidos.length
      correr(20, DE_CERCA, { holgado })
      return pedidos.length - antes
    }
    expect(cuadros(true)).toBeGreaterThan(100)
    expect(cuadros(false)).toBe(0)
  })

  test('con la pestaña escondida no pide nada', () => {
    const { pedidos, correr } = capa({ pestañaVisible: () => false })
    correr(10, DE_CERCA)
    expect(pedidos).toHaveLength(0)
  })
})

test('fijar pone las aves que se le digan, quietas, y null las suelta', () => {
  const { c, correr } = capa({ quieto: true }, false)
  c.fijar([{ malla: 'vuelo', especie: 2, p: [0, 20, 40], rumbo: 1, fase: 0.1 }, { malla: 'posada', especie: 0, p: [2, 20, 40], rumbo: 0 }])
  correr(0.1, DE_CERCA)
  expect(c.estado().aves.map((a) => [a.malla, a.especie])).toEqual(expect.arrayContaining([['vuelo', 2], ['posada', 0]]))
  c.fijar(null)
  correr(0.1, DE_CERCA)
  expect(c.estado().aves).toHaveLength(0)
})

test('lee las perchas de toda la ciudad sin congelar la página: cede el hilo cada pocos milisegundos y no se salta ninguna', async () => {
  let t = 0, seguido = 0, mayor = 0, cedio = 0
  const leidas = [], listas = Array.from({ length: 40 }, (_, k) => k)
  const leer = (lista) => { leidas.push(lista); t += 2; seguido += 2; mayor = Math.max(mayor, seguido) }
  await leerDeAPoco(listas, leer, { ahora: () => t, ceder: async () => { cedio++; seguido = 0; t += 30 } })
  expect(leidas).toEqual(listas)
  expect(mayor).toBeLessThanOrEqual(6)
  expect(cedio).toBeGreaterThan(10)
  // lo que es rápido no cede de más: cada vez que cede, el navegador puede tardar unos milisegundos en volver
  cedio = 0
  await leerDeAPoco(listas, () => { t += 0.05 }, { ahora: () => t, ceder: async () => { cedio++ } })
  expect(cedio).toBeLessThanOrEqual(1)
})

test('no entra en el JS con que abre el sitio: llega con un import(), cuando ya están todas las casas y no las atrasa', () => {
  const leer = (ruta) => readFileSync(ruta, 'utf8')
  const entrada = alcanzables(`${SRC}main.js`, leer, { hojas: [`${SRC}hitos/livianos.js`] })
  expect(entrada.size).toBeGreaterThan(50)
  expect([...entrada].filter((r) => r.includes('/guacamayas/'))).toEqual([])
  expect(leer(`${SRC}main.js`)).toMatch(/\bcasasPedidas\.then\(\(\) => import\('\.\/guacamayas\/capa\.js'\)\)/)
})

test('no comparte módulo con el worker que busca las perchas: sería otro trozo del build, y otra huella en el service worker', () => {
  const capa = alcanzables(`${SRC}guacamayas/capa.js`, (ruta) => readFileSync(ruta, 'utf8'))
  expect([...capa].some((r) => r.endsWith('/guacamayas/perchas.js'))).toBe(true)
  expect([...capa].filter((r) => r.endsWith('/perchas-casas.js'))).toEqual([])
})
