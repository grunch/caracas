/**
 * El pak de la ciudad, repartido entre los workers antes de mandarlo (#422, C1). Antes cada worker recibía una copia
 * del pak entero y preparaba las ~21.000 casas (prepararCasas: leer, simplificar las huellas, armar los índices)
 * para levantar después solo una de cada `de` baldosas: con 4 workers, la preparación se pagaba 4 veces y el pak se
 * clonaba 4 veces. Ahora cada uno recibe solo las casas de sus baldosas y las del halo: las vecinas que sus casas
 * miran para decidir qué lados dan a la calle y dónde vuela el alero (src/ciudad.js). Con ellas, cada baldosa sale
 * idéntica a la de antes.
 *
 * Hasta dónde mira una casa, en metros del mundo (src/ciudad.js):
 * - el rectángulo de su lote: el del marco del pak (con alas) o uno girado que envuelve la huella, que cabe en el
 *   círculo de radio √2·R alrededor del centro de la caja de la huella (R, la media diagonal de esa caja); el frente
 *   puede correrse hasta A_LA_LINEA_M (1,5 m) a la línea de fachada;
 * - las sondas de los lados libres, a SONDAS_M (hasta 4 m) de ese rectángulo; las vecinas, a CERCA_M (2 m) de la
 *   caja de la huella; el entorno del alero, a 0,8 m.
 * HALO_M cubre todo eso con margen. Lógica pura, sin three.js.
 */
import { anilloDelPak, centroDelAnillo, EPOCAS_HISTORIA } from './ciudad.js'
import { repartirEnBaldosas, LADO_BALDOSA_M } from './baldosas.js'
import { CAMPOS_MARCO, CAMPOS_ALA } from './alas.js'

export const HALO_M = 8
// las partes del pak que van una por techo, y cuántos números lleva cada una
const POR_TECHO = { vida: 1, historia: EPOCAS_HISTORIA, historia1946: 1, vuelos: 1, paletas: 1 }

const unir = (a, b) => { a[0] = Math.min(a[0], b[0]); a[1] = Math.min(a[1], b[1]); a[2] = Math.max(a[2], b[2]); a[3] = Math.max(a[3], b[3]); return a }

/** Dónde empieza el marco de cada techo en `marcos` (fila k·CAMPOS_MARCO), o -1 si no tiene. */
function filasDeMarco(marcos, n) {
  const filas = new Int32Array(n).fill(-1)
  for (let k = 0; k < marcos.length; k += CAMPOS_MARCO) filas[marcos[k]] = k
  return filas
}

/**
 * Hasta dónde puede mirar la casa `t` (sin el halo), como caja [x0, z0, x1, z1]: el círculo que envuelve cualquier
 * rectángulo girado de su huella (`caja`) y, si tiene marco, su lote del pak.
 */
