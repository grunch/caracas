// La capa de los trenes (#554, T82.TREN.4): src/trenes/capa.js. Crea los trenes de la época (rutasConTren), los
// mueve con src/trenes/movimiento.js y solo pide cuadros con algún tren a la vista y la pestaña visible.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PerspectiveCamera, Vector3 } from 'three'
import { crearCapaTrenes } from '../../src/trenes/capa.js'
import { planDeViaje, estadoEn, estadoQuieto, TRENES } from '../../src/trenes/movimiento.js'
import { RUTAS } from '../../src/trenes/rutas.js'
import { rutasConTren } from '../../src/trenes/servicio.js'
import { crearCoords } from '../../src/coords.js'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'

const SRC = fileURLToPath(new URL('../../src/', import.meta.url))
// el marco del sitio: medio metro por píxel, la plaza en (8968,2, 6839) (public/datos/ciudad.json)
const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
const [E1843, E1889, E1911, E1936] = [2, 3, 4, 5]

/** Una capa con reloj de mentira y un contador de pedidos de cuadros. */
function capa(opciones = {}) {
  const pedidos = []
  let t = opciones.t ?? 500
  const c = crearCapaTrenes({
    coords, suelo: () => 0, pedirCuadro: (n) => pedidos.push(n), reloj: () => t, ...opciones,
  })
  return { c, pedidos, avanzar: (dt) => { t += dt } }
}

/** Una cámara a `alto` metros sobre (x, z), mirando hacia abajo; o lejos de la hoja, mirando al cielo. */
function camara({ x = 0, z = 0, alto = 150, alCielo = false } = {}) {
  const cam = new PerspectiveCamera(35, 1.6, 5, 60000)
  cam.position.set(x, alCielo ? 50000 : alto, z)
  cam.lookAt(x, alCielo ? 100000 : 0, z + (alCielo ? 0 : 0.01))
  return cam
}

describe('qué trenes hay en cada época', () => {
  test('1911 tiene tres; 1889, dos; 1843, ninguno: los de rutasConTren', () => {
    // Arrange
    const { c } = capa({ quieto: true })
    const cuenta = (epoca) => { c.actualizar({ camara: camara({ alCielo: true }), epoca }); return c.estado().trenes.length }

    // Act / Assert
    expect(cuenta(E1911)).toBe(3)
    expect(c.estado().trenes.map((t) => t.linea).sort()).toEqual(['central', 'gran-ferrocarril', 'la-guaira'])
    expect(cuenta(E1889)).toBe(2)
    expect(cuenta(E1843)).toBe(0)
    expect(cuenta(E1936)).toBe(rutasConTren(E1936).length)
  })

  test('cada vehículo es una instancia de la malla de su tipo; La Guaira de 1936 lleva la eléctrica', () => {
    const { c } = capa({ quieto: true })
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1936 })
    const lg = c.estado().trenes.find((t) => t.linea === 'la-guaira')
    expect(lg.traccion).toBe('electrica')
    expect(lg.vehiculos).toHaveLength(TRENES['la-guaira'].vehiculos.length)
    const mallas = c.grupo.children.flatMap((g) => g.children)
    expect(mallas.reduce((s, m) => s + m.count, 0)).toBe(c.estado().trenes.reduce((s, t) => s + t.vehiculos.length, 0))
  })
})

