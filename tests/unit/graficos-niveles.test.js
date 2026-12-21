import { describe, expect, test, vi } from 'vitest'
import { crearNiveles, LIMITES_DETALLE } from '../../src/graficos/niveles.js'

const unidad = { id: '0,-1', pase: 1, centro: [0, 0, 0], metros: 1, categoria: 'friso' }
const vista = (z, altoPx = 2000, epocas = [0, 0]) => ({
  camara: { position: { x: 0, y: 0, z }, fov: 90 }, altoPx, epocas,
})
function preparar(opciones = {}, datos = unidad) {
  const cambiar = vi.fn()
  const gestor = crearNiveles({ perfil: 'completo', cambiar, ...opciones })
  gestor.agregar(datos)
  const recorrer = (...vistas) => vistas.map(v => {
    gestor.actualizar(v)
    return gestor.estado().activas
  })
  return { ...gestor, cambiar, recorrer }
}

describe('Los detalles de cercanía', () => {
  test.each(['completo', 'liviano'])('entrada y salida por distancia, sin oscilar (%s)', perfil => {
    for (const [categoria, { distanciaM }] of Object.entries(LIMITES_DETALLE[perfil])) {
      const g = preparar({ perfil }, { ...unidad, categoria, metros: 10 })
      const pasos = [1.1, .99, 1.05, .99, 1.18, 1.21, 1.05, .98, 7000]
      expect(g.recorrer(...pasos.map(r => vista(distanciaM * r)))).toEqual([0, 1, 1, 1, 1, 0, 0, 1, 0])
      expect(g.cambiar.mock.calls.map(([, activa]) => activa)).toEqual([true, false, true, false])
    }
  })

  test('el tamaño proyectado también tiene banda de retención y respeta el zoom', () => {
    // A 50 m con fov vertical de 90°, un metro mide altoPx / 100.
    const g = preparar()
    const conZoom = vista(50, 500)
    conZoom.camara.zoom = 2
    expect(g.recorrer(vista(50, 700), vista(50, 810), vista(50, 700), vista(50, 600),
      vista(50, 700), conZoom, vista(50, 0))).toEqual([0, 1, 1, 0, 0, 1, 0])
  })

  test('distancia a la superficie de la baldosa y cámara dentro o por encima de ella', () => {
    const g = preparar({}, { ...unidad, centro: [5, 5, 5], radio: 200 })
    const arriba = vista(5)
    arriba.camara.position.y = 500
    expect(g.recorrer(vista(300), vista(210), arriba, vista(5))).toEqual([1, 1, 0, 1])
  })

  test('ajusta el coste por perfil y categoría, sin tocar la representación básica', () => {
    for (const categoria of ['friso', 'teja', 'madera', 'pavimento', 'follaje']) {
      const datos = { ...unidad, categoria }
      const cerca = vista(LIMITES_DETALLE.completo[categoria].distanciaM * .85, 5000)
      expect(preparar({}, datos).recorrer(cerca)).toEqual([1])
      expect(preparar({ perfil: 'liviano' }, datos).recorrer(cerca)).toEqual([0])
      expect(preparar({ perfil: 'minimo' }, datos).recorrer(vista(1))).toEqual([0])
    }
    expect(preparar({}, { ...unidad, categoria: 'base' }).recorrer(vista(1))).toEqual([0])
  })

  test('conserva solo las vidas visibles durante la ola en ambos sentidos', () => {
    const g = preparar({}, { ...unidad, nace: 2, muere: 4 })
    const epocas = [[1, 1], [1, 3], [3, 3], [3, 5], [5, 5], [5, 1], [1, 1]]
    expect(g.recorrer(...epocas.map(e => vista(5, 800, e)))).toEqual([0, 1, 1, 1, 0, 1, 0])
  })

  test('las baldosas del centro no se repiten al recibir el pak entero, los pases se distinguen', () => {
    const g = preparar()
    g.agregar({ ...unidad })
    g.agregar({ ...unidad, pase: 2 })
    g.agregar({ ...unidad, categoria: 'teja' })
    expect(g.recorrer(vista(10))).toEqual([3])
    g.quitar(unidad.id, unidad.pase, unidad.categoria)
    g.quitar(unidad.id, unidad.pase, unidad.categoria)
    expect(g.recorrer(vista(10))).toEqual([2])
    g.liberar()
    g.liberar()
    expect(g.estado()).toEqual({ registradas: 0, activas: 0, pendientes: 0 })
    expect(g.cambiar).toHaveBeenCalledTimes(6)
  })

  test('las piezas del piloto solo entran si la capa colonial no las está dibujando', () => {
    const datos = { ...unidad, piloto: true }
    expect(preparar({ detalleColonial: true }, datos).recorrer(vista(1))).toEqual([0])
    expect(preparar({}, datos).recorrer(vista(1))).toEqual([1])
    expect(preparar({ detalleColonial: true }).recorrer(vista(1))).toEqual([1])
  })

  test('los cupos son independientes y favorecen la cercanía sobre el orden de llegada', () => {
    for (const orden of [[30, 10, 20], [20, 10, 30]]) {
      const g = preparar({ perfil: 'liviano' }, { ...unidad, categoria: 'teja' })
      for (const z of orden) g.agregar({ ...unidad, id: String(z), centro: [0, 0, z] })
      expect(g.recorrer(vista(0), vista(.1))).toEqual([3, 3])
      expect(g.cambiar.mock.calls.map(([b]) => b.id).sort()).toEqual(['0,-1', '10', '20'])
      expect(g.recorrer(vista(30))).toEqual([3])
      expect(g.cambiar.mock.calls.slice(3).map(([b, activa]) => [b.id, activa])).toEqual([['10', false], ['30', true]])
    }
  })
})