function alcanceDe(caja, marcos, fila, coords, metro) {
  const [cx, cz] = [(caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2]
  const r = Math.SQRT2 * Math.hypot(caja[2] - cx, caja[3] - cz)
  const alcance = [cx - r, cz - r, cx + r, cz + r]
  if (fila < 0) return alcance
  const { x, z } = coords.aMundo(marcos[fila + 1], marcos[fila + 2])
  const [eux, euy, a, f] = [marcos[fila + 3], marcos[fila + 4], marcos[fila + 5] * metro, marcos[fila + 6] * metro]
  for (let esquina = 0; esquina < 4; esquina++) {
    const [u, v] = [esquina === 1 || esquina === 2 ? a : 0, esquina >= 2 ? f : 0]
    const [px, pz] = [x + u * eux - v * euy, z + u * euy + v * eux]
    if (px < alcance[0]) alcance[0] = px
    if (pz < alcance[1]) alcance[1] = pz
    if (px > alcance[2]) alcance[2] = px
    if (pz > alcance[3]) alcance[3] = pz
  }
  return alcance
}

/** Solo los techos `numeros` (del pak, en orden) del pak, con los marcos y las alas renumerados. */
function subconjunto(datos, numeros, filas) {
  const { vertices, techos, marcos = null, alas = null } = datos
  let largo = 0
  for (const n of numeros) largo += techos[n * 4 + 1] * 2
  const suyos = { vertices: new Float32Array(largo), techos: new Uint32Array(numeros.length * 4) }
  let escrito = 0
  numeros.forEach((n, k) => {
    const [inicio, cuantos] = [techos[n * 4], techos[n * 4 + 1]]
    suyos.vertices.set(vertices.subarray(inicio * 2, (inicio + cuantos) * 2), escrito * 2)
    suyos.techos.set([escrito, cuantos, techos[n * 4 + 2], techos[n * 4 + 3]], k * 4)
    escrito += cuantos
  })
  for (const [nombre, ancho] of Object.entries(POR_TECHO)) {
    const origen = datos[nombre]
    if (!origen) continue
    const destino = new origen.constructor(numeros.length * ancho)
    numeros.forEach((n, k) => destino.set(origen.subarray(n * ancho, (n + 1) * ancho), k * ancho))
    suyos[nombre] = destino
  }
  if (!marcos || !alas) return suyos
  let [conMarco, cuantasAlas] = [0, 0]
  for (const n of numeros) if (filas[n] >= 0) { conMarco++; cuantasAlas += marcos[filas[n] + 10] }
  suyos.marcos = new Float32Array(conMarco * CAMPOS_MARCO)
  suyos.alas = new Float32Array(cuantasAlas * CAMPOS_ALA)
  let [m, a] = [0, 0]
  numeros.forEach((n, k) => {
    const fila = filas[n]
    if (fila < 0) return
    const [primera, cuantas] = [marcos[fila + 9], marcos[fila + 10]]
    suyos.marcos.set(marcos.subarray(fila, fila + CAMPOS_MARCO), m * CAMPOS_MARCO)
    suyos.marcos[m * CAMPOS_MARCO] = k
    suyos.marcos[m * CAMPOS_MARCO + 9] = a
    suyos.alas.set(alas.subarray(primera * CAMPOS_ALA, (primera + cuantas) * CAMPOS_ALA), a * CAMPOS_ALA)
    m++
    a += cuantas
  })
  return suyos
}

/**
 * El pak repartido en `de` partes, como las repartía antes cada worker (una de cada `de` baldosas, por cercanía a
 * la plaza): [{ datos, baldosas: [{ id, numeros }], numeros }], con los `numeros` de cada baldosa las casas a levantar,
 * contadas en los `datos` de su parte, y los `numeros` de la parte los techos del pak que lleva, en orden. Con una sola parte, el pak como vino y `baldosas` null (el worker las reparte).
 * `halo`: los metros de más alrededor de lo que miran las casas (-Infinity: ninguna vecina; solo para los tests).
 */
export function repartirDatos(datos, coords, de, opciones) {
  if (de <= 1) return [{ datos, baldosas: null }]
  const reparto = crearReparto(datos, coords, de, opciones)
  return Array.from({ length: de }, (_, parte) => reparto.parte(parte))
}

/**
 * Lo mismo, de a una parte: `parte(k)` arma la parte k (repartirDatos). Así quien reparte en el hilo de la página
 * puede mandar cada parte apenas está y cederle el hilo a la página entre una y otra.
 */
export function crearReparto(datos, coords, de, { halo = HALO_M } = {}) {
  const { vertices, techos, marcos = null, alas = null } = datos
  const n = techos.length / 4
  const filas = marcos && alas ? filasDeMarco(marcos, n) : new Int32Array(n).fill(-1)
  const metro = coords.aMundo(1, 0).x - coords.aMundo(0, 0).x
  const casas = []
  const cajas = new Float64Array(n * 4) // la caja de cada huella: x0, z0, x1, z1
  let lejos = 0 // lo más que se aleja una huella de su centro (para saber en qué baldosas buscar vecinas)
  const sinHuella = [] // las casas de menos de 3 vértices: no se levantan, pero la parte 0 las suprime (abajo)
  for (let t = 0; t < n; t++) {
    const [inicio, cuantos] = [techos[t * 4], techos[t * 4 + 1]]
    // sin huella (menos de 3 vértices), la casa no se levanta ni es vecina de nadie (src/ciudad.js)
    if (cuantos < 3) { casas.push({ huella: null }); sinHuella.push(t); continue }
    // el centro, con las mismas cuentas que centroDelAnillo (src/ciudad.js): de él sale la baldosa
    let [sx, sz, x0, z0, x1, z1] = [0, 0, Infinity, Infinity, -Infinity, -Infinity]
    for (let k = 0; k < cuantos; k++) {
      const { x, z } = coords.aMundo(vertices[(inicio + k) * 2], vertices[(inicio + k) * 2 + 1])
      sx = sx + x / cuantos
      sz = sz + z / cuantos
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (z < z0) z0 = z
      if (z > z1) z1 = z
    }
    const caja = [x0, z0, x1, z1]
    cajas.set(caja, t * 4)
    lejos = Math.max(lejos, sx - x0, x1 - sx, sz - z0, z1 - sz)
    casas.push({ huella: true, centro: [sx, sz], alcance: alcanceDe(caja, marcos, filas[t], coords, metro) })
  }
  const baldosas = repartirEnBaldosas(casas)
  const porClave = new Map(baldosas.map((b) => [b.id, b]))
  // las casas de otras baldosas cuya huella pisa la zona [x0, z0, x1, z1]: solo pueden ser de las baldosas a menos
  // de `lejos` de ella
  const vecinasEn = (zona, propia, llevar) => {
    const [i0, i1] = [Math.floor((zona[0] - lejos) / LADO_BALDOSA_M), Math.floor((zona[2] + lejos) / LADO_BALDOSA_M)]
    const [j0, j1] = [Math.floor((zona[1] - lejos) / LADO_BALDOSA_M), Math.floor((zona[3] + lejos) / LADO_BALDOSA_M)]
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const otra = porClave.get(`${i},${j}`)
        if (!otra || otra === propia) continue
        for (const t of otra.numeros) {
          const k = t * 4
          if (zona[0] <= cajas[k + 2] && cajas[k] <= zona[2] && zona[1] <= cajas[k + 3] && cajas[k + 1] <= zona[3]) llevar.add(t)
        }
      }
    }
  }
  const parte = (parte) => {
    const mias = baldosas.filter((_, k) => k % de === parte)
    const llevar = new Set()
    for (const baldosa of mias) {
      for (const t of baldosa.numeros) llevar.add(t)
      if (halo === -Infinity) continue
      const zona = [Infinity, Infinity, -Infinity, -Infinity]
      for (const t of baldosa.numeros) unir(zona, casas[t].alcance)
      vecinasEn([zona[0] - halo, zona[1] - halo, zona[2] + halo, zona[3] + halo], baldosa, llevar)
    }
    // las casas sin huella no están en ninguna baldosa, pero chocan al caminar si quedan en pie (src/a-pie.js): la
    // parte 0 las lleva para suprimirlas como el pak entero (src/ciudad-partes.js), sin levantarlas
    if (parte === 0) for (const t of sinHuella) llevar.add(t)
    const numeros = Int32Array.from(llevar).sort()
    const local = new Map()
    numeros.forEach((t, k) => local.set(t, k))
    return {
      datos: subconjunto(datos, numeros, filas),
      numeros, // de qué techos del pak son las casas de la parte (para devolverle a la página su vida: src/ciudad-pedido.js)
      baldosas: mias.map(({ id, numeros: suyas }) => ({ id, numeros: suyas.map((t) => local.get(t)) })),
    }
  }
  return { parte }
}