describe('render bajo demanda', () => {
  test('con los trenes fuera de vista no pide ni un cuadro, aunque el reloj siga', () => {
    // Arrange
    const { c, pedidos, avanzar } = capa()
    const lejos = camara({ alCielo: true })

    // Act: un minuto de cuadros de 16 ms
    for (let k = 0; k < 3600; k++) { c.actualizar({ camara: lejos, epoca: E1911 }); avanzar(1 / 60) }

    // Assert
    expect(pedidos).toEqual([])
    expect(c.estado().cuadrosPedidos).toBe(0)
    expect(c.estado().trenes.every((t) => !t.enVista)).toBe(true)
    // y no se dibujan: fuera de vista no cuestan ni la llamada ni el vértice
    expect(c.grupo.children.every((g) => !g.visible)).toBe(true)
  })

  test('con un tren en marcha a la vista pide cuadros; si la pestaña se oculta, deja de pedir', () => {
    // Arrange: el tiempo del modo quieto del Central de 1911, en marcha y entero a la vista
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'central')
    const plan = planDeViaje(ruta)
    let visible = true
    const { c, pedidos, avanzar } = capa({ t: plan.tQuieto, pestañaVisible: () => visible })
    const v = estadoQuieto(plan).vehiculos[0]
    const { x, z } = coords.aMundo(v.x, v.y)

    // Act
    for (let k = 0; k < 10; k++) { c.actualizar({ camara: camara({ x, z }), epoca: E1911 }); avanzar(1 / 60) }
    const conPestaña = pedidos.length
    visible = false
    for (let k = 0; k < 10; k++) { c.actualizar({ camara: camara({ x, z }), epoca: E1911 }); avanzar(1 / 60) }

    // Assert
    expect(conPestaña).toBe(10)
    expect(pedidos.length).toBe(conPestaña)
    expect(c.estado().trenes.find((t) => t.linea === 'central').enVista).toBe(true)
  })

  test('en calidad mínima no hay trenes ni pide cuadros, aunque la cámara mire la vía', () => {
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'central')
    const v = estadoQuieto(planDeViaje(ruta)).vehiculos[0]
    const { x, z } = coords.aMundo(v.x, v.y)
    const { c, pedidos } = capa({ minimo: true })
    for (let k = 0; k < 10; k++) c.actualizar({ camara: camara({ x, z }), epoca: E1911 })
    expect(pedidos).toEqual([])
    expect(c.estado().trenes).toEqual([])
    expect(c.grupo.children).toEqual([])
  })

  test('con «reducir movimiento» no hay trenes; si se prende después, se van', () => {
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'central')
    const plan = planDeViaje(ruta)
    const v = estadoQuieto(plan).vehiculos[0]
    const { x, z } = coords.aMundo(v.x, v.y)
    let reducir = true
    const { c, pedidos } = capa({ t: plan.tQuieto, reducirMovimiento: () => reducir })
    c.actualizar({ camara: camara({ x, z }), epoca: E1911 })
    expect(pedidos).toEqual([])
    expect(c.grupo.visible).toBe(false)

    reducir = false
    c.actualizar({ camara: camara({ x, z }), epoca: E1911 })
    expect(c.grupo.visible).toBe(true)
    const conTrenes = pedidos.length
    expect(conTrenes).toBeGreaterThan(0)

    reducir = true
    c.actualizar({ camara: camara({ x, z }), epoca: E1911 })
    expect(c.grupo.visible).toBe(false)
    expect(pedidos.length).toBe(conTrenes + 1) // un cuadro más, para borrarlos
  })

  test('quieto (?capture, ?vitrina, ?quieto): cada tren en su estadoQuieto, y no pide cuadros por moverse', () => {
    // Arrange: la cámara sobre el Central quieto
    const { c, pedidos, avanzar } = capa({ quieto: true })
    const v = estadoQuieto(planDeViaje(rutasConTren(E1911).find((r) => r.linea === 'central'))).vehiculos[0]
    const sobre = camara(coords.aMundo(v.x, v.y))

    // Act: la primera vez pide uno (llegaron los trenes y uno se ve); después, nada
    c.actualizar({ camara: sobre, epoca: E1911 })
    const alLlegar = pedidos.length
    for (let k = 0; k < 120; k++) { avanzar(1); c.actualizar({ camara: sobre, epoca: E1911 }) }

    // Assert
    expect(alLlegar).toBe(1)
    expect(pedidos.length).toBe(alLlegar)
    for (const t of c.estado().trenes) {
      const quieto = estadoQuieto(planDeViaje(RUTAS.find((r) => r.id === t.ruta)))
      const esperado = quieto.vehiculos.map((v) => coords.aMundo(v.x, v.y))
      t.vehiculos.forEach((v, k) => {
        expect(v.x).toBeCloseTo(esperado[k].x, 6)
        expect(v.z).toBeCloseTo(esperado[k].z, 6)
      })
    }
  })
})

describe('la ciudad acostada', () => {
  test('con la ola sin pasar (uOla = 0) los trenes no se ven y no piden cuadros; al levantarse, sí', () => {
    // Arrange: el Central de 1911 a la vista, con la ciudad acostada
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'central')
    const plan = planDeViaje(ruta)
    const v = estadoQuieto(plan).vehiculos[0]
    const sobre = camara(coords.aMundo(v.x, v.y))
    const U = { uOla: { value: 0 }, uAnchoOla: { value: 400 } }
    const { c, pedidos, avanzar } = capa({ t: plan.tQuieto, U })

    // Act
    for (let k = 0; k < 10; k++) { c.actualizar({ camara: sobre, epoca: E1911 }); avanzar(1 / 60) }
    const acostada = pedidos.length
    U.uOla.value = 1e5
    c.actualizar({ camara: sobre, epoca: E1911 })

    // Assert
    expect(acostada).toBe(0)
    expect(pedidos.length).toBe(1)
  })
})

