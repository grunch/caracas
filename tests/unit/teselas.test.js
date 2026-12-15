import { describe, test, expect } from 'vitest'
import { teselasCercanas, rectTesela, mostrarDetalleDelPlano, usarTeselasFinas } from '../../src/teselas.js'

const laminas = { ancho: 7000, alto: 4000, tesela: 3072, cols: 3, rows: 2 }

describe('usarTeselasFinas', () => {
  test('solo en el nivel completo y cuando la GPU admite el tamaño de la tesela', () => {
    expect(usarTeselasFinas({ laminas, maxTextura: 8192 })).toBe(true)
    expect(usarTeselasFinas({ laminas, maxTextura: 3072 })).toBe(true)
    expect(usarTeselasFinas({ laminas, maxTextura: 2048 })).toBe(false)
    expect(usarTeselasFinas({ laminas, maxTextura: 8192, liviano: true })).toBe(false)
    expect(usarTeselasFinas({ laminas, maxTextura: 8192, minimo: true })).toBe(false)
  })
})

describe('teselasCercanas', () => {
  test('el bloque 2×2 alrededor del punto, hacia los bordes más cercanos', () => {
    // (3000, 2900): tesela (0,0), cerca del borde derecho y del de abajo → (0,0) (1,0) (0,1) (1,1)
    expect(teselasCercanas(3000, 2900, laminas)).toEqual(['0-0', '1-0', '0-1', '1-1'])
    // (3200, 3200): tesela (1,1), cerca del borde izquierdo y del de arriba → (0,0) (1,0) (0,1) (1,1)
    expect(teselasCercanas(3200, 3200, laminas)).toEqual(['0-0', '1-0', '0-1', '1-1'])
    // (6500, 100): tesela (2,0), más cerca del borde izquierdo; la fila de abajo
    expect(teselasCercanas(6500, 100, laminas)).toEqual(['1-0', '2-0', '1-1', '2-1'])
  })

  test('en los bordes de la hoja no pide teselas que no existen', () => {
    expect(teselasCercanas(10, 10, laminas)).toEqual(['0-0', '1-0', '0-1', '1-1'])
    expect(teselasCercanas(-500, 9000, laminas)).toEqual(['0-0', '1-0', '0-1', '1-1'])
  })

  test('con una sola columna o fila devuelve menos de cuatro', () => {
    expect(teselasCercanas(100, 100, { ancho: 3000, alto: 2000, tesela: 3072, cols: 1, rows: 1 })).toEqual(['0-0'])
  })
})

describe('rectTesela', () => {
  test('el rectángulo de la tesela en coordenadas normalizadas de la hoja', () => {
    expect(rectTesela('0-0', laminas)).toEqual([0, 0, 3072 / 7000, 3072 / 4000])
    expect(rectTesela('2-1', laminas)).toEqual([6144 / 7000, 3072 / 4000, 1, 1])
  })
})

import { crearTeselasFinas } from '../../src/teselas.js'

describe('crearTeselasFinas', () => {
  const laminasGrandes = { ancho: 30720, alto: 30720, tesela: 3072, cols: 10, rows: 10 }
  const ranuras = () => ({
    uFino: { value: Array(4).fill('respaldo') },
    uFinoRect: { value: Array.from({ length: 4 }, () => ({ fromArray() {} })) },
    uFinoOn: { value: [0, 0, 0, 0] },
  })
  const textura = (nombre) => ({ nombre, liberada: false, dispose() { this.liberada = true } })
  const esperar = () => new Promise((r) => setTimeout(r, 0))

  test('una ranura inactiva vuelve a la textura de respaldo antes de liberar la suya', async () => {
    const U = ranuras()
    const t = crearTeselasFinas({ laminas: laminasGrandes, cargar: async (url) => textura(url), U, pedirCuadro: () => {}, respaldo: () => 'respaldo' })
    t.update(100, 100, true)
    await esperar()
    t.update(100, 100, true) // ya cargadas: entran a las ranuras
    // cruzar muchos bloques: el caché libera las viejas; ninguna ranura puede quedar apuntando a una liberada
    for (let k = 0; k < 6; k++) {
      t.update(100 + k * 6144, 100 + k * 6144, true)
      expect(U.uFino.value.every((v) => v === 'respaldo' || !v.liberada)).toBe(true)
    }
    t.update(0, 0, false)
    expect(U.uFino.value).toEqual(Array(4).fill('respaldo'))
  })
})

