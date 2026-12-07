import { describe, it, expect } from 'vitest'
import { trabajadorUnico } from '../../src/trabajador-unico.js'
import { pedirCiudad } from '../../src/ciudad-pedido.js'
import { atenderPedido } from '../../src/ciudad-partes.js'

const plano = { ancho: 8000, alto: 8000, metro: 0.5, plaza: [4000, 4000] }
const casa = (x, z) => [x, z, x + 10, z, x + 10, z + 24, x, z + 24].map((m) => m / plano.metro + 4000)
const datos = {
  vertices: new Float32Array([...casa(0, 0), ...casa(1500, 40)]),
  techos: new Uint32Array([0, 4, 0, 5, 4, 4, 0, 6]),
}

/** Un worker de mentira que atiende cada pedido como el de verdad (src/ciudad-trabajador.js), uno detrás de otro. */
function trabajadorQueAtiende() {
  const t = {
    terminado: false,
    pedidos: 0,
    terminate() { t.terminado = true },
    postMessage(pedido) { t.pedidos++; queueMicrotask(() => atenderPedido(pedido, (m) => t.terminado || t.onmessage?.({ data: m }))) },
  }
  return t
}

describe('trabajadorUnico', () => {
  it('dos pedidos de casas, uno detrás de otro (el centro y la ciudad entera), usan un solo worker', async () => {
    // Arrange
    const creados = []
    const unico = trabajadorUnico(() => { creados.push(trabajadorQueAtiende()); return creados.at(-1) })
    const pedir = (soloBaldosas) => pedirCiudad({
      datos, plano, soloBaldosas, crearTrabajador: unico.crear, soltarTrabajador: unico.soltar, alLlegar() {},
    })
    // Act
    await pedir(['0,0'])
    await pedir(null)
    // Assert
    expect(creados).toHaveLength(1)
    expect(creados[0].pedidos).toBe(2)
    expect(creados[0].terminado).toBe(false)
    unico.cerrar()
    expect(creados[0].terminado).toBe(true)
  })
  it('el worker suelto no escucha a nadie: un mensaje o un error tardío no vuelve al pedido que ya terminó', () => {
    const t = trabajadorQueAtiende()
    const unico = trabajadorUnico(() => t)
    const w = unico.crear()
    w.onmessage = () => {}
    w.onerror = () => {}
    unico.soltar(w)
    expect([t.onmessage, t.onerror]).toEqual([null, null])
  })
  it('si se pide otro mientras el primero trabaja, crea uno nuevo; al soltarlos queda uno y el otro se termina', () => {
    const creados = []
    const unico = trabajadorUnico(() => { creados.push(trabajadorQueAtiende()); return creados.at(-1) })
    const a = unico.crear()
    const b = unico.crear()
    expect(a).not.toBe(b)
    unico.soltar(a)
    unico.soltar(b)
    expect([a.terminado, b.terminado]).toEqual([false, true])
    expect(unico.crear()).toBe(a)
  })
  it('cerrar sin worker suelto no hace nada; después de cerrar, el que se suelte se termina', () => {
    const creados = []
    const unico = trabajadorUnico(() => { creados.push(trabajadorQueAtiende()); return creados.at(-1) })
    unico.cerrar()
    unico.soltar(unico.crear())
    expect(creados.map((t) => t.terminado)).toEqual([true])
  })
  it('si se cierra mientras un pedido usa el worker (el pak entero falló y el centro sigue), al soltarlo se termina', () => {
    const t = trabajadorQueAtiende()
    const unico = trabajadorUnico(() => t)
    const enUso = unico.crear()
    unico.cerrar()
    expect(t.terminado).toBe(false)
    unico.soltar(enUso)
    expect(t.terminado).toBe(true)
  })
})
