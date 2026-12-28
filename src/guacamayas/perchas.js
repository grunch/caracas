/**
 * Las perchas de las guacamayas: qué cumbreras, qué frentes de casa (src/guacamayas/perchas-casas.js) y qué copas de árbol las
 * reciben, cuáles ya tienen aves y dónde se para cada una. Todo sale de la semilla de la casa o del árbol: siempre las mismas.
 * Lógica pura.
 */
import { historiaEnEpoca } from '../historia-casa.js'
import { visibleEn, vivo } from '../epocas.js'

export const CAMPOS_PERCHA = 19 // los números de cada percha en la lista de perchasDeCasas
const ENTERRADA_M = 1.3 // lo que una casa en cuesta puede tener bajo tierra (la base de cada vértice en src/shader/vertice.js)
const TENDIDA = 0.47 // sobre una cumbrera el cuerpo se tiende (27°), para que la cola siga al otro faldón y no lo atraviese
const ERGUIDA = 0.06 // en el borde de un frente, casi nada: la cola cuelga libre
const AL_BORDE_M = 0.07 // del filo del alero a las patas
const CON_AVES = 0.55 // qué parte de las perchas ya tiene aves; las demás esperan a las que lleguen volando
const UNA_COPA_DE_CADA = 0.06
const COPA_MINIMA_M = 2 // el radio de la copa: en una mata no se posan
const PAREJA_M = 0.34 // de una a otra, en una pareja
const ORILLA_M = 0.5 // de la punta de la cumbrera a la primera
// azul y amarillo, roja y verde, bandera, maracaná: el orden de ESPECIES (src/guacamayas/esqueleto-datos.js)
const REPARTO = [0.78, 0.87, 0.95, 1]

/** Un número de 0 a 1 que depende solo de `n`. */
export const sorteoDe = (n) => { const x = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return x - Math.floor(x) }
/** La especie que toca con el sorteo `r` (0…1): casi siempre la azul y amarilla. */
export const especieDe = (r) => REPARTO.findIndex((hasta) => r < hasta)

/**
 * La época de un lugar es `{ de, a, frente }`: de cuál a cuál va la línea de tiempo y cuánto pasó por ahí el frente de la ola
 * (0…1). Un valor que cambia con ella va del de una al de la otra sin tocar los de en medio, como en src/shader/vertice.js.
 */
const entreEpocas = ({ de, a, frente }, valorEn) => { const desde = valorEn(de); return desde + (valorEn(a) - desde) * frente }
const laQueRige = ({ de, a, frente }) => (frente < 0.5 ? de : a)
/** Si la casa o el árbol está entero ahí. Lo que solo existió en épocas de en medio se levanta y se hunde en la ola: no cuenta. */
export const viveEn = ({ nace, muere }, epoca) => vivo(nace, muere, entreEpocas(epoca, (e) => e)) > 0.999 && visibleEn(nace, muere, laQueRige(epoca))
/** Si nada cambió de una a otra. */
export const mismaEpoca = (p, q) => p.de === q.de && p.a === q.a && p.frente === q.frente

/**
 * La lista de perchasDeCasas (src/guacamayas/perchas-casas.js), con nombres: las dos puntas `a` y `b` (la y, desde el pie de
 * la casa), el ancla, la vida y la historia de la casa y, si es un frente, su normal hacia la calle, cuánto vuela y cae el
 * alero y cuánto sube el pretil (m); si no, null.
 */
export function leerPerchas(lista) {
  return Array.from({ length: lista.length / CAMPOS_PERCHA }, (_, k) => {
    const [ax, ay, az, bx, by, bz, x, z, nace, muere, semilla, info, h0, h1, nx, nz, vuelo, caida, pretil] = lista.subarray(k * CAMPOS_PERCHA, (k + 1) * CAMPOS_PERCHA)
    return {
      a: [ax, ay, az], b: [bx, by, bz], ancla: [x, z], nace, muere, semilla, pisos: info % 256, historia: [h0, h1, Math.floor(info / 256)],
      frente: nx || nz ? { n: [nx, nz], vuelo, caida, pretil } : null,
    }
  })
}

const llevaPretil = (estilo) => estilo >= 1 && estilo <= 3 // conPretil, en src/shader/comun.js

/**
 * Una percha en la casa que describe leerPerchas. En una cumbrera miran de través, hacia uno de los dos faldones. En un
 * frente se paran en el filo del alero, mirando a la casa (la cola cuelga sobre la calle), o encima del pretil si la fachada
 * de la época lo lleva, y ahí también de cara a la calle.
 */