describe('crearTeselasFinas con pedidos lentos', () => {
  const laminas = { ancho: 30720, alto: 30720, tesela: 3072, cols: 10, rows: 10 }
  const ranuras = () => ({
    uFino: { value: Array(4).fill('respaldo') },
    uFinoRect: { value: Array.from({ length: 4 }, () => ({ fromArray() {} })) },
    uFinoOn: { value: [0, 0, 0, 0] },
  })
  const esperar = () => new Promise((r) => setTimeout(r, 0))

  test('un pedido viejo que falla después de ser expulsado no borra el pedido nuevo de la misma tesela', async () => {
    const pendientes = []
    const cargar = (url) => new Promise((ok, mal) => pendientes.push({ url, ok, mal }))
    const U = ranuras()
    const t = crearTeselasFinas({ laminas, cargar, U, pedirCuadro: () => {}, respaldo: () => 'respaldo' })
    t.update(100, 100, true) // pide el bloque de la esquina
    for (let k = 1; k <= 3; k++) t.update(100 + k * 6144, 100 + k * 6144, true) // lo expulsa del caché
    t.update(100, 100, true) // vuelve: pedidos nuevos para las mismas teselas
    const nuevo = pendientes.filter((p) => p.url.endsWith('/0-0.webp')).at(-1)
    const textura = { liberada: false, dispose() { this.liberada = true } }
    nuevo.ok(textura)
    await esperar()
    pendientes.filter((p) => p.url.endsWith('/0-0.webp') && p !== nuevo).forEach((p) => p.mal(new Error('404')))
    await esperar()
    expect(t.cargadas).toContain('0-0')
    expect(textura.liberada).toBe(false)
  })

  test('una textura que llega después de que su tesela fue expulsada se libera enseguida', async () => {
    const pendientes = []
    const cargar = (url) => new Promise((ok) => pendientes.push({ url, ok }))
    const t = crearTeselasFinas({ laminas, cargar, U: ranuras(), pedirCuadro: () => {}, respaldo: () => 'respaldo' })
    t.update(100, 100, true)
    for (let k = 1; k <= 3; k++) t.update(100 + k * 6144, 100 + k * 6144, true)
    const tarde = { liberada: false, dispose() { this.liberada = true } }
    pendientes.find((p) => p.url.endsWith('/0-0.webp')).ok(tarde)
    await esperar()
    expect(t.cargadas).not.toContain('0-0')
    expect(tarde.liberada).toBe(true)
  })
})