function conTexturas(opciones = {}) {
  const pedidos = []
  const adquirir = vi.fn(() => {
    const { promise: lista, resolve } = Promise.withResolvers()
    const pedido = { lista, resolve, liberar: vi.fn() }
    pedidos.push(pedido)
    return pedido
  })
  const datos = { ...unidad, textura: 'atlas', muere: 2 }
  return { ...preparar({ texturas: { adquirir }, ...opciones }, datos), pedidos, adquirir, datos }
}

describe('Ciclo de vida de las referencias al atlas', () => {
  test('en mínimo nunca se pide un atlas', () => {
    const g = conTexturas({ perfil: 'minimo' })
    g.actualizar(vista(1))
    expect(g.adquirir).not.toHaveBeenCalled()
  })

  test('una solicitud por entrada, desconexión antes de devolver la referencia al gestor', async () => {
    const g = conTexturas({ perfil: 'liviano' })
    g.recorrer(vista(7000), vista(5), vista(5))
    expect(g.adquirir).toHaveBeenCalledExactlyOnceWith('atlas', { perfil: 'liviano' })
    expect(g.estado().pendientes).toBe(1)
    const [pedido] = g.pedidos
    const textura = {}
    pedido.resolve(textura)
    await pedido.lista
    expect(g.cambiar).toHaveBeenLastCalledWith(g.datos, true, textura)
    expect(g.recorrer(vista(5), vista(7000), vista(7000))).toEqual([1, 0, 0])
    expect(g.cambiar).toHaveBeenLastCalledWith(g.datos, false, null)
    expect(pedido.liberar).toHaveBeenCalledOnce()
    expect(g.cambiar).toHaveBeenCalledBefore(pedido.liberar)
  })

  test('ignora cargas obsoletas al cambiar de época, reentrar, quitar o cerrar', async () => {
    const g = conTexturas()
    g.recorrer(vista(5), vista(5, 800, [2, 2]), vista(5))
    g.quitar(unidad.id, unidad.pase, unidad.categoria)
    g.agregar(g.datos)
    g.actualizar(vista(5))
    g.liberar()
    expect(g.pedidos).toHaveLength(3)
    for (const pedido of g.pedidos) {
      pedido.resolve({})
      await pedido.lista
      expect(pedido.liberar).toHaveBeenCalledOnce()
    }
    expect(g.cambiar).not.toHaveBeenCalled()
    expect(g.estado()).toEqual({ registradas: 0, activas: 0, pendientes: 0 })
  })

  test('si falla el atlas conserva la base, sin reintentar en cada cuadro, y se recupera al volver', async () => {
    const g = conTexturas()
    g.actualizar(vista(5))
    g.pedidos[0].resolve(null)
    await g.pedidos[0].lista
    expect(g.recorrer(vista(5), vista(5), vista(7000), vista(5))).toEqual([0, 0, 0, 0])
    expect(g.pedidos[0].liberar).toHaveBeenCalledOnce()
    expect(g.pedidos).toHaveLength(2)
    g.pedidos[1].resolve({})
    await g.pedidos[1].lista
    expect(g.estado().activas).toBe(1)
    expect(g.cambiar).toHaveBeenCalledOnce()
  })
})

test('acepta esfera y tramos del visor y retira todas las categorías de un pase', () => {
  const datos = {
    id: '0,0', pase: 1, esfera: { centro: [0, 0, 30], radio: 10 }, metros: 1, categoria: 'friso',
    tramos: [{ nace: 0, muere: 1 }, { nace: 3, muere: 0 }],
  }
  const g = preparar({}, datos)
  g.agregar({ ...datos, categoria: 'teja' })
  g.agregar({ ...datos, pase: 2 })
  expect(g.recorrer(vista(50), vista(50, 800, [2, 2]), vista(50, 800, [3, 4]))).toEqual([3, 0, 3])
  g.quitar('0,0', 1)
  expect(g.estado()).toEqual({ registradas: 1, activas: 1, pendientes: 0 })
})

test('al pasar a la baldosa vecina, la referencia al mismo atlas se transfiere sin descargarlo', async () => {
  const g = conTexturas()
  g.agregar({ ...g.datos, id: '0,1', centro: [0, 0, 500], categoria: 'teja' })
  g.actualizar(vista(10))
  g.pedidos[0].resolve({})
  await g.pedidos[0].lista
  g.actualizar(vista(500))
  expect(g.adquirir).toHaveBeenCalledTimes(2)
  expect(g.adquirir.mock.invocationCallOrder[1]).toBeLessThan(g.pedidos[0].liberar.mock.invocationCallOrder[0])
  expect(g.cambiar.mock.invocationCallOrder[1]).toBeLessThan(g.pedidos[0].liberar.mock.invocationCallOrder[0])
  g.liberar()
  expect(g.pedidos[1].liberar).toHaveBeenCalledOnce()
})

test('con un solo cupo hay desempate estable e histéresis entre vecinas', () => {
  for (const orden of [[10, -10], [-10, 10]]) {
    const datos = z => ({ ...unidad, categoria: 'madera', id: String(z), centro: [0, 0, z] })
    const g = preparar({ perfil: 'liviano' }, datos(orden[0]))
    g.agregar(datos(orden[1]))
    expect(g.recorrer(vista(0), vista(.1), vista(-.1), vista(0))).toEqual([1, 1, 1, 1])
    expect(g.cambiar.mock.calls.map(([b]) => b.id)).toEqual(['-10'])
    g.actualizar(vista(5))
    expect(g.cambiar).toHaveBeenLastCalledWith(datos(10), true, null)
  }
})