describe('un tren puesto a mano (las capturas)', () => {
  test('fijar deja el tren en ese segundo de su ciclo, pide un cuadro y no vuelve a pedir por moverse', () => {
    // Arrange: el Gran Ferrocarril de 1911 parado en Palo Grande
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'gran-ferrocarril')
    const plan = planDeViaje(ruta)
    const enPaloGrande = plan.fases.find((f) => f.fase === 'parada').t0 + 1
    const loco = estadoEn(plan, enPaloGrande).vehiculos[0]
    const sobre = camara(coords.aMundo(loco.x, loco.y))
    const { c, pedidos, avanzar } = capa()
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })

    // Act
    c.fijar(ruta.id, enPaloGrande)
    c.actualizar({ camara: sobre, epoca: E1911 })
    const alFijar = pedidos.length
    for (let k = 0; k < 30; k++) { avanzar(1); c.actualizar({ camara: sobre, epoca: E1911 }) }

    // Assert
    const gf = c.estado().trenes.find((t) => t.linea === 'gran-ferrocarril')
    expect(gf.fase).toBe('parada')
    expect(gf.vehiculos[0].x).toBeCloseTo(coords.aMundo(loco.x, loco.y).x, 6)
    expect(alFijar).toBe(1)
    expect(pedidos.length).toBe(alFijar)
  })

  test('fijar con { fase } pone el tren a la mitad de esa fase', () => {
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'gran-ferrocarril')
    const { c } = capa()
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    c.fijar(ruta.id, { fase: 'parada' })
    c.actualizar({ camara: camara({ alCielo: true }), epoca: E1911 })
    expect(c.estado().trenes.find((t) => t.linea === 'gran-ferrocarril').fase).toBe('parada')
  })
})

describe('quieto, con cambios a mano', () => {
  test('fijar(ruta, null) devuelve el tren a su estadoQuieto', () => {
    // Arrange
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'gran-ferrocarril')
    const plan = planDeViaje(ruta)
    const esperado = coords.aMundo(estadoQuieto(plan).vehiculos[0].x, estadoQuieto(plan).vehiculos[0].y)
    const { c } = capa({ quieto: true })
    const lejos = camara({ alCielo: true })
    c.actualizar({ camara: lejos, epoca: E1911 })

    // Act
    c.fijar(ruta.id, { fase: 'parada' })
    c.actualizar({ camara: lejos, epoca: E1911 })
    const fijado = c.estado().trenes.find((t) => t.ruta === ruta.id).fase
    c.fijar(ruta.id, null)
    c.actualizar({ camara: lejos, epoca: E1911 })

    // Assert
    const gf = c.estado().trenes.find((t) => t.ruta === ruta.id)
    expect(fijado).toBe('parada')
    expect(gf.fase).toBe(estadoQuieto(plan).fase)
    expect(gf.vehiculos[0].x).toBeCloseTo(esperado.x, 6)
    expect(gf.vehiculos[0].z).toBeCloseTo(esperado.z, 6)
  })

  test('al quitar «reducir movimiento» con un tren quieto a la vista, pide un cuadro para que vuelva a verse', () => {
    // Arrange: el Central quieto a la vista
    const v = estadoQuieto(planDeViaje(rutasConTren(E1911).find((r) => r.linea === 'central'))).vehiculos[0]
    const sobre = camara(coords.aMundo(v.x, v.y))
    let reducir = false
    const { c, pedidos } = capa({ quieto: true, reducirMovimiento: () => reducir })
    c.actualizar({ camara: sobre, epoca: E1911 }) // llega: un cuadro
    reducir = true
    c.actualizar({ camara: sobre, epoca: E1911 }) // se apaga: un cuadro para borrarlo
    c.actualizar({ camara: sobre, epoca: E1911 })
    const antes = pedidos.length

    // Act
    reducir = false
    c.actualizar({ camara: sobre, epoca: E1911 })
    const alVolver = pedidos.length - antes
    for (let k = 0; k < 10; k++) c.actualizar({ camara: sobre, epoca: E1911 })

    // Assert: uno al volver, y después quieto
    expect(antes).toBe(2)
    expect(alVolver).toBe(1)
    expect(pedidos.length).toBe(antes + 1)
  })
})

