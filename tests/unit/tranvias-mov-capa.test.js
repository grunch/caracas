import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { BoxGeometry, PerspectiveCamera } from 'three'
import { crearDetalle } from '../../src/tranvias-mov/detalle.js'
import { crearCapaTranvias, MARCOS_TRANVIAS } from '../../src/tranvias-mov/capa.js'
import { planDeViaje, estadoQuieto } from '../../src/tranvias-mov/movimiento.js'
import { rutasConTranvia } from '../../src/tranvias-mov/servicio.js'
import { crearCoords } from '../../src/coords.js'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'
import { tranviasAPie } from '../../src/tranvias-mov/puerta.js'
import { MARCO_TRANVIAS } from '../../src/hitos/datos/tranvias.js'

const SRC = fileURLToPath(new URL('../../src/', import.meta.url))
const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
const [E1843, E1889, E1911, E1936] = [2, 3, 4, 5]

const abierto = () => ({ Coche: new BoxGeometry(), Frente: new BoxGeometry() })
function capa(opciones = {}) {
  const pedidos = []
  let t = opciones.t ?? 500
  const c = crearCapaTranvias({
    coords, suelo: () => 0, pedirCuadro: (n) => pedidos.push(n), reloj: () => t, detalle: crearDetalle({ cargar: opciones.cargar ?? (async () => abierto()) }), ...opciones,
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

  test('a mitad del cambio de punta se sigue dibujando el coche, aunque el tiro no se vea', () => {
    for (const epoca of [E1889, E1911]) {
      const ruta = rutasConTranvia(epoca)[0]
      const plan = planDeViaje(ruta)
      const fase = plan.fases.find((f) => f.fase === 'estacion')
      const puestos = []
      const detalle = { ...crearDetalle({ cargar: async () => abierto() }), poner: (p) => { puestos.push(p); return 'cerca' } }
      const { c } = capa({ detalle })
      c.actualizar({ camara: camara({ alCielo: true }), epoca })
      c.fijar(ruta.id, fase.t0 + fase.duracion / 2)
      c.actualizar({ camara: camara({ alCielo: true }), epoca }) // el instante fijado vale desde el cuadro siguiente
      const { x, z } = c.estado().tranvias.find((t) => t.ruta === ruta.id).vehiculos.at(-1)
      puestos.length = 0
      c.actualizar({ camara: camara({ x, z }), epoca })
      const suyo = puestos.find((p) => p.ruta === ruta.id)
      expect(suyo, `época ${epoca}`).toBeTruthy()
      expect([suyo.opacidad, suyo.frente]).toEqual([1, 0])
    }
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

  test('no se ofrece subir hasta que bajó el coche con asientos', async () => {
    let llega
    const { c } = capa({ cargar: () => new Promise((ok) => { llega = ok }) })
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    const v = c.estado().tranvias.find((t) => t.vehiculos[0].opacidad > 0.95).vehiculos[0]
    expect(tranviasAPie().coches(v)).toEqual([])
    expect(llega, 'quien se acerca lo pide, aunque esté de espaldas').toBeTypeOf('function')
    llega(abierto())
    await new Promise((ok) => setTimeout(ok))
    expect(tranviasAPie().coches(v)).toHaveLength(1)
  })

  test('quien camina lo llama: viene, para junto a él y, a bordo, el coche y la vista usan la misma hora', async () => {
    const { c, avanzar } = capa()
    const ruta = rutasConTranvia(E1911)[0]
    const cuadro = () => c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    cuadro()
    const [px, py] = ruta.puntos[Math.floor(ruta.puntos.length / 2)]
    const yo = coords.aMundo(px, py)
    const a = tranviasAPie()
    const via = a.viaCerca(yo)
    expect(via.dist).toBeLessThan(0.1)
    expect(via.falta).toBe(null)
    a.llamar(yo)
    expect(a.viaCerca(yo).falta).toBeGreaterThan(1)
    await new Promise((ok) => setTimeout(ok))
    for (let k = 0; k < 40 * 20; k++) { avanzar(1 / 20); cuadro() }
    const coche = a.coches(yo).find((x) => x.ruta === via.ruta)
    expect(Math.hypot(coche.marco.x - yo.x, coche.marco.z - yo.z)).toBeLessThan(0.3)
    a.llevar(via.ruta)
    for (let k = 0; k < 15 * 20; k++) { avanzar(1 / 20); cuadro() }
    avanzar(1 / 20)
    const marco = a.marcoDe(via.ruta)
    avanzar(0.004)
    cuadro()
    const v = c.estado().tranvias.find((t) => t.ruta === via.ruta).vehiculos[0]
    expect(v.x).toBeCloseTo(marco.x, 9)
    expect(Math.hypot(marco.x - yo.x, marco.z - yo.z)).toBeGreaterThan(5)
  })

  const aMitadDe = (ruta) => coords.aMundo(...ruta.puntos[Math.floor(ruta.puntos.length / 2)])

  test('el que viene llega aunque no se lo mire: la capa sigue pidiendo cuadros hasta que para y se va', () => {
    const { c, avanzar } = capa()
    const yo = aMitadDe(rutasConTranvia(E1911)[0])
    const cuadro = () => c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    for (let k = 0; k < 4; k++) { cuadro(); avanzar(1 / 20) }
    expect(cuadro()).toBe(false)
    tranviasAPie().llamar(yo)
    let cuadros = 0
    while (cuadro() && cuadros < 90 * 20) { avanzar(1 / 20); cuadros++ }
    expect(cuadros).toBeGreaterThan(30 * 20) // viene y espera
    expect(cuadros).toBeLessThan(80 * 20) // y después deja descansar
  })

  test('a bordo, lo que la pestaña estuvo oculta no corre', () => {
    const { c, avanzar } = capa()
    const ruta = rutasConTranvia(E1911)[0].id
    const cuadro = () => c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    cuadro()
    const antes = tranviasAPie().marcoDe(ruta)
    cuadro()
    tranviasAPie().llevar(ruta)
    avanzar(300)
    cuadro()
    const despues = tranviasAPie().marcoDe(ruta)
    expect(Math.hypot(despues.x - antes.x, despues.z - antes.z)).toBeLessThan(8)
  })

  test('quien se va lejos de donde lo llamó puede volver a llamarlo', () => {
    const { c } = capa()
    const ruta = rutasConTranvia(E1911)[0]
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    const yo = aMitadDe(ruta)
    tranviasAPie().llamar(yo)
    expect(tranviasAPie().viaCerca(yo).falta).not.toBe(null)
    const lejos = coords.aMundo(...ruta.puntos[Math.floor(ruta.puntos.length / 4)])
    expect(tranviasAPie().viaCerca(lejos).falta).toBe(null)
  })

  test('quieto: no se ofrece parar un coche que no se mueve', () => {
    const { c } = capa({ quieto: true })
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    expect(tranviasAPie().viaCerca(aMitadDe(rutasConTranvia(E1911)[0]))).toBe(null)
  })

  test('en 1889 (caballos) no se ofrece subir', () => {
    const { c } = capa()
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1889 })
    expect(tranviasAPie().viaCerca({ x: 0, z: 0 })).toBe(null)
    expect(tranviasAPie().coches({ x: 0, z: 0 }, 1e5)).toEqual([])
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
