import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PerspectiveCamera } from 'three'
import { crearCapaTranvias, MARCOS_TRANVIAS } from '../../src/tranvias-mov/capa.js'
import { planDeViaje, estadoQuieto } from '../../src/tranvias-mov/movimiento.js'
import { rutasConTranvia } from '../../src/tranvias-mov/servicio.js'
import { crearCoords } from '../../src/coords.js'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'
import { MARCO_TRANVIAS } from '../../src/hitos/datos/tranvias.js'

const SRC = fileURLToPath(new URL('../../src/', import.meta.url))
const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
const [E1843, E1889, E1911, E1936] = [2, 3, 4, 5]

function capa(opciones = {}) {
  const pedidos = []
  let t = opciones.t ?? 500
  const c = crearCapaTranvias({
    coords, suelo: () => 0, pedirCuadro: (n) => pedidos.push(n), reloj: () => t, ...opciones,
  })
  return { c, pedidos, avanzar: (dt) => { t += dt } }
}

function camara({ x = 0, z = 0, alto = 150, alCielo = false } = {}) {
  const cam = new PerspectiveCamera(35, 1.6, 5, 60000)
  cam.position.set(x, alCielo ? 50000 : alto, z)
  cam.lookAt(x, alCielo ? 100000 : 0, z + (alCielo ? 0 : 0.01))
  return cam
}

describe('capa de tranvías (#735)', () => {
  test('aparecen en 1889 y 1911 y desaparecen en 1843 y 1936', () => {
    const { c } = capa({ quieto: true })
    const cuenta = (epoca) => {
      c.actualizar({ camara: camara({ alCielo: true }), epoca })
      return c.estado().tranvias.length
    }
    expect(cuenta(E1889)).toBe(rutasConTranvia(E1889).length)
    expect(c.estado().tranvias.every((t) => t.traccion === 'animal')).toBe(true)
    expect(cuenta(E1911)).toBe(rutasConTranvia(E1911).length)
    expect(c.estado().tranvias.every((t) => t.traccion === 'electrico')).toBe(true)
    expect(cuenta(E1843)).toBe(0)
    expect(cuenta(E1936)).toBe(0)
  })

  test('con reducirMovimiento o minimo no hay coches', () => {
    const { c } = capa({ quieto: true, reducirMovimiento: () => true })
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    expect(c.estado().activo).toBe(false)
    expect(c.estado().tranvias).toEqual([])
    const { c: c2 } = capa({ quieto: true, minimo: true })
    c2.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    expect(c2.estado().activo).toBe(false)
  })

  test('quieto: la pose no cambia con el reloj', () => {
    const { c, avanzar } = capa({ quieto: true })
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    const antes = c.estado().tranvias.map((t) => t.vehiculos[0])
    avanzar(30)
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    expect(c.estado().tranvias.map((t) => t.vehiculos[0])).toEqual(antes)
  })

  test('con un coche a la vista pide cuadros', () => {
    const ruta = rutasConTranvia(E1911)[0]
    const plan = planDeViaje(ruta)
    const { c, pedidos, avanzar } = capa({ t: plan.tQuieto })
    const v = estadoQuieto(plan).vehiculos[0]
    const { x, z } = coords.aMundo(v.x, v.y)
    for (let k = 0; k < 5; k++) { c.actualizar({ camara: camara({ x, z }), epoca: E1911 }); avanzar(1 / 60) }
    expect(pedidos.length).toBeGreaterThan(0)
    expect(c.estado().tranvias.find((t) => t.ruta === ruta.id).enVista).toBe(true)
  })

  test('MARCOS_TRANVIAS coinciden con el marco de las vías', () => {
    for (const m of MARCOS_TRANVIAS) {
      expect(m.x).toBe(MARCO_TRANVIAS.x)
      expect(m.y).toBe(MARCO_TRANVIAS.y)
    }
  })

  test('no entra en el JS de entrada', () => {
    const leer = (ruta) => readFileSync(ruta, 'utf8')
    const hojas = [`${SRC}hitos/livianos.js`]
    const entrada = alcanzables(`${SRC}main.js`, leer, { hojas })
    expect(['capa.js', 'modelos.js', 'movimiento.js'].filter((r) => entrada.has(`${SRC}tranvias-mov/${r}`))).toEqual([])
    expect(leer(`${SRC}main.js`)).toMatch(/import\('\.\/tranvias-mov\/capa\.js'\)/)
  })
})
