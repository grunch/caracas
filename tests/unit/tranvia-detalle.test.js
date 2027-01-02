import { afterEach, beforeEach, describe, test, expect, vi } from 'vitest'
import { BoxGeometry, Matrix4, PerspectiveCamera } from 'three'
import { crearDetalle, metrosVistos, nivelPara, RADIOS } from '../../src/tranvias-mov/detalle.js'

const caja = () => new BoxGeometry(1, 1, 1)
const NIVEL = { cerca: () => ({ Coche: caja(), Frente: caja(), N35: caja() }), media: () => ({ Coche: caja(), Frente: caja() }) }
const coche = (metros, mas = {}) => ({ ruta: 'r', numero: 0, matriz: new Matrix4(), metros, opacidad: 1, frente: 1, plaza: 0, andado: 0, ...mas })
const dibujadas = (d) => d.grupo.children.filter((m) => m.visible).map((m) => m.name).sort()
function cuadro(d, ...coches) {
  d.empezar()
  const hechos = coches.map((c) => d.poner(c))
  d.terminar()
  return hechos
}

describe('el tranvía de cerca: qué versión se dibuja', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.spyOn(console, 'warn').mockImplementation(() => {}) })
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })
  const llegar = () => vi.advanceTimersByTimeAsync(0)

  test('el nivel sale de la distancia, y no parpadea en el límite', () => {
    const { cerca, media } = RADIOS.completo
    expect([cerca - 1, cerca + 1, media + 1].map((m) => nivelPara(m, null, false))).toEqual(['cerca', 'media', null])
    expect(nivelPara(cerca + 1, 'cerca', false)).toBe('cerca')
    expect(nivelPara(media + 1, 'media', false)).toBe('media')
    expect(nivelPara(cerca - 1, null, true)).toBe('media')
  })

  test('acercar la lente cuenta como acercarse', () => {
    const ancha = new PerspectiveCamera(35, 1, 1, 100)
    const cerrada = new PerspectiveCamera(10, 1, 1, 100)
    expect(metrosVistos(ancha, { x: 100, y: 0, z: 0 })).toBeCloseTo(100)
    expect(metrosVistos(cerrada, { x: 100, y: 0, z: 0 })).toBeLessThan(30)
  })

  test('de lejos no baja nada; de cerca baja, y mientras tanto sigue el sencillo', async () => {
    const cargar = vi.fn(async (nivel) => NIVEL[nivel]())
    const d = crearDetalle({ cargar })
    expect(cuadro(d, coche(900))).toEqual([null])
    expect(cargar).not.toHaveBeenCalled()
    expect(cuadro(d, coche(10))).toEqual([null])
    expect(cargar.mock.calls.map(([n]) => n)).toEqual(['media', 'cerca'])
    await llegar()
    expect(cuadro(d, coche(10))).toEqual(['cerca'])
    expect(dibujadas(d)).toEqual(['tranvía cerca Coche', 'tranvía cerca Frente', 'tranvía cerca N35', 'tranvía sombra'])
    expect(cuadro(d, coche(100))).toEqual(['media'])
    expect(cuadro(d)).toEqual([])
    expect(dibujadas(d)).toEqual([])
  })

  test('en la cabecera solo se funde lo que cambia de sentido', async () => {
    const d = crearDetalle({ cargar: async (nivel) => NIVEL[nivel]() })
    cuadro(d, coche(10))
    await llegar()
    cuadro(d, coche(10, { frente: 0 }))
    expect(dibujadas(d)).toContain('tranvía cerca Coche')
    expect(dibujadas(d)).not.toContain('tranvía cerca Frente')
  })

  test('si la descarga falla queda el sencillo, y se vuelve a pedir al rato', async () => {
    let falla = true
    const cargar = vi.fn(async (nivel) => { if (falla) throw new Error('sin red'); return NIVEL[nivel]() })
    const d = crearDetalle({ cargar })
    cuadro(d, coche(100))
    await llegar()
    cuadro(d, coche(100))
    expect(cargar).toHaveBeenCalledTimes(1)
    falla = false
    await vi.advanceTimersByTimeAsync(20000)
    expect(cuadro(d, coche(100))).toEqual([null])
    await llegar()
    expect(cuadro(d, coche(100))).toEqual(['media'])
  })
})