export function perchaDeCasa({ a, b, ancla, nace, muere, semilla, pisos, historia, frente }) {
  const x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2
  const escalaPisos = (epoca) => entreEpocas(epoca, (e) => historiaEnEpoca(historia, e).pisos) / Math.max(pisos, 1)
  const comun = { x, z, a, b, ancla, nace, muere, semilla, escalaPisos }
  const id = `${Math.round(x * 10)},${Math.round(z * 10)},${nace}`
  if (!frente) {
    const deTraves = Math.atan2(b[0] - a[0], b[2] - a[2]) + (sorteoDe(semilla + 0.3) < 0.5 ? 1 : -1) * Math.PI / 2
    return {
      ...comun, id: `c${id}`, tipo: 'cumbrera', inclina: TENDIDA, rumbo: deTraves + (sorteoDe(semilla + 0.7) - 0.5) * 0.3, conAves: sorteoDe(semilla + 0.1) < CON_AVES,
      deVuelta: () => 0.14, // de tanto en tanto, una le da la espalda al resto
    }
  }
  const { n: [nx, nz], vuelo, caida, pretil } = frente, afuera = Math.max(0, vuelo - AL_BORDE_M)
  const conPretil = (e) => (pretil > 0 && llevaPretil(historiaEnEpoca(historia, e).estilo) ? 1 : 0)
  const alero = [nx * afuera, nz * afuera, vuelo > 0 ? (-caida * afuera) / vuelo : 0]
  return {
    ...comun, id: `f${id}`, tipo: 'frente', inclina: ERGUIDA, rumbo: Math.atan2(-nx, -nz), conAves: sorteoDe(semilla + 0.9) < CON_AVES,
    deVuelta: (epoca) => 0.5 * conPretil(laQueRige(epoca)),
    /** Cuánto se aparta la percha de la pared, hacia la calle, y cuánto sube sobre ella: del filo del alero a lo alto del pretil. */
    borde: (epoca) => { const p = entreEpocas(epoca, conPretil); return alero.map((v, k) => v * (1 - p) + (k === 2 ? pretil * p : 0)) },
  }
}

/** Lo que abulta la copa por su semilla: el mismo de la geometría de src/arboles.js, con el radio en 1. */
const altoDeCopa = (s) => 2.6 + 0.16 * Math.sin(s) * Math.sin(1.7 * s) + 0.1 * Math.sin(7 + 2.3 * s)

/**
 * Las copas donde se posan, de los grupos de árboles (arboles.userData.grupos, src/arboles.js). El árbol saca parte de su
 * alto de un sorteo que solo conoce la GPU: aquí va lo seguro, y `altoCopa` es lo que el vértice le puede sumar.
 */
export function perchasDeArboles(grupos, { una = UNA_COPA_DE_CADA } = {}) {
  const perchas = []
  for (const { cerca } of grupos.filter((g) => !g.silvestre)) {
    const m = cerca.instanceMatrix.array, vida = cerca.geometry.attributes.aArbol.array
    for (let i = 0; i < cerca.count; i++) { // son decenas de miles, de una vez: sin un arreglo por árbol
      const radio = m[i * 16], x = m[i * 16 + 12], z = m[i * 16 + 14], semilla = vida[i * 4 + 2]
      if (radio < COPA_MINIMA_M) continue
      const sorteo = sorteoDe(x * 0.37 + z * 1.13 + semilla)
      if (sorteo >= una) continue
      const alto = altoDeCopa(semilla) * radio
      perchas.push({
        id: `a${Math.round(x * 10)},${Math.round(z * 10)},${vida[i * 4]}`, tipo: 'copa', x, z, radio, alto: 0.9 * alto, altoCopa: 0.25 * alto, semillaCopa: semilla,
        nace: vida[i * 4], muere: vida[i * 4 + 1], semilla: Math.round(sorteo * 1e6), inclina: 0.12, rumbo: sorteoDe(x + z) * 2 * Math.PI,
        conAves: sorteoDe(x - z) < CON_AVES, deVuelta: () => 0.14,
      })
    }
  }
  return perchas
}

/** Cuántos metros de percha hay para pararse. */
const largoUtil = (p) => (p.tipo === 'copa' ? p.radio * 0.7 : Math.hypot(p.b[0] - p.a[0], p.b[2] - p.a[2]))

