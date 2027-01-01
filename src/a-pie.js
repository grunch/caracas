/**
 * A pie (T60): la cuenta del modo en primera persona, sin DOM ni three.js (el modo está en src/a-pie-modo.js).
 * El caminante es un círculo de RADIO_M en el plano xz del mundo (metros, plaza en el origen); choca con las
 * huellas de las casas en pie en la época (las de ciudad.pak) y se desliza a lo largo de sus paredes.
 * Rumbo 0 mira hacia −z (el norte del plano); crece hacia la derecha.
 */
import { enPieEn } from './vida.js'

export const RADIO_M = 0.4
export const VELOCIDAD = Object.freeze({ paso: 1.45, corre: 7 }) // m/s
const CELDA_M = 20
const LEJOS_M = 1500 // con la cámara más lejos que esto, se entra en la plaza
const BUSCAR_FINO_M = 120 // de a 1 m, hasta salir de la planta de un hito grande (el Capitolio: 92 × 108 m; revisión de #152)
const PASO_GRUESO_M = 5 // más lejos, de a 5 m: el Cementerio General del Sur cierra 156 m alrededor de su centro
const CRUJIA_HITO_M = 8 // en la planta de un hito con `patio` choca la crujía junto al borde, no el patio del medio
const PATIO_MINIMO_M = 10 // menos que esto de patio: la planta choca entera
const RADIO_JOYSTICK_PX = 52
const AJENO = 'input, textarea, select, [contenteditable], dialog, [role="dialog"]'
// los controles que Espacio activa por sí solo (los mismos que respeta accionDeTecla en src/controles.js)
const PULSABLE = 'button, summary, a, [role="button"]'
const ADELANTE = new Set(['KeyW', 'ArrowUp'])
const ATRAS = new Set(['KeyS', 'ArrowDown'])
const IZQUIERDA = new Set(['KeyA', 'ArrowLeft'])
const DERECHA = new Set(['KeyD', 'ArrowRight'])
const CAMINA = new Set(['ShiftLeft', 'ShiftRight'])

const clave = (i, j) => `${i},${j}`

/**
 * Las huellas de las casas en pie en la época (en metros del mundo, `aMundo` de src/coords.js), y las plantas de los
 * hitos en pie (`plantas`: [{ nace, muere, planta: [[[px, py]…]…], choque, transitable, patio }]), repartidas en celdas de
 * CELDA_M para preguntar rápido. `choque`, si viene, reemplaza a la planta: lo que de verdad cierra el paso (el cuerpo y
 * los postes de una galería abierta, src/hitos/datos/estaciones.js); cada pieza es un polígono o `{ nace, muere, poligono }`
 * si vive menos que el hito. `epoca` 99: sin línea de tiempo (quedan las que no mueren).
 */
export function rejillaDeCasas({ vertices, techos, vida }, epoca, aMundo, plantas = []) {
  const celdas = new Map()
  const anillos = []
  for (let t = 0; t < techos.length / 4; t++) {
    // la vida que dejan los hitos (src/vida.js): la casa que un hito efímero tapa no choca mientras él está en pie
    if (vida && !enPieEn(vida[t], epoca)) continue
    const [inicio, cuantos] = [techos[t * 4], techos[t * 4 + 1]]
    const anillo = []
    for (let k = inicio; k < inicio + cuantos; k++) anillo.push(aMundo(vertices[2 * k], vertices[2 * k + 1]))
    anillos.push(anillo)
  }
  // las plantas de los hitos en pie (src/hitos/plantas.js): lo visible choca (T33j.7b, I1772-013). La de un hito
  // transitable (una plaza) no: se camina, y chocan sus piezas
  for (const { nace, muere, planta, choque, transitable, patio } of plantas) {
    if (transitable || nace > epoca || (muere && muere <= epoca)) continue
    for (const c of choque ?? planta) {
      if (!Array.isArray(c) && (c.nace > epoca || (c.muere && c.muere <= epoca))) continue
      const p = Array.isArray(c) ? c : c.poligono
      const anillo = p.map(([px, py]) => aMundo(px, py))
      // la planta choca entera (una nave, una iglesia: un cuerpo cerrado). Solo un hito que declara `patio` en sus
      // datos (el Capitolio con su claustro, Miraflores) choca en la crujía del borde y deja caminar el patio del
      // medio: el patio no se infiere del tamaño, que inventaría uno dentro de la Catedral (revisión de #152)
      const hueco = patio && !choque ? patioDe(anillo) : null
      if (hueco) anillo.hueco = hueco
      anillos.push(anillo)
    }
  }
  for (const anillo of anillos) {
    // Al cambiar de época se reconstruyen miles de huellas en un cuadro.
    // Calcular los límites en una pasada sin crear dos listas por casa.
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (const { x, z } of anillo) {
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      z0 = Math.min(z0, z)
      z1 = Math.max(z1, z)
    }
    for (let i = Math.floor(x0 / CELDA_M); i <= Math.floor(x1 / CELDA_M); i++) {
      for (let j = Math.floor(z0 / CELDA_M); j <= Math.floor(z1 / CELDA_M); j++) {
        const id = clave(i, j)
        const lista = celdas.get(id)
        if (lista) lista.push(anillo)
        else celdas.set(id, [anillo])
      }
    }
  }
  return { celdas }
}

