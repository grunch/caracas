/**
 * La capa de los trenes (#554, T82.TREN.4): para la época que se mira, los trenes de rutasConTren (src/trenes/
 * servicio.js), cada uno con los modelos de su línea (src/trenes/modelos.js), una malla instanciada por tipo de
 * vehículo, movidos con src/trenes/movimiento.js y apoyados en el suelo tal como se dibuja.
 *
 * Render bajo demanda (specs/10): el reloj sigue siempre, pero solo se piden cuadros mientras algún tren esté a la
 * vista (su esfera dentro del frustum de la cámara) y la pestaña esté visible. Con `quieto` (?capture, ?vitrina,
 * ?quieto) cada tren queda en su estadoQuieto, determinista, y no pide cuadros por moverse. En calidad mínima y con
 * «reducir movimiento» no hay trenes. En el túnel el vehículo no se dibuja; en los bordes y en la maniobra se funde
 * (src/trenes/material.js).
 *
 * El cambio de época (#599): la vía espera a la ola de época (src/hitos/material.js, epocaAqui) y el tren también.
 * La época de una vía no se mide en el vehículo sino en el origen del hito que la lleva (src/hitos/lienzo.js fija
 * aHito.x ahí): las de fuera de los patios cambian en la plaza; las de cada patio, en el origen del patio
 * (MARCOS_VIAS). Mientras pasa la ola, la capa tiene los trenes de las dos épocas: uno de destino solo se dibuja (y
 * se toca) cuando la ola pasó entera por todos esos orígenes, y uno de origen, mientras no alcanzó a ninguno: entero
 * o nada, nunca un vagón fuera del trazado de su época.
 *
 * Tocar un tren (un clic o un toque en el lienzo, sin arrastrar) abre la ficha de su línea: la capa lanza el evento
 * `abrirtren` con su contenido por época (src/trenes/ficha.js), y src/ficha-panel.js lo muestra.
 *
 * Llega con un import() desde src/main.js: no entra en el JS de entrada (tests/unit/trenes-capa.test.js).
 */
import { Group, InstancedMesh, InstancedBufferAttribute, Matrix4, Vector3, Sphere, Frustum } from 'three'
import { sueloDibujadoEn } from '../relieve.js'
import { rutasConTren } from './servicio.js'
import { planDeViaje, estadoEn, estadoQuieto, TRENES } from './movimiento.js'
import { geometriasDeTren, traccion } from './modelos.js'
import { crearMaterialTrenes } from './material.js'
import { trenTocado } from './tocar.js'
import { contenidoDeTren, ID_FICHA_TREN } from './ficha.js'

const MARGEN_ESFERA_M = 15 // medio vehículo y la chimenea, alrededor de los centros
const SUBE_MINIMO = 0.01 // por debajo, el vértice de src/trenes/material.js no dibuja el vehículo
const OPACIDAD_MINIMA = 0.01 // lo mismo con la opacidad (el mismo vértice)
const ARRASTRE_PX = 6 // un toque que se movió más que esto es un arrastre de la cámara, no un toque al tren

/**
 * El cambio de época que rige: { de, a, ola, ancho } (src/epocas.js, epocaAqui). `e` es la época de destino o ya el
 * cambio entero; con un número, la ola sale de los uniforms de la ciudad (uEpocaDe, uOlaEpoca, uAnchoOla), que es lo
 * que mira el vértice de las vías. Sin ellos, la época está asentada.
 */
const comoCambio = (e, U) => (typeof e === 'object' ? e : {
  de: U?.uEpocaDe?.value ?? e, a: e, ola: U?.uOlaEpoca?.value ?? Infinity, ancho: U?.uAnchoOla?.value ?? 1,
})

/**
 * Los hitos que llevan las vías de los trenes, con su origen en píxeles del escaneo (el marco de cada uno): las de
 * fuera de los patios (src/hitos/datos/ferrocarriles-lineas.js) y los tres patios (src/hitos/datos/ferrocarriles.js).
 * Copiados para no traer los datos de los hitos al JS de los trenes; tests/unit/trenes-capa.test.js los coteja.
 */