describe('las teselas del destino primero (#663)', () => {
  const laminas = { ancho: 30720, alto: 30720, tesela: 3072, cols: 10, rows: 10 }
  const centroDe = (i, j) => [i * 3072 + 2000, j * 3072 + 2000] // su bloque: (i, j) y las de la derecha y abajo
  function montar() {
    const pedidos = []
    const cargar = (url, señal) => new Promise((ok, mal) => {
      pedidos.push({ nombre: /f\/(.+)\.webp/.exec(url)[1], señal, ok, mal })
      señal.addEventListener('abort', () => mal(new DOMException('cortado', 'AbortError')))
    })
    const U = {
      uFino: { value: Array(4).fill('respaldo') }, uFinoOn: { value: [0, 0, 0, 0] },
      uFinoRect: { value: Array.from({ length: 4 }, () => ({ fromArray() {} })) },
    }
    const t = crearTeselasFinas({ laminas, cargar, U, pedirCuadro: () => {}, respaldo: () => 'respaldo' })
    const mirar = (ahora, destino) => t.update(...centroDe(...ahora), true, { px: centroDe(...destino)[0], py: centroDe(...destino)[1], activo: true })
    return { t, U, pedidos, mirar, nombres: () => pedidos.map((p) => p.nombre), vivos: () => pedidos.filter((p) => !p.señal.aborted).map((p) => p.nombre) }
  }
  const esperar = () => new Promise((r) => setTimeout(r, 0))
  const textura = () => ({ liberada: false, dispose() { this.liberada = true } })

  test('en un vuelo pide solo las del destino, no las del camino', () => {
    const { mirar, nombres } = montar()
    for (let i = 0; i <= 6; i++) mirar([i, 0], [6, 0])
    expect(nombres()).toEqual(['6-0', '7-0', '6-1', '7-1'])
  })

  test('mientras vuela, muestra las que ya tiene donde está la vista', async () => {
    const { U, pedidos, mirar } = montar()
    mirar([0, 0], [0, 0])
    const suyas = pedidos.map((p) => { const t = textura(); p.ok(t); return t })
    await esperar()
    mirar([0, 0], [6, 0])
    expect(U.uFinoOn.value).toEqual([1, 1, 1, 1])
    expect(U.uFino.value).toEqual(suyas)
  })

  test('si el destino cambia, corta las pedidas que quedaron lejos y las vuelve a pedir si hacen falta', async () => {
    const { t, pedidos, mirar, vivos, nombres } = montar()
    mirar([0, 0], [0, 0])
    mirar([0, 0], [6, 0])
    expect(vivos()).toEqual(['6-0', '7-0', '6-1', '7-1'])
    await esperar()
    expect(t.cargadas).toEqual(['6-0', '7-0', '6-1', '7-1'])
    mirar([0, 0], [0, 0])
    expect(nombres().filter((n) => n === '0-0')).toHaveLength(2)
    expect(pedidos).toHaveLength(12)
  })

  test('ir y venir por el borde de un bloque no corta nada: las vecinas siguen en camino', () => {
    const { t, pedidos, vivos } = montar()
    // el bloque cambia a mitad de la tesela 2: a un lado, la 1 y la 2; al otro, la 2 y la 3
    for (const px of [2.6, 2.4, 2.6, 2.4].map((k) => k * 3072)) t.update(px, 2000, true)
    expect(vivos()).toHaveLength(pedidos.length)
    expect(pedidos).toHaveLength(6)
  })

  test('las que ya llegaron no se cortan ni se liberan por estar lejos: siguen en el caché', async () => {
    const { t, pedidos, mirar } = montar()
    mirar([0, 0], [0, 0])
    const suyas = pedidos.map((p) => { const x = textura(); p.ok(x); return x })
    await esperar()
    mirar([6, 0], [6, 0])
    expect(suyas.some((x) => x.liberada)).toBe(false)
    expect(t.cargadas).toContain('0-0')
  })

  test('si el destino queda lejos del suelo, no pide nada y corta lo que venía', () => {
    const { t, pedidos, vivos } = montar()
    t.update(...centroDe(0, 0), true)
    expect(pedidos).toHaveLength(4)
    t.update(...centroDe(0, 0), true, { px: 2000, py: 2000, activo: false })
    expect(vivos()).toEqual([])
    expect(pedidos).toHaveLength(4)
  })
})

test('el mapa fino se conserva cuando la tinta o la hoja de 1936 aportan al suelo', () => {
  const vista = { color: 1, planos: false, transicion: false }
  for (const epoca of [1, 2, 3, 4, 6]) {
    expect(mostrarDetalleDelPlano({ ...vista, epoca })).toBe(false)
    for (const cambio of [{ color: 0 }, { color: 0.99 }, { planos: true }, { transicion: true }]) {
      expect(mostrarDetalleDelPlano({ ...vista, epoca, ...cambio })).toBe(true)
    }
  }
  expect(mostrarDetalleDelPlano({ ...vista, epoca: 5 })).toBe(true)
})
