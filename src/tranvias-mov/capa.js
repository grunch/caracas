/**
 * La capa de los tranvías en movimiento (#735): para la época, los coches de rutasConTranvia, modelos de
 * src/tranvias-mov/modelos.js, movimiento de movimiento.js. Misma ola de época que las vías (MARCOS_TRANVIAS =
 * plaza). Quieto con ?capture/?vitrina/?quieto; sin capa en calidad mínima ni con «reducir movimiento».
 * Tocar lanza `abrirtranvia`. Llega con import() desde main.js. De cerca cambian a los modelos de
 * Blender (detalle.js). Quien camina puede parar el eléctrico y subirse (puerta.js, subirse.js).
 */
import { Group, InstancedMesh, InstancedBufferAttribute, Matrix4, Vector3, Sphere, Frustum } from 'three'
import { sueloDeLaHoja } from '../trenes/capa.js'
import { rutasConTranvia } from './servicio.js'
import { planDeViaje, estadoEn, estadoQuieto } from './movimiento.js'
import { geometriasDeTranvia, traccionDe } from './modelos.js'
import { crearMaterialTranvias } from './material.js'
import { tranviaTocado } from './tocar.js'
import { contenidoDeTranvia, ID_FICHA_TRANVIA } from './ficha.js'
import { crearDetalle, metrosVistos } from './detalle.js'
import { PARADA, arrimar, avanzarReloj, parada, puntoDeLaRuta } from './parada.js'
import { ofrecerTranvias } from './puerta.js'
import { letreroDe, marchaDe, poseDelTiro } from './tiro.js'

export { sueloDeLaHoja }

const MARGEN_ESFERA_M = 10
const SUBE_MINIMO = 0.01
const OPACIDAD_MINIMA = 0.01
const ARRASTRE_PX = 6

export const MARCOS_TRANVIAS = Object.freeze([
  Object.freeze({ id: 'tranvias-1889', x: 8968.2, y: 6839 }),
  Object.freeze({ id: 'tranvias-1911', x: 8968.2, y: 6839 }),
])

const comoCambio = (e, U) => (typeof e === 'object' ? e : {
  de: U?.uEpocaDe?.value ?? e, a: e, ola: U?.uOlaEpoca?.value ?? Infinity, ancho: U?.uAnchoOla?.value ?? 1,
})

const suave = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