export const MARCOS_VIAS = Object.freeze([
  Object.freeze({ id: 'lineas-ferrocarril', x: 8968.2, y: 6839 }),
  Object.freeze({ id: 'patio-la-guaira', x: 7000, y: 6300 }),
  Object.freeze({ id: 'patio-central', x: 13500, y: 7690 }),
  Object.freeze({ id: 'patio-palo-grande', x: 4800, y: 8700 }),
])

const suave = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

/**
 * El suelo tal como se dibuja, para que el tren lo pise: con la malla de la hoja (uMallaSuelo), interpolado como
 * en el shader (src/relieve.js); sin ella, `sueloEn` mismo.
 */
export const sueloDeLaHoja = ({ sueloEn, hoja, U }) => (x, z) => {
  const m = U?.uMallaSuelo?.value
  return sueloDibujadoEn(sueloEn, hoja, m && m.x > 0 ? [m.x, m.y] : null, x, z)
}

/**
 * Crea la capa. `coords`: píxeles ⇄ mundo; `suelo(x, z)`: la altura del suelo dibujado (m); `alturaEn(px, py)`, opcional:
 * la altura real (m) para que movimiento distinga la montaña; `U`: los uniforms de la ciudad; `pedirCuadro`;
 * `quieto`; `minimo`; `reducirMovimiento()` y `pestañaVisible()`, que se miran cada cuadro; `reloj()`, en segundos;
 * `toques`: dónde se escuchan los toques y se lanza `abrirtren` (la ventana; null, ninguno).
 */
