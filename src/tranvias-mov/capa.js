/**
 * La capa de los tranvías en movimiento (#735): para la época, los coches de rutasConTranvia, modelos de
 * src/tranvias-mov/modelos.js, movimiento de movimiento.js. Misma ola de época que las vías (MARCOS_TRANVIAS =
 * plaza). Quieto con ?capture/?vitrina/?quieto; sin capa en calidad mínima ni con «reducir movimiento».
 * Tocar lanza `abrirtranvia`. Llega con import() desde main.js.
 */
import { Group, InstancedMesh, InstancedBufferAttribute, Matrix4, Vector3, Sphere, Frustum } from 'three'
import { sueloDeLaHoja } from '../trenes/capa.js'
import { rutasConTranvia } from './servicio.js'
import { planDeViaje, estadoEn, estadoQuieto } from './movimiento.js'
import { geometriasDeTranvia, traccionDe } from './modelos.js'
import { crearMaterialTranvias } from './material.js'
import { tranviaTocado } from './tocar.js'
import { contenidoDeTranvia, ID_FICHA_TRANVIA } from './ficha.js'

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
  rutasDe = rutasConTranvia, toques = globalThis,
}) {
  const grupo = new Group()
  grupo.name = 'tranvias-mov'
  const material = crearMaterialTranvias(U)
  const planes = new Map()
  let epoca = null
  let cambio = comoCambio(-1, null)
  let coches = []
  let activoAntes = false
  let cuadrosPedidos = 0
  let fijadoNuevo = false
  let camaraVista = null
  const fijados = new Map()
  const frustum = new Frustum()
  const m = new Matrix4()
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
      const opacidad = v.visible ? v.opacidad : 0
      return { ...p, y: suelo(p.x, p.z), opacidad, dibujado: coche.conVia && opacidad >= OPACIDAD_MINIMA && sube(p) >= SUBE_MINIMO }
    })
    const vistos = coche.conVia ? coche.mundo.filter((p) => p.opacidad > 0 && sube(p) >= SUBE_MINIMO) : []
    if (!vistos.length) return null
    const c = vistos.reduce((a, p) => a.set(a.x + p.x / vistos.length, a.y + p.y / vistos.length, a.z + p.z / vistos.length), new Vector3())
    const r = Math.max(...vistos.map((p) => Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z))) + MARGEN_ESFERA_M
    return coche.esfera.set(c, r)
  }

  function colocar(coche) {
    for (const { malla, indices, aTren } of coche.mallas) {
      indices.forEach((k, n) => {
        const v = coche.estado.vehiculos[k]
        const p = coche.mundo[k]
        const medio = coche.plan.vehiculos[k].largoM / 2
        const [dx, dz] = [Math.cos(v.rumbo) * medio, Math.sin(v.rumbo) * medio]
        const [ya, yb] = [suelo(p.x + dx, p.z + dz), suelo(p.x - dx, p.z - dz)]
        f.set(2 * dx, ya - yb, 2 * dz).normalize()
        s.crossVectors(f, arriba).normalize()
        u.crossVectors(s, f)
        malla.setMatrixAt(n, m.makeBasis(f, u, s).setPosition(p.x, (ya + yb) / 2, p.z))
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
    const t = reloj()
    for (const coche of coches) {
      const fijo = segundoFijo(coche)
      if (fijo !== undefined) coche.estado = estadoEn(coche.plan, fijo)
      else coche.estado = quieto ? coche.enReposo : estadoEn(coche.plan, t)
      const esfera = medir(coche)
      const antes = coche.enVista
      coche.enVista = Boolean(esfera) && frustum.intersectsSphere(esfera)
      coche.grupo.visible = coche.enVista
      if (coche.enVista) colocar(coche)
      if (coche.enVista && !quieto && fijo === undefined) mover = true
      if (antes && !coche.enVista) salio = true
      if (!antes && coche.enVista) entro = true
    }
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

  return { grupo, actualizar, estado, fijar, tocar }
}