describe('la pose de cada vehículo', () => {
  test('apoyado en el suelo, mirando hacia donde avanza, y escondido en el túnel', () => {
    // Arrange: el Gran Ferrocarril de 1911 en un tiempo con un vehículo dentro del túnel de El Calvario
    const ruta = rutasConTren(E1911).find((r) => r.linea === 'gran-ferrocarril')
    const plan = planDeViaje(ruta)
    const t = Array.from({ length: Math.ceil(plan.periodo) }, (_, k) => k)
      .find((k) => estadoEn(plan, k).vehiculos.some((v) => !v.visible) && estadoEn(plan, k).vehiculos.some((v) => v.visible))
    const suelo = (x, z) => 900 + 0.01 * x
    const { c } = capa({ t, suelo })
    const loco = estadoEn(plan, t).vehiculos[0]
    const p = coords.aMundo(loco.x, loco.y)

    // Act: con la cámara sobre la locomotora (fuera de vista no se coloca)
    c.actualizar({ camara: camara({ x: p.x, z: p.z, alto: 1100 }), epoca: E1911 })
    const tren = c.estado().trenes.find((x) => x.linea === 'gran-ferrocarril')
    const malla = c.grupo.children.flatMap((g) => g.children).find((m) => m.name === `${ruta.id} · locomotora`)
    const esperado = estadoEn(plan, t)

    // Assert: la opacidad de cada instancia sale del estado (0 en el túnel)
    expect(t).toBeDefined()
    tren.vehiculos.forEach((v, k) => expect(v.opacidad).toBe(esperado.vehiculos[k].visible ? esperado.vehiculos[k].opacidad : 0))
    // la locomotora: su centro sobre el suelo y su eje x hacia el rumbo
    const m = malla.instanceMatrix.array
    expect(m[12]).toBeCloseTo(p.x, 4)
    expect(m[14]).toBeCloseTo(p.z, 4)
    expect(m[13]).toBeCloseTo(suelo(p.x, p.z), 1)
    expect(m[0]).toBeCloseTo(Math.cos(loco.rumbo), 3)
    expect(m[2]).toBeCloseTo(Math.sin(loco.rumbo), 3)
  })
})

/** Un blanco de eventos de mentira (la ventana) y el lienzo de 800 × 500 px. */
function ventana() {
  const oyentes = {}
  const abiertos = []
  return {
    oyentes, abiertos,
    addEventListener: (tipo, f) => { (oyentes[tipo] ??= []).push(f) },
    dispatchEvent: (ev) => { if (ev.type === 'abrirtren') abiertos.push(ev.detail); return true },
    emitir: (tipo, ev) => { for (const f of oyentes[tipo] ?? []) f({ type: tipo, ...ev }) },
  }
}
const LIENZO = { tagName: 'CANVAS', getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 500 }) }
const enPantalla = (cam, p) => {
  const v = new Vector3(p.x, p.y, p.z).project(cam)
  return { clientX: ((v.x + 1) / 2) * 800, clientY: ((1 - v.y) / 2) * 500 }
}