export function crearCapaTrenes({
  coords, suelo = () => 0, alturaEn = null, U = {}, pedirCuadro = () => {}, quieto = false, minimo = false,
  reducirMovimiento = () => false, pestañaVisible = () => true, reloj = () => performance.now() / 1000, rutasDe = rutasConTren,
  toques = globalThis,
}) {
  const grupo = new Group()
  grupo.name = 'trenes'
  const material = crearMaterialTrenes(U)
  const planes = new Map()
  let epoca = null // la de destino (uEpocaA)
  let cambio = comoCambio(-1, null)
  let trenes = []
  let activoAntes = false
  let cuadrosPedidos = 0
  let fijadoNuevo = false
  let camaraVista = null // la del último cuadro: con ella se proyecta el toque
  const fijados = new Map() // ruta → segundos del ciclo: un tren puesto a mano, quieto (para las capturas)
  const frustum = new Frustum()
  const m = new Matrix4()
  const [f, s, u, arriba] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(0, 1, 0)]

  // dónde cambian de época las vías (la distancia de cada hito a la plaza): la más cercana y la más lejana
  const distVias = MARCOS_VIAS.map(({ x, y }) => { const p = coords.aMundo(x, y); return Math.hypot(p.x, p.z) })
  const [viaCerca, viaLejos] = [Math.min(...distVias), Math.max(...distVias)]

  const activo = () => !minimo && !reducirMovimiento()
  const pedir = () => { cuadrosPedidos++; pedirCuadro(2) }
  const planDe = (ruta) => {
    if (!planes.has(ruta.id)) planes.set(ruta.id, planDeViaje(ruta, { alturaEn }))
    return planes.get(ruta.id)
  }

  function armar(ruta) {
    const { vehiculos } = TRENES[ruta.linea]
    const g = new Group()
    g.name = ruta.id
    const mallas = geometriasDeTren(ruta.linea, ruta.año).map(({ tipo, geometria }) => {
      const indices = vehiculos.flatMap((v, k) => (v.tipo === tipo ? [k] : []))
      const aTren = new InstancedBufferAttribute(new Float32Array(indices.length * 2), 2)
      geometria.setAttribute('aTren', aTren)
      const malla = new InstancedMesh(geometria, material, indices.length)
      malla.frustumCulled = false // la capa decide con la esfera del tren entero
      malla.name = `${ruta.id} · ${tipo}`
      g.add(malla)
      return { malla, indices, aTren }
    })
    grupo.add(g)
    const plan = planDe(ruta)
    const enReposo = quieto ? estadoQuieto(plan) : null
    // lo más lejos de la plaza que llega su vía: pasada la ola por ahí, un tren de origen ya no se ve en ningún punto
    const alcance = Math.max(...ruta.puntos.map(([x, y]) => { const p = coords.aMundo(x, y); return Math.hypot(p.x, p.z) }))
    return { ruta, plan, grupo: g, mallas, enReposo, estado: enReposo, esfera: new Sphere(), enVista: false, mundo: [], origen: false, alcance }
  }

  function soltar(tren) {
    grupo.remove(tren.grupo)
    for (const { malla } of tren.mallas) { malla.geometry.dispose(); malla.dispose() }
  }

  /** Los centros en el mundo, y la esfera de lo que se ve del tren (null si nada se ve). */
  function medir(tren) {
    // como en el vértice: con la ciudad acostada (la ola sin pasar) el vehículo no se dibuja
    const sube = (p) => (U?.uOla && U?.uAnchoOla ? suave((U.uOla.value - Math.hypot(p.x, p.z)) / U.uAnchoOla.value) : 1)
    const centros = tren.estado.vehiculos.map((v) => coords.aMundo(v.x, v.y))
    // sin su vía en pie (la ola de época, #599) el tren entero no se dibuja; su opacidad propia (el túnel, el borde)
    // no cambia, para que el estado de un tren quieto sea el mismo antes y después de la ola
    tren.conVia = centros.every((p) => tieneVia(tren, Math.hypot(p.x, p.z)))
    tren.mundo = tren.estado.vehiculos.map((v, k) => {
      const p = centros[k]
      const opacidad = v.visible ? v.opacidad : 0
      // `dibujado`: con los mismos umbrales que el vértice (src/trenes/material.js); solo eso se puede tocar
      return { ...p, y: suelo(p.x, p.z), opacidad, dibujado: tren.conVia && opacidad >= OPACIDAD_MINIMA && sube(p) >= SUBE_MINIMO }
    })
    const vistos = tren.conVia ? tren.mundo.filter((p) => p.opacidad > 0 && sube(p) >= SUBE_MINIMO) : []
    if (!vistos.length) return null
    const c = vistos.reduce((a, p) => a.set(a.x + p.x / vistos.length, a.y + p.y / vistos.length, a.z + p.z / vistos.length), new Vector3())
    const r = Math.max(...vistos.map((p) => Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z))) + MARGEN_ESFERA_M
    return tren.esfera.set(c, r)
  }

  /** Cada vehículo: su centro sobre el suelo, su eje x hacia el rumbo (con la pendiente) y su opacidad. */
  function colocar(tren) {
    const { vehiculos } = TRENES[tren.ruta.linea]
    for (const { malla, indices, aTren } of tren.mallas) {
      indices.forEach((k, n) => {
        const v = tren.estado.vehiculos[k]
        const p = tren.mundo[k]
        const medio = vehiculos[k].largoM / 2
        const [dx, dz] = [Math.cos(v.rumbo) * medio, Math.sin(v.rumbo) * medio]
        const [ya, yb] = [suelo(p.x + dx, p.z + dz), suelo(p.x - dx, p.z - dz)]
        f.set(2 * dx, ya - yb, 2 * dz).normalize()
        s.crossVectors(f, arriba).normalize()
        u.crossVectors(s, f)
        malla.setMatrixAt(n, m.makeBasis(f, u, s).setPosition(p.x, (ya + yb) / 2, p.z))
        aTren.setXY(n, tren.conVia ? p.opacidad : 0, Math.hypot(p.x, p.z))
      })
      malla.instanceMatrix.needsUpdate = true
      aTren.needsUpdate = true
    }
  }

  /**
   * Si el tren, con un vehículo a `dist` metros de la plaza, tiene sus vías en pie: el de destino, con la ola ya
   * pasada entera por el origen de todos los hitos de vías y por el vehículo (que tampoco se adelante a la ciudad de
   * alrededor); el de origen, con la ola sin llegar a ninguno de esos orígenes. Asentada la época, siempre.
   */
  function tieneVia(tren, dist) {
    const { de, a, ola, ancho } = cambio
    if (de === a) return true
    return tren.origen ? ola - Math.min(viaCerca, dist) <= 0 : ola - Math.max(viaLejos, dist) >= ancho
  }

  /**
   * Pone la época (número o { de, a, ola, ancho }): los trenes de destino y, mientras pasa la ola, los de origen.
   * Conserva los que siguen (al asentarse, los de destino no se rearman) y suelta los demás. Devuelve si cambió algo.
   */
  function ponerEpoca(e) {
    const c = comoCambio(e, U)
    const antes = cambio
    cambio = c
    if (c.de === antes.de && c.a === antes.a) return soltarOrigenPasado()
    epoca = c.a
    const quedan = new Map(trenes.map((t) => [t.ruta.id, t]))
    const conOrigen = c.de === c.a ? [] : rutasDe(c.de).map((ruta) => ({ ruta, origen: true }))
    trenes = [...rutasDe(c.a).map((ruta) => ({ ruta, origen: false })), ...conOrigen].map(({ ruta, origen }) => {
      const tren = quedan.get(ruta.id) ?? armar(ruta)
      quedan.delete(ruta.id)
      return { ...tren, origen }
    })
    quedan.forEach(soltar)
    soltarOrigenPasado()
    return true
  }

  /**
   * Los trenes de origen que la ola ya pasó en toda su vía no vuelven a verse (la ola solo avanza): se sueltan. Así
   * la época queda asentada aunque uEpocaDe siga con la de antes. Devuelve si soltó alguno.
   */
  function soltarOrigenPasado() {
    const pasados = trenes.filter((t) => t.origen && cambio.ola > t.alcance)
    if (!pasados.length) return false
    pasados.forEach(soltar)
    trenes = trenes.filter((t) => !pasados.includes(t))
    return true
  }

  /**
   * Un cuadro del bucle: mueve los trenes y, si alguno está a la vista, pide cuadros. `camara`: la de la vista;
   * `epoca`: la que se mira (uEpocaA; la ola de época sale de los uniforms `U`), o el cambio entero
   * { de, a, ola, ancho }. Devuelve si pidió un cuadro.
   */
  function actualizar({ camara, epoca: e }) {
    const ahoraActivo = activo()
    grupo.visible = ahoraActivo
    if (!ahoraActivo) {
      // al apagarse (reducir movimiento), un cuadro más para borrarlos
      const pidio = activoAntes && trenes.some((t) => t.enVista)
      if (pidio) pedir()
      activoAntes = false
      trenes.forEach((t) => { t.enVista = false })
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
    for (const tren of trenes) {
      const fijo = segundoFijo(tren)
      if (fijo !== undefined) tren.estado = estadoEn(tren.plan, fijo)
      else tren.estado = quieto ? tren.enReposo : estadoEn(tren.plan, t) // (suelto de fijar, el quieto vuelve a su pose)
      const esfera = medir(tren)
      const antes = tren.enVista
      tren.enVista = Boolean(esfera) && frustum.intersectsSphere(esfera)
      tren.grupo.visible = tren.enVista // fuera de vista no se manda a dibujar
      if (tren.enVista) colocar(tren)
      if (tren.enVista && !quieto && fijo === undefined) mover = true
      if (antes && !tren.enVista) salio = true // un último cuadro: que no quede dibujado donde ya no está
      if (!antes && tren.enVista) entro = true // y uno para que aparezca, aunque esté quieto (la ola lo alcanzó)
    }
    // (una época nueva, o la capa que vuelve tras «reducir movimiento», con un tren a la vista, aunque sea quieto:
    // un cuadro para que aparezca)
    const pidio = pestañaVisible() && (mover || salio || entro || fijadoNuevo || ((nueva || reactivada) && trenes.some((x) => x.enVista)))
    fijadoNuevo = false
    if (pidio) pedir()
    return pidio
  }

  /** El segundo fijado del tren: un número, o { fase } (la mitad de la primera fase así, como 'parada'). */
  function segundoFijo(tren) {
    const fijo = fijados.get(tren.ruta.id)
    if (fijo === undefined || typeof fijo === 'number') return fijo
    const f = tren.plan.fases.find((x) => x.fase === fijo.fase)
    return f ? f.t0 + f.duracion / 2 : undefined
  }

  /**
   * Deja el tren de la ruta quieto en el segundo `t` de su ciclo, o a la mitad de su primera fase `{ fase }`
   * (null lo suelta): para las capturas de un lugar dado (el Gran Ferrocarril en Palo Grande). Pide un cuadro en
   * el próximo `actualizar`.
   */
  function fijar(ruta, t) {
    if (t === null || t === undefined) fijados.delete(ruta)
    else fijados.set(ruta, t)
    fijadoNuevo = true
  }

  /** Un tren como lo ven los E2E: su línea, su ruta y sus vehículos en el mundo. */
  const vistaDe = (t) => ({
    linea: t.ruta.linea,
    ruta: t.ruta.id,
    año: t.ruta.año,
    traccion: traccion(t.ruta.linea, t.ruta.año),
    enVista: t.enVista,
    fase: t.estado?.fase ?? null,
    vehiculos: (t.estado?.vehiculos ?? []).map((v, k) => ({
      tipo: v.tipo, x: t.mundo[k]?.x, y: t.mundo[k]?.y, z: t.mundo[k]?.z, rumbo: v.rumbo, opacidad: t.mundo[k]?.opacidad ?? 0,
      dibujado: t.mundo[k]?.dibujado ?? false,
      largoM: TRENES[t.ruta.linea].vehiculos[k].largoM,
    })),
  })

  /**
   * Lo que ven los E2E (window.lab.trenes): en `trenes`, los de la época que se mira; en `saliendo`, los de la época
   * de antes que la ola todavía no alcanzó (#599), que se sueltan cuando pasa (#607).
   */
  const estado = () => ({
    epoca,
    activo: activo(),
    quieto,
    cuadrosPedidos,
    trenes: trenes.filter((t) => !t.origen).map(vistaDe),
    saliendo: trenes.filter((t) => t.origen).map(vistaDe),
  })

  /**
   * El tren bajo el punto (px dentro del lienzo de `ancho` × `alto`), con la cámara del último cuadro: lo que lleva
   * el evento `abrirtren` ({ id, linea, x, z, contenidoEn(epoca) }), o null.
   */
  function tocar(px, py, ancho, alto) {
    if (!camaraVista || !activo()) return null
    const p = new Vector3()
    const proyectar = (x, y, z) => {
      p.set(x, y, z).project(camaraVista)
      return { x: ((p.x + 1) / 2) * ancho, y: ((1 - p.y) / 2) * alto, delante: p.z > -1 && p.z < 1 }
    }
    // se toca cualquiera que se dibuje, también uno de los que se van con la ola
    const todos = trenes.map(vistaDe)
    const tocado = trenTocado(todos, { x: px, y: py }, proyectar)
    if (!tocado) return null
    const v = todos.find((t) => t.ruta === tocado.ruta).vehiculos[tocado.vehiculo]
    const { linea } = tocado
    return { id: `${ID_FICHA_TREN}${linea}`, linea, x: v.x, z: v.z, contenidoEn: (e) => contenidoDeTren(linea, e) }
  }

  // un clic o un toque en el lienzo que no arrastró la vista: si cae sobre un tren, su ficha
  let apoyo = null // { x, y, arrastre }: dónde se apoyó y si ya se alejó más que ARRASTRE_PX (aunque vuelva)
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
    if (detalle) toques.dispatchEvent(new CustomEvent('abrirtren', { detail: detalle }))
  })

  return { grupo, actualizar, estado, fijar, tocar }
}