/** Dónde se paran `cuantas` en la percha: la fracción `t` de su largo de cada una, de a parejas. */
export function lugaresEn(percha, cuantas, semilla = percha.semilla) {
  const largo = largoUtil(percha), orilla = Math.min(ORILLA_M, largo / 5)
  const caben = Math.max(1, Math.min(cuantas, Math.floor((largo - 2 * orilla) / PAREJA_M) + 1))
  const metros = [0]
  for (let k = 1; k < caben; k++) metros.push(metros[k - 1] + PAREJA_M * (k % 2 ? 1 : 1.8 + 1.6 * sorteoDe(semilla + k)))
  const sobra = largo - 2 * orilla - metros.at(-1)
  const [desde, junta] = sobra >= 0 ? [orilla + sobra * sorteoDe(semilla + 5.5), 1] : [orilla, (largo - 2 * orilla) / metros.at(-1)]
  return metros.map((m) => (desde + m * junta) / largo)
}

/** Las aves que tiene la percha desde siempre: casi siempre una pareja, de una misma especie. */
export function posadasEn(percha) {
  const { semilla } = percha
  const r = sorteoDe(semilla + 2.2), cuantas = r < 0.2 ? 1 : r < 0.8 ? 2 : r < 0.9 ? 3 : 4
  const especie = especieDe(sorteoDe(semilla + 3.1))
  return lugaresEn(percha, cuantas).map((t, k) => ({
    id: `${percha.id}#${k}`, t, especie, azar: sorteoDe(semilla + k * 1.9), gira: (sorteoDe(semilla + k * 3.3) - 0.5) * 0.35, vuelta: sorteoDe(semilla + k * 7.7),
  }))
}

/** Hacia dónde mira en la `epoca`: la que llegó volando, como quedó; las demás, casi siempre al mismo lado que su pareja. */
export const rumboDePosada = (percha, { gira, vuelta = 1 }, epoca) => percha.rumbo + gira + (vuelta < percha.deVuelta(epoca) ? Math.PI : 0)

/** El punto del mundo donde agarra la percha el ave `{ t }`, en la `epoca`, sobre el terreno `suelo(x, z)`. */
export function puntoDePosada(percha, { t }, { epoca, suelo }) {
  if (percha.tipo === 'copa') {
    const lado = (t - 0.5) * percha.radio * 0.7
    const x = percha.x + Math.cos(percha.rumbo) * lado, z = percha.z - Math.sin(percha.rumbo) * lado
    return [x, suelo(percha.x, percha.z) + percha.alto - (0.42 * lado * lado) / percha.radio, z]
  }
  const { ancla } = percha, [dx, dz, dy] = percha.borde?.(epoca) ?? [0, 0, 0]
  const [a, b] = [percha.a, percha.b].map(([x, y, z]) => [x + dx, y + dy, z + dz])
  const base = suelo(ancla[0], ancla[1]), sube = percha.escalaPisos(epoca)
  const alto = (p) => Math.max(base, suelo(p[0], p[2]) - ENTERRADA_M) + p[1] * sube
  const [ya, yb] = [alto(a), alto(b)]
  return [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t, a[2] + (b[2] - a[2]) * t]
}

const CELDA_M = 64

/** Las perchas de toda la ciudad, por celdas: para preguntar por las de alrededor sin recorrerlas todas. */
export function crearPerchero() {
  const celdas = new Map(), puestas = new Set(), cuantas = { cumbrera: 0, frente: 0, copa: 0 }
  const celda = (v) => Math.floor(v / CELDA_M)
  return {
    cuantas,
    agregar(perchas) {
      for (const p of perchas) {
        if (puestas.has(p.id)) continue
        puestas.add(p.id)
        cuantas[p.tipo]++
        const clave = `${celda(p.x)},${celda(p.z)}`
        if (!celdas.has(clave)) celdas.set(clave, [])
        celdas.get(clave).push(p)
      }
    },
    /** Las que están a `radio` metros o menos de (x, z), de la más cercana a la más lejana. */
    cerca(x, z, radio) {
      const salida = []
      for (let i = celda(x - radio); i <= celda(x + radio); i++) {
        for (let j = celda(z - radio); j <= celda(z + radio); j++) {
          for (const p of celdas.get(`${i},${j}`) ?? []) { const d = Math.hypot(p.x - x, p.z - z); if (d <= radio) salida.push([d, p]) }
        }
      }
      return salida.sort((p, q) => p[0] - q[0]).map(([, p]) => p)
    },
  }
}