/** El patio de una planta convexa: cada lado CRUJIA_HITO_M hacia adentro; null si no queda PATIO_MINIMO_M de patio. */
function patioDe(anillo) {
  const n = anillo.length
  let area = 0
  for (let a = 0; a < n; a++) area += anillo[a].x * anillo[(a + 1) % n].z - anillo[(a + 1) % n].x * anillo[a].z
  const giro = area > 0 ? 1 : -1
  const lados = anillo.map((p, a) => {
    const q = anillo[(a + 1) % n]
    const largo = Math.hypot(q.x - p.x, q.z - p.z)
    if (largo < 2 * CRUJIA_HITO_M + PATIO_MINIMO_M) return null
    const [nx, nz] = [(-(q.z - p.z) / largo) * giro, ((q.x - p.x) / largo) * giro] // hacia adentro
    return [p.x + nx * CRUJIA_HITO_M, p.z + nz * CRUJIA_HITO_M, q.x - p.x, q.z - p.z]
  })
  if (lados.some((l) => !l)) return null
  const hueco = lados.map((b, k) => {
    const a = lados[(k + n - 1) % n]
    const det = a[2] * b[3] - a[3] * b[2]
    if (Math.abs(det) < 1e-9) return null
    const t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / det
    return { x: a[0] + t * a[2], z: a[1] + t * a[3] }
  })
  return hueco.some((p) => !p) ? null : hueco
}

function dentroDe(anillo, x, z) {
  let adentro = false
  for (let a = 0, b = anillo.length - 1; a < anillo.length; b = a++) {
    const [p, q] = [anillo[a], anillo[b]]
    if ((p.z > z) !== (q.z > z) && x < ((q.x - p.x) * (z - p.z)) / (q.z - p.z) + p.x) adentro = !adentro
  }
  return adentro
}

function distanciaAlBorde(anillo, x, z) {
  let menor = Infinity
  for (let a = 0, b = anillo.length - 1; a < anillo.length; b = a++) {
    const [p, q] = [anillo[b], anillo[a]]
    const [dx, dz] = [q.x - p.x, q.z - p.z]
    const largo = dx * dx + dz * dz
    const t = largo > 0 ? Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / largo)) : 0
    menor = Math.min(menor, Math.hypot(x - (p.x + t * dx), z - (p.z + t * dz)))
  }
  return menor
}

/** ¿El caminante en (x, z) choca con una casa (está dentro o a menos de `radio` de una pared)? */
export function choca({ celdas }, x, z, radio = RADIO_M) {
  const vistos = new Set()
  for (const [di, dj] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
    for (const anillo of celdas.get(clave(Math.floor(x / CELDA_M) + di, Math.floor(z / CELDA_M) + dj)) ?? []) {
      if (vistos.has(anillo)) continue
      vistos.add(anillo)
      if (anillo.hueco && dentroDe(anillo.hueco, x, z) && distanciaAlBorde(anillo.hueco, x, z) >= radio) continue // en el patio
      if (dentroDe(anillo, x, z) || distanciaAlBorde(anillo, x, z) < radio) return true
    }
  }
  return false
}

