import { describe, test, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { MeshBasicMaterial } from 'three'
import { levantarCentro } from '../../src/centro-pedido.js'
import { pedirCiudad } from '../../src/ciudad-pedido.js'
import { atenderPedido, partesDeCiudad } from '../../src/ciudad-partes.js'
import { crearCasas } from '../../src/casas.js'
import { empacarTecho } from '../../src/ciudad.js'
import { BALDOSAS_DEL_CENTRO } from '../../src/ciudad-centro.js'

const plano = { ancho: 8000, alto: 8000, metro: 0.5, plaza: [4000, 4000] }
const casa = (x, z) => [x, z, x + 10, z, x + 10, z + 24, x, z + 24].map((m) => m / plano.metro + 4000)
// dos casas junto a la plaza (baldosas 0,0 y -1,-1), una en el margen (baldosa 1,0) y una a 1,5 km
const datos = {
  vertices: new Float32Array([...casa(20, 20), ...casa(-60, -80), ...casa(530, 20), ...casa(1500, 40)]),
  techos: new Uint32Array([0, 1, 2, 3].flatMap((k) => [k * 4, 4, empacarTecho({ pisos: 1, estilo: 0 }), 5 + k])),
  vida: new Uint32Array([1, 1, 1, 1]),
}
const baldosasDe = (pedido) => [...partesDeCiudad({ datos, plano, ...pedido })].filter((m) => m.baldosa).map((m) => m.baldosa)

describe('levantarCentro: el pak chico primero, si está y si todavía sirve (#614, fase 3.2)', () => {
  test('con el pak del centro, lo levanta y dice que sí', async () => {
    // Arrange
    const levantar = vi.fn(async () => {})

    // Act
    const hecho = await levantarCentro({ cargarCentro: async () => datos, yaEstaLaEntera: () => false, levantar })

    // Assert
    expect(hecho).toBe(true)
    expect(levantar).toHaveBeenCalledWith(datos)
  })

  test('un release sin pak del centro (404, o el index.html que da Vite por lo que no existe) no levanta nada ni falla', async () => {
    const levantar = vi.fn()
    const hecho = await levantarCentro({ cargarCentro: async () => { throw new Error('datos/ciudad-centro.pak: 404') }, yaEstaLaEntera: () => false, levantar })
    expect(hecho).toBe(false)
    expect(levantar).not.toHaveBeenCalled()
  })

  test('si el pak entero llegó antes (red rápida, o ya estaba guardado), el centro no se levanta dos veces', async () => {
    const levantar = vi.fn()
    expect(await levantarCentro({ cargarCentro: async () => datos, yaEstaLaEntera: () => true, levantar })).toBe(false)
    expect(levantar).not.toHaveBeenCalled()
  })

  test('si levantarlo falla, avisa y sigue: la ciudad entera llega igual', async () => {
    const avisar = vi.fn()
    const hecho = await levantarCentro({ cargarCentro: async () => datos, yaEstaLaEntera: () => false, levantar: async () => { throw new Error('se cayó') }, avisar })
    expect(hecho).toBe(false)
    expect(avisar).toHaveBeenCalledWith(expect.stringContaining('se cayó'))
  })
})

describe('solo las baldosas pedidas', () => {
  test('partesDeCiudad con `soloBaldosas` levanta esas y usa las demás casas solo de vecinas', () => {
    // Act
    const ids = new Set(baldosasDe({ primera: 1, soloBaldosas: BALDOSAS_DEL_CENTRO }).map((b) => b.id))

    // Assert
    expect([...ids].sort()).toEqual(['-1,-1', '0,0'])
    expect(new Set(baldosasDe({ primera: 1 }).map((b) => b.id)).size).toBe(4)
  })

  test('las baldosas pedidas salen iguales que al levantar todo', () => {
    const todas = baldosasDe({ primera: 1 }).find((b) => b.id === '0,0' && b.pase === 0)
    const solas = baldosasDe({ primera: 1, soloBaldosas: ['0,0'] }).find((b) => b.pase === 0)
    expect([...solas.paquete.atributos.position]).toEqual([...todas.paquete.atributos.position])
  })

  test('pedirCiudad le pasa `soloBaldosas` a quien levanta', async () => {
    // Arrange
    const llegadas = []

    // Act
    await pedirCiudad({ datos, plano, primera: 1, soloBaldosas: ['0,0'], alLlegar: (b) => llegadas.push(b.id), ceder: async () => {} })

    // Assert
    expect(new Set(llegadas)).toEqual(new Set(['0,0']))
  })
})

describe('la ciudad entera no repite lo que ya levantó el centro (#663)', () => {
  const claves = (baldosas) => baldosas.map((b) => `${b.id}|${b.pase}`).sort()
  // cada casa, en las dos épocas de los pases: así las baldosas del centro tienen algo que levantar en ambos
  const enDosPases = { ...datos, vida: new Uint32Array([1, 2, 1, 2]) }
  const todo = (pedido) => [...partesDeCiudad({ datos: enDosPases, plano, primera: 1, ...pedido })]
  const levantadas = (pedido) => todo(pedido).filter((m) => m.baldosa).map((m) => m.baldosa)

  test('partesDeCiudad con `salvo` omite solo esos pares de baldosa y pase', () => {
    // Arrange
    const completas = claves(levantadas({}))
    const [omitida] = completas

    // Act
    const quedan = claves(levantadas({ salvo: [omitida] }))

    // Assert
    expect(quedan).toEqual(completas.filter((c) => c !== omitida))
  })

  test('las demás salen idénticas: las casas omitidas siguen siendo vecinas', () => {
    const antes = levantadas({})
    const salvo = [`${antes[0].id}|${antes[0].pase}`]
    const despues = levantadas({ salvo })
    for (const b of despues) {
      const a = antes.find((x) => x.id === b.id && x.pase === b.pase)
      expect(b.tramos).toEqual(a.tramos)
      for (const [k, v] of Object.entries(b.paquete.atributos)) expect([...v]).toEqual([...a.paquete.atributos[k]])
    }
  })

  test('aunque se omita todo, avisa el fin de cada pase y la vida de todas las casas', () => {
    const mensajes = todo({ zonas: [], salvo: claves(levantadas({})) })
    expect(mensajes.filter((m) => m.baldosa)).toEqual([])
    expect(mensajes.filter((m) => m.finDePase !== undefined).map((m) => m.finDePase)).toEqual([0, 1])
    expect(mensajes[0].vida).toHaveLength(4)
  })

  test.each([1, 2])('pedirCiudad pregunta qué está ya al mandar cada parte (%i workers)', async (cuantos) => {
    // Arrange
    const completas = claves(levantadas({}))
    const puestas = [completas[0]]
    const pedidos = []
    const crearTrabajador = () => ({
      terminate() {},
      postMessage(pedido) {
        pedidos.push(pedido)
        queueMicrotask(() => atenderPedido(pedido, (m) => this.onmessage({ data: m })))
        // el centro sigue llegando mientras se arman las demás partes
        if (pedidos.length === 1) puestas.push(completas[1])
      },
    })
    const llegadas = []

    // Act
    await pedirCiudad({ datos: enDosPases, plano, primera: 1, cuantos, crearTrabajador, yaEstan: () => [...puestas], alLlegar: (b) => llegadas.push(b), ceder: async () => {} })

    // Assert
    expect(pedidos[0].salvo).toEqual([completas[0]])
    if (cuantos === 2) expect(pedidos[1].salvo).toEqual(completas.slice(0, 2))
    expect(claves(llegadas)).not.toContain(completas[0])
  })
})

describe('las casas saben qué baldosas ya tienen', () => {
  test('`tiene(id, pase)`: para no agregar dos veces la que ya llegó con el centro', () => {
    // Arrange
    const casas = crearCasas({ material: new MeshBasicMaterial(), materialDeSombra: new MeshBasicMaterial() })
    const [primera] = baldosasDe({ primera: 1 })

    // Act
    casas.agregar(primera)

    // Assert
    expect(casas.tiene(primera.id, primera.pase)).toBe(true)
    expect(casas.tiene(primera.id, 1 - primera.pase)).toBe(false)
    expect(casas.tiene('9,9', 0)).toBe(false)
    expect(casas.claves).toEqual([`${primera.id}|${primera.pase}`])
  })
})

describe('el pedido temprano de index.html', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')

  test('pide el pak del centro ya, con prioridad', () => {
    expect(html).toMatch(/fetch\('datos\/ciudad-centro\.pak', \{ priority: 'high', signal: corteDelCentro\.signal \}\)/)
  })

  test('el pak entero sale cuando el del centro terminó o falló, no a la vez', () => {
    expect(html).toMatch(/temprano\('datos\/ciudad\.pak', centro\.then\(/)
    expect(html).not.toMatch(/for \(const url of \[[^\]]*'datos\/ciudad\.pak'/)
  })
})
