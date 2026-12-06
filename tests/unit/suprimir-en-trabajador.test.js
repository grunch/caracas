/**
 * La supresión de techos bajo los hitos (src/hitos/suprimir.js) se hace en los workers de casas (#422, C1b): cada uno
 * suprime las casas que recibe antes de levantarlas y le devuelve a la página la vida que les quedó. Lo que se ve y lo
 * que choca tiene que salir idéntico a cuando la página suprimía el pak entero antes de repartirlo.
 */
import { describe, it, expect, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { pedirCiudad } from '../../src/ciudad-pedido.js'
import { partesDeCiudad, atenderPedido } from '../../src/ciudad-partes.js'
import { suprimirTechos } from '../../src/hitos/suprimir.js'
import { decodificarPak } from '../../src/pak.js'
import { plano, aPixel, ciudadDePrueba } from './ciudad-de-prueba.js'

const datos = ciudadDePrueba()
const rect = (x0, z0, x1, z1) => [aPixel(x0, z0), aPixel(x1, z0), aPixel(x1, z1), aPixel(x0, z1)]
// zonas que cruzan bordes de baldosa (x = 0, x = 512 m), una de solar completo, una cóncava y una que no pisa nada
const zonas = [
  { poligono: rect(-12, -30, 12, 5), desde: 1, hasta: 0 },
  { poligono: rect(505, -20, 530, 10), desde: 0, hasta: 4, solarCompleto: true },
  { poligono: [aPixel(-20, 490), aPixel(20, 490), aPixel(20, 500), aPixel(-10, 500), aPixel(-10, 530), aPixel(-20, 530)], desde: 2, hasta: 5, poligonoConcavo: true },
  { poligono: rect(3000, 3000, 3010, 3010), desde: 0, hasta: 0 },
]
const suprimida = suprimirTechos(datos, zonas)

const sinCeder = () => Promise.resolve()
function trabajadorFalso(conducta) {
  const t = { terminado: false, terminate() { t.terminado = true }, postMessage(pedido) { t.pedido = pedido; queueMicrotask(() => conducta(t, pedido)) } }
  return t
}
const trabajadorQueAtiende = () => trabajadorFalso((t, pedido) => atenderPedido(pedido, (m) => t.terminado || t.onmessage({ data: m })))

/** Lo que llega a la página, por baldosa y pase. */
const porClave = (baldosas) => new Map(baldosas.map((b) => [`${b.id}|${b.pase}`, b]))
function igualesBaldosaPorBaldosa(a, b) {
  expect([...b.keys()].sort()).toEqual([...a.keys()].sort())
  for (const [clave, baldosa] of a) {
    const otra = b.get(clave)
    expect(otra.tramos, clave).toEqual(baldosa.tramos)
    expect(otra.paquete.indices, clave).toEqual(baldosa.paquete.indices)
    expect(otra.paquete.esfera, clave).toEqual(baldosa.paquete.esfera)
    for (const [nombre, arreglo] of Object.entries(baldosa.paquete.atributos)) expect(otra.paquete.atributos[nombre], `${clave} ${nombre}`).toEqual(arreglo)
  }
}

/** Como antes: la página suprime el pak entero y después lo reparte. */
async function antes(d, zs, opciones) {
  const llegadas = []
  await pedirCiudad({ ...opciones, datos: { ...d, vida: suprimirTechos(d, zs) }, plano: opciones.plano ?? plano, alLlegar: (b) => llegadas.push(b), ceder: sinCeder })
  return porClave(llegadas)
}
/** Ahora: la página manda las zonas y cada worker suprime lo suyo. */
async function ahora(d, zs, opciones) {
  const llegadas = []
  const alSuprimir = vi.fn()
  const fin = await pedirCiudad({ ...opciones, datos: d, zonas: zs, plano: opciones.plano ?? plano, alLlegar: (b) => llegadas.push(b), alSuprimir, ceder: sinCeder })
  return { baldosas: porClave(llegadas), alSuprimir, fin }
}

describe('la supresión de techos, en los workers de casas', { timeout: 60_000 }, () => {
  it('la ciudad de prueba tiene casas suprimidas, también de las que están en el borde de una baldosa (si no, el test no prueba nada)', () => {
    const cambiadas = [...suprimida].filter((v, k) => v !== datos.vida[k]).length
    expect(cambiadas).toBeGreaterThan(5)
  })

  it('partesDeCiudad con zonas: primero la vida suprimida, después las mismas baldosas que con el pak ya suprimido', () => {
    const [primero, ...resto] = [...partesDeCiudad({ datos, plano, primera: 1, zonas })]
    expect(primero.vida).toEqual(suprimida)
    const viejas = [...partesDeCiudad({ datos: { ...datos, vida: suprimida }, plano, primera: 1 })]
    igualesBaldosaPorBaldosa(porClave(viejas.filter((m) => m.baldosa).map((m) => m.baldosa)), porClave(resto.filter((m) => m.baldosa).map((m) => m.baldosa)))
    expect(resto.filter((m) => m.finDePase !== undefined)).toHaveLength(2)
  })

  it('no toca la vida que recibe (la página la sigue usando)', () => {
    const copia = Uint32Array.from(datos.vida)
    for (const _ of partesDeCiudad({ datos, plano, zonas })); // eslint-disable-line no-unused-vars
    expect(datos.vida).toEqual(copia)
  })

  it('sin zonas, ningún mensaje de vida (como antes)', () => {
    expect([...partesDeCiudad({ datos, plano })].some((m) => m.vida)).toBe(false)
  })

  for (const cuantos of [1, 2, 4]) {
    it(`entre ${cuantos} worker(s): la misma geometría y la misma vida que suprimiendo en la página`, async () => {
      const opciones = { primera: 1, cuantos, crearTrabajador: trabajadorQueAtiende }
      const { baldosas, alSuprimir, fin } = await ahora(datos, zonas, opciones)
      igualesBaldosaPorBaldosa(await antes(datos, zonas, opciones), baldosas)
      expect(alSuprimir).toHaveBeenCalledTimes(1)
      expect(alSuprimir.mock.calls[0][0]).toEqual(suprimida)
      expect(fin.vida).toEqual(suprimida)
    })
  }

  it('una casa sin huella (dos vértices) dentro de una zona queda suprimida igual con uno o varios workers, y sin ellos', async () => {
    // no se levanta, pero choca al caminar si queda en pie (src/a-pie.js): su vida tiene que ser la de suprimirTechos
    const zs = [...zonas, { poligono: rect(-910, -10, -880, 10), desde: 1, hasta: 0 }]
    const esperada = suprimirTechos(datos, zs)
    const t = datos.techos.length / 4 - 1
    expect(datos.techos[t * 4 + 1]).toBe(2)
    expect(esperada[t]).not.toBe(datos.vida[t]) // si la zona no la suprime, el test no prueba nada
    for (const cuantos of [1, 2, 4]) {
      const { alSuprimir } = await ahora(datos, zs, { cuantos, crearTrabajador: trabajadorQueAtiende })
      expect(alSuprimir.mock.calls[0][0][t], `${cuantos} worker(s)`).toBe(esperada[t])
    }
    const { alSuprimir } = await ahora(datos, zs, { cuantos: 3 })
    expect(alSuprimir.mock.calls[0][0][t], 'sin workers').toBe(esperada[t])
  })

  it('sin workers (todo en la página), igual', async () => {
    const { baldosas, alSuprimir } = await ahora(datos, zonas, { primera: 1, cuantos: 3 })
    igualesBaldosaPorBaldosa(await antes(datos, zonas, { primera: 1, cuantos: 3 }), baldosas)
    expect(alSuprimir.mock.calls[0][0]).toEqual(suprimida)
  })

  it('si no llega el módulo que reparte (cada worker con el pak entero), igual', async () => {
    const opciones = { cuantos: 3, crearTrabajador: trabajadorQueAtiende, avisar: () => {}, cargarReparto: () => Promise.reject(new Error('sin red')) }
    const { baldosas, alSuprimir } = await ahora(datos, zonas, opciones)
    igualesBaldosaPorBaldosa(await antes(datos, zonas, opciones), baldosas)
    expect(alSuprimir).toHaveBeenCalledTimes(1)
    expect(alSuprimir.mock.calls[0][0]).toEqual(suprimida)
  })

  it('si un worker se cae después de mandar la vida, su parte se rehace en la página y la vida se avisa una sola vez', async () => {
    let n = 0
    const crearTrabajador = () => (n++ === 0 ? trabajadorQueAtiende() : trabajadorFalso((t, pedido) => {
      const [vida] = [...partesDeCiudad(pedido)]
      t.onmessage({ data: vida })
      t.onerror({})
    }))
    const { baldosas, alSuprimir } = await ahora(datos, zonas, { cuantos: 2, crearTrabajador, avisar: () => {} })
    igualesBaldosaPorBaldosa(await antes(datos, zonas, { cuantos: 2, crearTrabajador: trabajadorQueAtiende }), baldosas)
    expect(alSuprimir).toHaveBeenCalledTimes(1)
    expect(alSuprimir.mock.calls[0][0]).toEqual(suprimida)
  })

  it('con workers, la página no carga lo que levanta y suprime las casas; sin ellos, sí (llega aparte)', async () => {
    const cargarPartes = vi.fn(() => import('../../src/ciudad-partes.js'))
    await pedirCiudad({ datos, zonas, plano, cuantos: 2, crearTrabajador: trabajadorQueAtiende, alLlegar() {}, cargarPartes, ceder: sinCeder })
    expect(cargarPartes).not.toHaveBeenCalled()
    await pedirCiudad({ datos, zonas, plano, cuantos: 2, alLlegar() {}, cargarPartes, ceder: sinCeder })
    expect(cargarPartes).toHaveBeenCalled()
  })

  it('si no llega lo que levanta las casas en la página, falla (no hay con qué levantarlas)', async () => {
    const cargarPartes = () => Promise.reject(new Error('sin red'))
    await expect(pedirCiudad({ datos, zonas, plano, alLlegar() {}, cargarPartes, ceder: sinCeder })).rejects.toThrow('sin red')
  })

  it('la ciudad de demostración (sin vida): la vida suprimida parte de cero, como suprimirTechos', async () => {
    const { vertices, techos } = datos
    const { alSuprimir } = await ahora({ vertices, techos }, zonas, { cuantos: 2, crearTrabajador: trabajadorQueAtiende })
    expect(alSuprimir.mock.calls[0][0]).toEqual(suprimirTechos({ vertices, techos }, zonas))
  })

  it('sin zonas, pedirCiudad no avisa vida y termina sin ella', async () => {
    const alSuprimir = vi.fn()
    const fin = await pedirCiudad({ datos, plano, cuantos: 2, crearTrabajador: trabajadorQueAtiende, alLlegar() {}, alSuprimir, ceder: sinCeder })
    expect(alSuprimir).not.toHaveBeenCalled()
    expect(fin.vida).toBeUndefined()
  })
})

// Con el pak de verdad (el del release datos-* más nuevo, `npm run datos:bajar`) y las huellas de los hitos de verdad:
// la vida y cada baldosa idénticas a las de la página. Sin los datos (el CI de JS no los baja), se salta.
const PAK = 'public/datos/ciudad.pak'
const TIPOS = { vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, marcos: Float32Array, alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array }
describe.skipIf(!existsSync(PAK))('con el pak de verdad', { timeout: 600_000 }, () => {
  it('entre 4 workers: la misma vida suprimida y la misma geometría, baldosa por baldosa', async () => {
    const crudo = gunzipSync(readFileSync(PAK))
    const real = decodificarPak(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength), TIPOS)
    const planoReal = JSON.parse(readFileSync('public/datos/ciudad.json', 'utf8')).plano
    const { HITOS_CON_HUELLAS } = await import('../../src/hitos/huellas.js')
    const { zonasDeSupresion } = await import('../../src/hitos/suprimir.js')
    const zonasReales = zonasDeSupresion(HITOS_CON_HUELLAS)
    const esperada = suprimirTechos(real, zonasReales)
    expect([...esperada].filter((v, k) => v !== real.vida[k]).length).toBeGreaterThan(100)
    const opciones = { plano: planoReal, primera: 1, cuantos: 4, crearTrabajador: trabajadorQueAtiende }
    const { baldosas, alSuprimir } = await ahora(real, zonasReales, opciones)
    expect(alSuprimir.mock.calls[0][0]).toEqual(esperada)
    igualesBaldosaPorBaldosa(await antes(real, zonasReales, opciones), baldosas)
  })
})
