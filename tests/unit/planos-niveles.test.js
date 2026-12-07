import { describe, test, expect } from 'vitest'
import { nivelDePlano, crearPlanosDeEpoca } from '../../src/planos.js'

const NIVELES = [{ url: 'chico', lado: 2048 }, { url: 'medio', lado: 4096 }, { url: 'grande', lado: 8192 }]
// una ventana de 800 px de alto y 35° de campo: a `dist` metros, un píxel cubre dist × 0,000788 m
const vista = (dist, extra = {}) => ({ dist, altoPx: 800, fov: 35, ladoM: 1000, maxTextura: 16384, liviano: false, ...extra })

describe('nivelDePlano: qué nivel del plano de época pide la vista (#614, fase 2.3)', () => {
  test('desde lejos alcanza el chico: cada texel suyo ocupa menos de un píxel y medio', () => {
    expect(nivelDePlano(NIVELES, vista(5000))).toBe(0)
    expect(nivelDePlano(NIVELES, vista(420))).toBe(0)
  })

  test('más cerca, el medio; de cerca, el grande', () => {
    expect(nivelDePlano(NIVELES, vista(300))).toBe(1)
    expect(nivelDePlano(NIVELES, vista(100))).toBe(2)
  })

  test('un plano que cubre más terreno pide el nivel siguiente desde más lejos', () => {
    expect(nivelDePlano(NIVELES, vista(1500, { ladoM: 8000 }))).toBe(2)
    expect(nivelDePlano(NIVELES, vista(7000, { ladoM: 8000 }))).toBe(0)
  })

  test('nunca pasa de lo que admite la GPU', () => {
    expect(nivelDePlano(NIVELES, vista(100, { maxTextura: 4096 }))).toBe(1)
  })

  test('en un equipo liviano, siempre el chico', () => {
    expect(nivelDePlano(NIVELES, vista(100, { liviano: true }))).toBe(0)
  })

  test('con un solo nivel, ese', () => {
    expect(nivelDePlano([NIVELES[0]], vista(100))).toBe(0)
  })

  test('una ventana con más píxeles pide más nivel a la misma distancia', () => {
    expect(nivelDePlano(NIVELES, vista(500, { altoPx: 1600 }))).toBeGreaterThan(nivelDePlano(NIVELES, vista(500)))
  })
})

describe('crearPlanosDeEpoca.pedirNivel', () => {
  const VACIO = 'vacío'
  const rect = () => ({ v: null, fromArray(a) { this.v = a } })
  const esperar = () => new Promise((r) => setTimeout(r, 0))
  const PLANOS = [{ año: 1911, recorte: [0, 0, 1000, 800], niveles: [{ url: 'chico', lado: 2048 }, { url: 'medio', lado: 4096 }, { url: 'grande', lado: 8192 }] }]
  function crear(extra = {}) {
    const U = { uPlanoDe: { value: VACIO }, uPlanoA: { value: VACIO }, uPlanoDeRect: { value: rect() }, uPlanoARect: { value: rect() } }
    const pedidos = []
    const cargar = (url) => { pedidos.push(url); return Promise.resolve({ url, dispose() { this.liberada = true } }) }
    const p = crearPlanosDeEpoca({ planos: PLANOS, hoja: { ancho: 1000, alto: 1000 }, cargar, U, pedirCuadro: () => {}, vacio: VACIO, liviano: false, maxTextura: 16384, ...extra })
    return { U, p, pedidos }
  }
  const de = (dist) => ({ dist, altoPx: 800, fov: 35 })

  test('desde lejos no baja nada más que el chico', async () => {
    const { p, pedidos } = crear()
    p.usar(1911, 1911)
    p.pedirNivel(de(5000))
    await esperar()
    expect(pedidos).toEqual(['chico'])
  })

  test('al acercarse va directo al nivel que hace falta, sin pasar por el intermedio', async () => {
    const { U, p, pedidos } = crear()
    p.usar(1911, 1911)
    p.pedirNivel(de(100))
    await esperar(); await esperar()
    expect(pedidos).toEqual(['chico', 'grande'])
    expect(U.uPlanoA.value.url).toBe('grande')
  })

  test('no pide dos veces el mismo nivel ni baja al alejarse', async () => {
    const { U, p, pedidos } = crear()
    p.usar(1911, 1911)
    p.pedirNivel(de(300)); p.pedirNivel(de(300))
    await esperar(); await esperar()
    p.pedirNivel(de(5000))
    await esperar()
    expect(pedidos).toEqual(['chico', 'medio'])
    expect(U.uPlanoA.value.url).toBe('medio')
  })

  test('los metros del plano salen de su recorte y del metro de la hoja', async () => {
    // Arrange: con 8 m por píxel el recorte de 1.000 px cubre 8 km: a 1.500 m ya hace falta el grande
    const { p, pedidos } = crear({ hoja: { ancho: 1000, alto: 1000, metro: 8 } })
    p.usar(1911, 1911)

    // Act
    p.pedirNivel(de(1500))
    await esperar(); await esperar()

    // Assert
    expect(pedidos).toEqual(['chico', 'grande'])
  })

  test('sin plano en uso (1936) no hace nada', () => {
    const { p, pedidos } = crear()
    p.usar(null, null)
    p.pedirNivel(de(100))
    expect(pedidos).toEqual([])
  })

  test('en liviano se queda en el chico', async () => {
    const { p, pedidos } = crear({ liviano: true })
    p.usar(1911, 1911)
    p.pedirNivel(de(100))
    await esperar()
    expect(pedidos).toEqual(['chico'])
  })
})