export function crearCapaTranvias({
  coords, suelo = () => 0, U = {}, pedirCuadro = () => {}, quieto = false, minimo = false,
  reducirMovimiento = () => false, pestañaVisible = () => true, reloj = () => performance.now() / 1000,
  rutasDe = rutasConTranvia, toques = globalThis, liviano = false, detalle = crearDetalle({ U, liviano, pedirCuadro }),
}) {
  const grupo = new Group()
  grupo.name = 'tranvias-mov'
  grupo.add(detalle.grupo)
  const material = crearMaterialTranvias(U)
  const planes = new Map()
  let epoca = null
  let cambio = comoCambio(-1, null)
  let coches = []
  let activoAntes = false
  let cuadrosPedidos = 0
  let fijadoNuevo = false
  let camaraVista = null
  let ahora = null // la hora de este cuadro: la misma para quien va a bordo y para dibujar el coche
  let antesDeAhora = null
  let llevado = null // la ruta del coche en el que va alguien
  const propios = new Map() // ruta → el reloj del coche que alguien paró
  const fijados = new Map()
  const frustum = new Frustum()
  const m = new Matrix4()
  const mTiro = new Matrix4()
  const [f, s, u, arriba] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(0, 1, 0)]

  const distVias = MARCOS_TRANVIAS.map(({ x, y }) => { const p = coords.aMundo(x, y); return Math.hypot(p.x, p.z) })
  const [viaCerca, viaLejos] = [Math.min(...distVias), Math.max(...distVias)]

  const activo = () => !minimo && !reducirMovimiento()
  const pedir = () => { cuadrosPedidos++; pedirCuadro(2) }
  const planDe = (ruta) => {
    if (!planes.has(ruta.id)) planes.set(ruta.id, planDeViaje(ruta))
    return planes.get(ruta.id)
  }

  function armar(ruta) {
    const plan = planDe(ruta)
    const g = new Group()
    g.name = ruta.id
    const mallas = geometriasDeTranvia(ruta.año).map(({ tipo, geometria }) => {
      const indices = plan.vehiculos.flatMap((v, k) => (v.tipo === tipo ? [k] : []))
      const aTren = new InstancedBufferAttribute(new Float32Array(indices.length * 2), 2)
      geometria.setAttribute('aTren', aTren)
      const malla = new InstancedMesh(geometria, material, indices.length)
      malla.frustumCulled = false
      malla.name = `${ruta.id} · ${tipo}`
      g.add(malla)
      return { malla, indices, aTren }
    })
    grupo.add(g)
    const enReposo = quieto ? estadoQuieto(plan) : null
    const alcance = Math.max(...ruta.puntos.map(([x, y]) => { const p = coords.aMundo(x, y); return Math.hypot(p.x, p.z) }))
    return { ruta, plan, grupo: g, mallas, enReposo, estado: enReposo, esfera: new Sphere(), enVista: false, mundo: [], origen: false, alcance }
  }

  function soltar(coche) {
    grupo.remove(coche.grupo)
    for (const { malla } of coche.mallas) { malla.geometry.dispose(); malla.dispose() }
  }

  function tieneVia(coche, dist) {
    const { de, a, ola, ancho } = cambio
    if (de === a) return true
    return coche.origen ? ola - Math.min(viaCerca, dist) <= 0 : ola - Math.max(viaLejos, dist) >= ancho
  }

  function medir(coche) {
    const sube = (p) => (U?.uOla && U?.uAnchoOla ? suave((U.uOla.value - Math.hypot(p.x, p.z)) / U.uAnchoOla.value) : 1)
    const centros = coche.estado.vehiculos.map((v) => coords.aMundo(v.x, v.y))
    coche.conVia = centros.every((p) => tieneVia(coche, Math.hypot(p.x, p.z)))
    coche.mundo = coche.estado.vehiculos.map((v, k) => {
      const p = centros[k]
      const aparece = propios.get(coche.ruta.id)?.aparece ?? 1
      const aBordo = coche.ruta.id === llevado
      const opacidad = !v.visible ? 0 : aBordo ? 1 : Math.min(v.opacidad, aparece)
      return { ...p, y: suelo(p.x, p.z), opacidad, entero: aBordo ? 1 : Math.min(v.borde, aparece), maniobra: v.maniobra, dibujado: coche.conVia && opacidad >= OPACIDAD_MINIMA && sube(p) >= SUBE_MINIMO }
    })
    // `entero` y no `opacidad`: al cambiar de punta se desvanece lo que se invierte, y el coche sigue a la vista
    const vistos = coche.conVia ? coche.mundo.filter((p) => p.entero > 0 && sube(p) >= SUBE_MINIMO) : []
    if (!vistos.length) return null
    const c = vistos.reduce((a, p) => a.set(a.x + p.x / vistos.length, a.y + p.y / vistos.length, a.z + p.z / vistos.length), new Vector3())
    const r = Math.max(...vistos.map((p) => Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z))) + MARGEN_ESFERA_M
    return coche.esfera.set(c, r)
  }

  /** Deja en f, u, s los ejes del vehículo sobre la calle, y devuelve la altura de su centro. */
  function ejes(v, p, largoM) {
    const [dx, dz] = [Math.cos(v.rumbo) * largoM / 2, Math.sin(v.rumbo) * largoM / 2]
    const [ya, yb] = [suelo(p.x + dx, p.z + dz), suelo(p.x - dx, p.z - dz)]
    f.set(2 * dx, ya - yb, 2 * dz).normalize()
    s.crossVectors(f, arriba).normalize()
    u.crossVectors(s, f)
    return (ya + yb) / 2
  }

  const matrizEn = (v, p, largoM, destino) => {
    const y = ejes(v, p, largoM)
    return destino.makeBasis(f, u, s).setPosition(p.x, y, p.z)
  }

  /** Dibuja de cerca el coche y, en 1889, su tiro. Devuelve si lo hizo: si no, queda el sencillo. */
  function colocarDeCerca(coche) {
    if (!coche.conVia) return false
    const { ruta, plan, estado, mundo } = coche
    const k = plan.vehiculos.findIndex((v) => v.tipo === 'coche')
    const [v, p] = [estado.vehiculos[k], mundo[k]]
    const sentido = estado.sentido || 1
    matrizEn(v, p, plan.vehiculos[k].largoM, m)
    const deCaballos = plan.traccion === 'animal'
    let tiro = null
    if (deCaballos) {
      const pose = poseDelTiro(p, v.rumbo, mundo[0])
      tiro = { matriz: matrizEn(pose, pose, plan.vehiculos[0].largoM, mTiro), andado: estado.vehiculos[0].s * sentido, marcha: marchaDe(estado.velocidad) }
    }
    return Boolean(detalle.poner({
      modelo: plan.traccion, ruta: ruta.id, matriz: m, tiro,
      numero: deCaballos ? letreroDe(ruta.linea) : rutasDe(ruta.epoca).findIndex((r) => r.id === ruta.id),
      metros: metrosVistos(camaraVista, p), opacidad: p.entero, frente: Math.min(p.entero, p.maniobra),
      plaza: Math.hypot(p.x, p.z), andado: v.s * sentido,
    }))
  }

  function colocar(coche) {
    // desde adentro, el sencillo es una caja cerrada
    const sencillo = !colocarDeCerca(coche) && coche.ruta.id !== llevado
    for (const { malla, indices, aTren } of coche.mallas) {
      malla.visible = sencillo
      if (!sencillo) continue
      indices.forEach((k, n) => {
        const p = coche.mundo[k]
        malla.setMatrixAt(n, matrizEn(coche.estado.vehiculos[k], p, coche.plan.vehiculos[k].largoM, m))
        aTren.setXY(n, coche.conVia ? p.opacidad : 0, Math.hypot(p.x, p.z))
      })
      malla.instanceMatrix.needsUpdate = true
      aTren.needsUpdate = true
    }
  }

  function soltarOrigenPasado() {
    const pasados = coches.filter((t) => t.origen && cambio.ola > t.alcance)
    if (!pasados.length) return false
    pasados.forEach(soltar)
    coches = coches.filter((t) => !pasados.includes(t))
    return true
  }

  function ponerEpoca(e) {
    const c = comoCambio(e, U)
    const antes = cambio
    cambio = c
    if (c.de === antes.de && c.a === antes.a) return soltarOrigenPasado()
    epoca = c.a
    const quedan = new Map(coches.map((t) => [t.ruta.id, t]))
    const conOrigen = c.de === c.a ? [] : rutasDe(c.de).map((ruta) => ({ ruta, origen: true }))
    coches = [...rutasDe(c.a).map((ruta) => ({ ruta, origen: false })), ...conOrigen].map(({ ruta, origen }) => {
      const coche = quedan.get(ruta.id) ?? armar(ruta)
      quedan.delete(ruta.id)
      return { ...coche, origen }
    })
    quedan.forEach(soltar)
    soltarOrigenPasado()
    return true
  }

  function segundoFijo(coche) {
    const fijo = fijados.get(coche.ruta.id)
    if (fijo === undefined || typeof fijo === 'number') return fijo
    const faze = coche.plan.fases.find((x) => x.fase === fijo.fase)
    return faze ? faze.t0 + faze.duracion / 2 : undefined
  }

  /** La hora de este cuadro; la primera vez que se pide, adelanta los relojes de los coches parados. */
  function hora() {
    if (ahora !== null) return ahora
    ahora = reloj()
    const dt = antesDeAhora === null ? 0 : ahora - antesDeAhora
    antesDeAhora = ahora
    for (const [ruta, r] of propios) propios.set(ruta, avanzarReloj(planes.get(ruta), r, dt))
    return ahora
  }

  function estadoDe(coche) {
    const fijo = segundoFijo(coche)
    if (fijo !== undefined) return estadoEn(coche.plan, fijo)
    if (quieto) return coche.enReposo
    const t = hora()
    return estadoEn(coche.plan, propios.get(coche.ruta.id)?.tau ?? t)
  }

  function actualizar({ camara, epoca: e }) {
    const ahoraActivo = activo()
    grupo.visible = ahoraActivo
    if (!ahoraActivo) {
      const pidio = activoAntes && coches.some((t) => t.enVista)
      if (pidio) pedir()
      activoAntes = false
      coches.forEach((t) => { t.enVista = false })
      return pidio
    }
    const reactivada = !activoAntes
    activoAntes = true
    const nueva = ponerEpoca(e)
    camaraVista = camara
    camara.updateMatrixWorld()
    frustum.setFromProjectionMatrix(m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse))
    let mover = false
    let salio = false
    let entro = false
    detalle.empezar()
    hora()
    for (const coche of coches) {
      const fijo = segundoFijo(coche)
      const esperado = Boolean(propios.get(coche.ruta.id)?.parada) || coche.ruta.id === llevado // alguien cuenta con él, se vea o no
      coche.estado = estadoDe(coche)
      const esfera = medir(coche)
      const antes = coche.enVista
      coche.enVista = Boolean(esfera) && frustum.intersectsSphere(esfera)
      coche.grupo.visible = coche.enVista
      if (coche.enVista) colocar(coche)
      if ((coche.enVista || esperado) && !quieto && fijo === undefined) mover = true
      if (antes && !coche.enVista) salio = true
      if (!antes && coche.enVista) entro = true
    }
    detalle.terminar()
    ahora = null
    const pidio = pestañaVisible() && (mover || salio || entro || fijadoNuevo || ((nueva || reactivada) && coches.some((x) => x.enVista)))
    fijadoNuevo = false
    if (pidio) pedir()
    return pidio
  }

  function fijar(ruta, t) {
    if (t === null || t === undefined) fijados.delete(ruta)
    else fijados.set(ruta, t)
    fijadoNuevo = true
  }

  // --- para quien camina (subirse.js) ---
  const electricos = () => (activo() && grupo.visible ? coches.filter((c) => !c.origen && c.conVia && c.plan.traccion === 'electrico') : [])

  /** La pose del coche de esa ruta en este cuadro, o null si ya no está. */
  function marcoDe(ruta) {
    const coche = electricos().find((c) => c.ruta.id === ruta)
    if (!coche) return null
    const v = estadoDe(coche).vehiculos[0]
    const p = coords.aMundo(v.x, v.y)
    const y = ejes(v, p, coche.plan.vehiculos[0].largoM)
    return { x: p.x, y, z: p.z, rumbo: v.rumbo, f: f.toArray(), u: u.toArray(), s: s.toArray() }
  }

  /** Los coches que se ven enteros y están a menos de `hasta` metros. Ninguno hasta que baja el modelo abierto: el sencillo no tiene asientos. */
  const cochesCerca = ({ x, z }, hasta = 30) => electricos()
    .filter((c) => c.mundo[0]?.entero > 0.9 && Math.hypot(c.mundo[0].x - x, c.mundo[0].z - z) < hasta && detalle.listo())
    .map((c) => ({ ruta: c.ruta.id, marco: marcoDe(c.ruta.id) }))

  /** La vía más cercana donde el tranvía puede parar: { ruta, dist, x, z, falta }. `falta`: metros para que llegue, si viene. */
  function viaMasCerca({ x, z }) {
    if (quieto) return null
    const [o, uno] = [coords.aMundo(0, 0), coords.aMundo(1, 0)]
    const q = { x: (x - o.x) / (uno.x - o.x), y: (z - o.z) / (uno.x - o.x) }
    let mejor = null
    for (const { plan, ruta } of electricos()) {
      const v = puntoDeLaRuta(plan, q)
      if (v.s > plan.largoM - PARADA.borde) continue
      const r = propios.get(ruta.id)
      const falta = r?.parada && Math.abs(r.parada.s - v.s) < PARADA.mismaM ? Math.abs(r.parada.s - estadoEn(plan, r.tau).vehiculos[0].s) : null
      // entre vías que corren juntas, la del coche que ya viene
      if (!mejor || v.dist + (falta === null ? 2 : 0) < mejor.dist + (mejor.falta === null ? 2 : 0)) mejor = { ...v, ruta: ruta.id, falta }
    }
    return mejor && { ruta: mejor.ruta, dist: mejor.dist, s: mejor.s, falta: mejor.falta, ...coords.aMundo(mejor.x, mejor.y) }
  }

  /** El reloj propio de un coche; si aún no tiene, sale de la hora común en que se lo dibujó por última vez. */
  const relojDe = (ruta) => propios.get(ruta) ?? { tau: antesDeAhora ?? reloj(), ritmo: 1, aparece: 1, parada: null }

  /** Pide al coche de la vía más cercana que pare donde está quien llama. */
  function llamar(punto) {
    const via = viaMasCerca(punto)
    if (!via) return
    detalle.listo() // que baje mientras viene
    const plan = planes.get(via.ruta)
    const r = relojDe(via.ruta)
    propios.set(via.ruta, parada(plan, arrimar(plan, r, via.s), via.s))
    fijados.delete(via.ruta)
    pedir()
  }

  /** Alguien subió al coche de esa ruta (o bajó, con null): si estaba parado, sale enseguida. */
  function llevar(ruta) {
    llevado = ruta
    if (ruta === null) return
    const r = relojDe(ruta)
    propios.set(ruta, { ...r, parada: r.parada?.detenido ? { ...r.parada, espera: PARADA.tomadoS } : null })
  }

  const vistaDe = (t) => ({
    linea: t.ruta.linea,
    ruta: t.ruta.id,
    año: t.ruta.año,
    traccion: traccionDe(t.ruta.año),
    enVista: t.enVista,
    fase: t.estado?.fase ?? null,
    vehiculos: (t.estado?.vehiculos ?? []).map((v, k) => ({
      tipo: v.tipo, x: t.mundo[k]?.x, y: t.mundo[k]?.y, z: t.mundo[k]?.z, rumbo: v.rumbo,
      opacidad: t.mundo[k]?.opacidad ?? 0, dibujado: t.mundo[k]?.dibujado ?? false,
      largoM: t.plan.vehiculos[k].largoM,
    })),
  })

  const estado = () => ({
    epoca,
    activo: activo(),
    quieto,
    cuadrosPedidos,
    tranvias: coches.filter((t) => !t.origen).map(vistaDe),
    saliendo: coches.filter((t) => t.origen).map(vistaDe),
  })

  function tocar(px, py, ancho, alto) {
    if (!camaraVista || !activo()) return null
    const p = new Vector3()
    const proyectar = (x, y, z) => {
      p.set(x, y, z).project(camaraVista)
      return { x: ((p.x + 1) / 2) * ancho, y: ((1 - p.y) / 2) * alto, delante: p.z > -1 && p.z < 1 }
    }
    const todos = coches.map(vistaDe)
    const tocado = tranviaTocado(todos, { x: px, y: py }, proyectar)
    if (!tocado) return null
    const v = todos.find((t) => t.ruta === tocado.ruta).vehiculos[tocado.vehiculo]
    const { linea } = tocado
    return { id: `${ID_FICHA_TRANVIA}${linea}`, linea, x: v.x, z: v.z, contenidoEn: (e) => contenidoDeTranvia(linea, e) }
  }

  let apoyo = null
  const enLienzo = (e) => e.target?.tagName === 'CANVAS'
  toques?.addEventListener?.('pointerdown', (e) => { apoyo = enLienzo(e) ? { x: e.clientX, y: e.clientY, arrastre: false } : null }, { capture: true, passive: true })
  toques?.addEventListener?.('pointermove', (e) => {
    if (apoyo && Math.hypot(e.clientX - apoyo.x, e.clientY - apoyo.y) > ARRASTRE_PX) apoyo.arrastre = true
  }, { capture: true, passive: true })
  toques?.addEventListener?.('click', (e) => {
    const desde = apoyo
    apoyo = null
    if (!enLienzo(e) || !desde || desde.arrastre || Math.hypot(e.clientX - desde.x, e.clientY - desde.y) > ARRASTRE_PX) return
    const caja = e.target.getBoundingClientRect()
    const detalle = tocar(e.clientX - caja.left, e.clientY - caja.top, caja.width, caja.height)
    if (detalle) toques.dispatchEvent(new CustomEvent('abrirtranvia', { detail: detalle }))
  })

  ofrecerTranvias({ coches: cochesCerca, marcoDe, viaCerca: viaMasCerca, llamar, llevar })
  return { grupo, actualizar, estado, fijar, tocar }
}