describe('tocar un tren (#554, T82.TREN.5)', () => {
  function sobreElCentral() {
    const toques = ventana()
    const { c } = capa({ quieto: true, toques })
    const v = estadoQuieto(planDeViaje(rutasConTren(E1911).find((r) => r.linea === 'central'))).vehiculos[0]
    const cam = camara({ ...coords.aMundo(v.x, v.y), alto: 150 })
    cam.aspect = 800 / 500
    cam.updateProjectionMatrix()
    c.actualizar({ camara: cam, epoca: E1911 })
    const central = c.estado().trenes.find((t) => t.linea === 'central')
    return { c, toques, cam, central }
  }

  test('tocar la locomotora en pantalla abre la ficha de su línea (evento «abrirtren»), con su contenido por época', () => {
    // Arrange
    const { toques, cam, central } = sobreElCentral()
    const punto = enPantalla(cam, central.vehiculos[0])
    // Act
    toques.emitir('pointerdown', { target: LIENZO, ...punto })
    toques.emitir('click', { target: LIENZO, ...punto })
    // Assert
    expect(toques.abiertos).toHaveLength(1)
    const [detalle] = toques.abiertos
    expect(detalle).toMatchObject({ id: 'tren:central', linea: 'central' })
    expect(detalle.x).toBeCloseTo(central.vehiculos[0].x, 6)
    expect(detalle.z).toBeCloseTo(central.vehiculos[0].z, 6)
    expect(detalle.contenidoEn(E1911)).toMatchObject({ titulo: 'Ferrocarril Central de Venezuela', año: 1911 })
  })

  test('arrastrar la vista (el toque se movió) o tocar lejos del tren no abre nada; tocar fuera del lienzo tampoco', () => {
    const { toques, cam, central } = sobreElCentral()
    const punto = enPantalla(cam, central.vehiculos[0])
    toques.emitir('pointerdown', { target: LIENZO, clientX: punto.clientX - 40, clientY: punto.clientY })
    toques.emitir('click', { target: LIENZO, ...punto })
    toques.emitir('pointerdown', { target: LIENZO, clientX: 2, clientY: 2 })
    toques.emitir('click', { target: LIENZO, clientX: 2, clientY: 2 })
    toques.emitir('pointerdown', { target: { tagName: 'BUTTON' }, ...punto })
    toques.emitir('click', { target: { tagName: 'BUTTON' }, ...punto })
    expect(toques.abiertos).toEqual([])
  })

  test('un arrastre que se aleja y vuelve al punto de partida tampoco abre la ficha', () => {
    const { toques, cam, central } = sobreElCentral()
    const punto = enPantalla(cam, central.vehiculos[0])
    toques.emitir('pointerdown', { target: LIENZO, ...punto })
    toques.emitir('pointermove', { target: LIENZO, clientX: punto.clientX + 40, clientY: punto.clientY })
    toques.emitir('pointermove', { target: LIENZO, ...punto })
    toques.emitir('click', { target: LIENZO, ...punto })
    expect(toques.abiertos).toEqual([])
    // y el siguiente toque quieto sí
    toques.emitir('pointerdown', { target: LIENZO, ...punto })
    toques.emitir('click', { target: LIENZO, ...punto })
    expect(toques.abiertos).toHaveLength(1)
  })

  test('con la ola sin pasar sobre el tren (no se dibuja) no se puede tocar, aunque su opacidad sea 1', () => {
    const toques = ventana()
    const U = { uOla: { value: 1e5 }, uAnchoOla: { value: 260 } }
    const { c } = capa({ quieto: true, toques, U })
    const v = estadoQuieto(planDeViaje(rutasConTren(E1911).find((r) => r.linea === 'central'))).vehiculos[0]
    const cam = camara({ ...coords.aMundo(v.x, v.y), alto: 150 })
    cam.aspect = 800 / 500
    cam.updateProjectionMatrix()
    c.actualizar({ camara: cam, epoca: E1911 })
    const central = c.estado().trenes.find((t) => t.linea === 'central')
    expect(central.vehiculos[0].dibujado).toBe(true)
    const punto = enPantalla(cam, central.vehiculos[0])
    U.uOla.value = 0 // la ciudad vuelve a acostarse: el vértice ya no lo dibuja
    c.actualizar({ camara: cam, epoca: E1911 })
    expect(c.estado().trenes.find((t) => t.linea === 'central').vehiculos.every((x) => !x.dibujado && x.opacidad === 1)).toBe(true)
    toques.emitir('pointerdown', { target: LIENZO, ...punto })
    toques.emitir('click', { target: LIENZO, ...punto })
    expect(toques.abiertos).toEqual([])
  })

  test('el estado de los E2E trae el largo de cada vehículo, que es lo que se toca', () => {
    const { central } = sobreElCentral()
    expect(central.vehiculos.map((v) => v.largoM)).toEqual(TRENES.central.vehiculos.map((v) => v.largoM))
  })
})

describe('el JS de entrada', () => {
  test('la capa, los modelos y el material llegan con un import(): ningún import estático desde src/main.js', () => {
    const leer = (ruta) => readFileSync(ruta, 'utf8')
    const hojas = [`${SRC}hitos/livianos.js`]
    const entrada = alcanzables(`${SRC}main.js`, leer, { hojas })
    expect(entrada.size).toBeGreaterThan(50)
    expect(['capa.js', 'modelos.js', 'material.js'].filter((r) => entrada.has(`${SRC}trenes/${r}`))).toEqual([])
    expect(leer(`${SRC}main.js`)).toMatch(/import\('\.\/trenes\/capa\.js'\)/)
    // la guardia pilla un import estático de la capa
    const conImport = (ruta) => (ruta === `${SRC}main.js` ? `import { crearCapaTrenes } from './trenes/capa.js'\n${leer(ruta)}` : leer(ruta))
    expect(alcanzables(`${SRC}main.js`, conImport, { hojas }).has(`${SRC}trenes/modelos.js`)).toBe(true)
  })
})