/** La misma calle transitable para las figuras próximas a pie y en coche.
 * Radio mayor que el del jugador para dejar holgura entre las muestras. */
export function pasoPeatonal(rejilla, superficie) {
  return {
    id: Symbol(), // Las rutas conservan solo la identidad, sin retener rejillas anteriores.
    libre: (x, z) => !choca(rejilla, x, z, .65) && !superficie.cierra(x, z, .65),
  }
}

/**
 * Un paso: `entrada` { adelante, lado (−1…1), corre } durante `dt` segundos. Si el paso entero choca, prueba
 * solo en x y solo en z (así se desliza por la pared). → un estado nuevo; no toca el de entrada.
 */
export function pasoAPie(estado, { adelante = 0, lado = 0, corre = true }, dt, { choca: chocaEn }) {
  const largo = Math.hypot(adelante, lado)
  if (largo === 0) return { ...estado }
  const v = (corre ? VELOCIDAD.corre : VELOCIDAD.paso) * dt / Math.max(1, largo)
  const [sen, cos] = [Math.sin(estado.rumbo), Math.cos(estado.rumbo)]
  const dx = (sen * adelante + cos * lado) * v
  const dz = (-cos * adelante + sen * lado) * v
  for (const [mx, mz] of [[dx, dz], [dx, 0], [0, dz]]) {
    if ((mx || mz) && !chocaEn(estado.x + mx, estado.z + mz)) return { ...estado, x: estado.x + mx, z: estado.z + mz }
  }
  return { ...estado }
}

/**
 * El criterio de teclado de los modos (a pie, en avión y en coche): la tecla no es del modo si nace en un campo de texto o
 * en un diálogo (el visor del plano: flechas para moverlo, Esc para cerrarlo), ni si es Espacio sobre un botón
 * con foco (lo activa).
 */
export function teclaAjena(e) {
  if (e.target?.closest?.(AJENO)) return true
  return e.code === 'Space' && Boolean(e.target?.closest?.(PULSABLE))
}

/** WASD y flechas corren por defecto. Mantén Mayús para caminar. */
export function entradaDeTeclas(apretadas) {
  const hay = (grupo) => [...grupo].some((c) => apretadas.has(c))
  return {
    adelante: (hay(ADELANTE) ? 1 : 0) - (hay(ATRAS) ? 1 : 0),
    lado: (hay(DERECHA) ? 1 : 0) - (hay(IZQUIERDA) ? 1 : 0),
    corre: !hay(CAMINA),
  }
}

/** El joystick táctil: cuánto se corrió el dedo desde donde se apoyó, hasta su radio → { adelante, lado }. */
export function joystick(inicio, ahora, radio = RADIO_JOYSTICK_PX, zona = 0) {
  const [dx, dy] = [ahora.x - inicio.x, ahora.y - inicio.y]
  const distancia = Math.hypot(dx, dy)
  if (distancia <= zona) return { adelante: 0, lado: 0 }
  const f = Math.min(1, (distancia - zona) / (radio - zona)) / distancia
  return { adelante: -dy * f || 0, lado: dx * f || 0 }
}

/**
 * Dónde se entra a pie: donde mira la cámara (`{ x, z, dist }`) si está cerca, si no, la plaza; si ese lugar
 * choca, el primero que no en anillos cada vez más lejos: de 1 m hasta BUSCAR_FINO_M y, desde ahí, de PASO_GRUESO_M hasta
 * LEJOS_M. Es el más cercano salvo por el paso del anillo.
 */
export function puntoDeEntrada({ x, z, dist }, chocaEn) {
  const [cx, cz] = dist > LEJOS_M ? [0, 0] : [x, z]
  if (!chocaEn(cx, cz)) return { x: cx, z: cz }
  for (let r = 1; r <= LEJOS_M;) {
    const paso = r < BUSCAR_FINO_M ? 1 : PASO_GRUESO_M
    const pasos = Math.max(8, Math.round((2 * Math.PI * r) / paso))
    for (let k = 0; k < pasos; k++) {
      const a = (2 * Math.PI * k) / pasos
      const [px, pz] = [cx + r * Math.cos(a), cz + r * Math.sin(a)]
      if (!chocaEn(px, pz)) return { x: px, z: pz }
    }
    r += paso
  }
  return { x: cx, z: cz }
}
