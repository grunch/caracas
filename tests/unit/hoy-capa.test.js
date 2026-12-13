import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { crearCapaHoy, texelesMasCercanos, ENTRAR_TEXELES, SALIR_TEXELES, SOLTAR_MS } from '../../src/hoy-capa.js'
import { HOY_CERCA, HOY_LEJOS } from '../../src/hoy.js'

const VISTA = { pitch: 1, fov: 35, altoPx: 800 }
const CERCA = { ...VISTA, dist: 600 }
const VALLE = { ...VISTA, dist: 9000 }
const vaciar = async () => { for (let k = 0; k < 8; k++) await Promise.resolve() }

/** Una capa con la red de mentira: cada pedido queda en `pedidos` y se resuelve a mano. */
function montar(opciones = {}) {
  const pedidos = []
  const vivas = new Set()
  const cargar = vi.fn((url, señal) => new Promise((ok, mal) => {
    señal?.addEventListener('abort', () => mal(new DOMException('cortado', 'AbortError')))
    pedidos.push({
      url, señal, mal,
      llegar(lado = url === HOY_CERCA ? 8192 : 2048) {
        const t = { url, image: { width: lado, height: lado }, dispose: vi.fn(() => vivas.delete(t)) }
        vivas.add(t)
        ok(t)
        return t
      },
    })
  }))
  const respaldo = { respaldo: true, dispose: vi.fn() }
  const res = () => ({ value: { x: 1, y: 1, set(x, y) { this.x = x; this.y = y } } })
  const U = { tHoyLejos: { value: respaldo }, tHoyCerca: { value: respaldo }, uHoyCercaOn: { value: 0 }, uHoyLejosRes: res(), uHoyCercaRes: res() }
  const avisar = vi.fn()
  const capa = crearCapaHoy({ U, cargar, maxTextura: 16384, liviano: false, anchoHoja: 9300, pedirCuadro: () => {}, avisar, ...opciones })
  const deCerca = () => pedidos.filter((p) => p.url === HOY_CERCA)
  return { capa, U, pedidos, deCerca, vivas, respaldo, avisar }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('cuándo hace falta la textura de 8192 de «Hoy» (#663)', () => {
  test('de cerca sí, mirando el valle no, y los umbrales de entrar y salir son distintos', () => {
    expect(texelesMasCercanos({ ...CERCA, anchoHoja: 9300 })).toBeLessThan(ENTRAR_TEXELES)
    expect(texelesMasCercanos({ ...VALLE, anchoHoja: 9300 })).toBeGreaterThan(SALIR_TEXELES)
    expect(SALIR_TEXELES).toBeGreaterThan(ENTRAR_TEXELES)
  })

  test('nunca se pide más tarde de lo que el shader empieza a usarla (3,5 texeles por píxel)', () => {
    expect(ENTRAR_TEXELES).toBeGreaterThanOrEqual(3.5)
  })

  test('con la cámara inclinada cuenta lo más cercano de la pantalla, no el centro', () => {
    const [rasante, desdeArriba] = [0.3, 1.2].map((pitch) => texelesMasCercanos({ ...CERCA, pitch, anchoHoja: 9300 }))
    expect(rasante).toBeLessThan(desdeArriba)
  })
})

describe('la capa de «Hoy»', () => {
  test('mirando el valle baja solo la de lejos', async () => {
    const { capa, U, pedidos } = montar()
    capa.activar(true)
    const t = pedidos[0].llegar()
    await vaciar()
    capa.mirar(VALLE)
    expect(pedidos.map((p) => p.url)).toEqual([HOY_LEJOS])
    expect(U.tHoyLejos.value).toBe(t)
    expect(U.uHoyLejosRes.value).toMatchObject({ x: 2048, y: 2048 })
  })

  test('al acercarse pide la de cerca una sola vez y la enciende cuando llega', async () => {
    const { capa, U, deCerca } = montar()
    capa.activar(true)
    for (let k = 0; k < 5; k++) capa.mirar(CERCA)
    expect(deCerca()).toHaveLength(1)
    expect(U.uHoyCercaOn.value).toBe(0)
    const t = deCerca()[0].llegar()
    await vaciar()
    expect(U.tHoyCerca.value).toBe(t)
    expect(U.uHoyCercaOn.value).toBe(1)
    expect(U.uHoyCercaRes.value).toMatchObject({ x: 8192, y: 8192 })
  })

  test.each([{ liviano: true }, { maxTextura: 4096 }])('si el equipo no admite la de cerca (%o), nunca la pide', (equipo) => {
    const { capa, deCerca } = montar(equipo)
    capa.activar(true)
    capa.mirar(CERCA)
    expect(deCerca()).toHaveLength(0)
  })

  test('apagada no pide nada al mirar', () => {
    const { capa, pedidos } = montar()
    capa.mirar(CERCA)
    expect(pedidos).toHaveLength(0)
  })

  test('lejos un rato, la suelta y vuelve la de respaldo; si se acerca antes, se queda', async () => {
    const { capa, U, deCerca, respaldo } = montar()
    capa.activar(true)
    capa.mirar(CERCA)
    const t = deCerca()[0].llegar()
    await vaciar()
    capa.mirar(VALLE)
    vi.advanceTimersByTime(SOLTAR_MS - 1)
    capa.mirar(CERCA)
    vi.advanceTimersByTime(SOLTAR_MS * 2)
    expect(U.tHoyCerca.value).toBe(t)
    capa.mirar(VALLE)
    vi.advanceTimersByTime(SOLTAR_MS)
    expect(t.dispose).toHaveBeenCalledOnce()
    expect(U.tHoyCerca.value).toBe(respaldo)
    expect(U.uHoyCercaOn.value).toBe(0)
    expect(respaldo.dispose).not.toHaveBeenCalled()
  })

  test('entre los dos umbrales no hace nada: ni pide ni suelta', async () => {
    const { capa, deCerca } = montar()
    const medio = { ...VISTA }
    const a1m = texelesMasCercanos({ ...VISTA, dist: 1, anchoHoja: 9300 })
    medio.dist = (ENTRAR_TEXELES + SALIR_TEXELES) / 2 / a1m
    capa.activar(true)
    capa.mirar(medio)
    expect(deCerca()).toHaveLength(0)
    capa.mirar(CERCA)
    const t = deCerca()[0].llegar()
    await vaciar()
    capa.mirar(medio)
    vi.advanceTimersByTime(SOLTAR_MS * 3)
    expect(t.dispose).not.toHaveBeenCalled()
  })

  test('apagar durante la descarga la corta, sin aviso ni textura suelta', async () => {
    const { capa, U, deCerca, avisar } = montar()
    capa.activar(true)
    capa.mirar(CERCA)
    capa.activar(false)
    expect(deCerca()[0].señal.aborted).toBe(true)
    await vaciar()
    expect(U.uHoyCercaOn.value).toBe(0)
    expect(avisar).not.toHaveBeenCalled()
    capa.activar(true)
    capa.mirar(CERCA)
    expect(deCerca()).toHaveLength(2)
  })

  test('una textura ya decodificada cuando se apagó se libera', async () => {
    const { capa, U, deCerca, vivas } = montar()
    capa.activar(true)
    capa.mirar(CERCA)
    const t = deCerca()[0].llegar() // llegó, pero la promesa todavía no se atendió
    capa.activar(false)
    await vaciar()
    expect(t.dispose).toHaveBeenCalledOnce()
    expect(vivas.has(t)).toBe(false)
    expect(U.uHoyCercaOn.value).toBe(0)
  })

  test('diez ciclos de acercarse, apagar y encender no acumulan texturas', async () => {
    const { capa, deCerca, pedidos, vivas } = montar()
    for (let k = 0; k < 10; k++) {
      capa.activar(true)
      if (k === 0) pedidos[0].llegar()
      capa.mirar(CERCA)
      deCerca().at(-1).llegar()
      await vaciar()
      expect([...vivas].filter((t) => t.url === HOY_CERCA)).toHaveLength(1)
      capa.activar(false)
      vi.advanceTimersByTime(SOLTAR_MS)
      expect([...vivas].filter((t) => t.url === HOY_CERCA)).toHaveLength(0)
    }
    expect([...vivas].map((t) => t.url)).toEqual([HOY_LEJOS])
  })

  test('si la de cerca falla, avisa y no insiste en cada cuadro; al alejarse y volver, prueba otra vez', async () => {
    const { capa, deCerca, avisar } = montar()
    capa.activar(true)
    capa.mirar(CERCA)
    deCerca()[0].mal(new Error('503'))
    await vaciar()
    for (let k = 0; k < 5; k++) capa.mirar(CERCA)
    expect(deCerca()).toHaveLength(1)
    expect(avisar).toHaveBeenCalledWith(expect.stringContaining('503'))
    capa.mirar(VALLE)
    capa.mirar(CERCA)
    expect(deCerca()).toHaveLength(2)
  })

  test('si la de lejos falla, se vuelve a pedir al encender otra vez', async () => {
    const { capa, pedidos, avisar } = montar()
    capa.activar(true)
    pedidos[0].mal(new Error('404'))
    await vaciar()
    expect(avisar).toHaveBeenCalledWith(expect.stringContaining('404'))
    capa.activar(false)
    capa.activar(true)
    expect(pedidos.filter((p) => p.url === HOY_LEJOS)).toHaveLength(2)
  })
})
