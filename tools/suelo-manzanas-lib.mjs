import {DIST_MAX_M,BANDA_CALLE_M} from '../src/manzanas/medidas-suelo.js'
export {DIST_MAX_M,BANDA_CALLE_M} from '../src/manzanas/medidas-suelo.js'
import { ANCHO_CALLE_1772_M } from './manzanas-1772-lib.mjs'
import { alSegmento } from './calles-epoca-lib.mjs'
// El suelo verde de las manzanas de cada época: de los contornos de manzana del generador (el límite real con sus huecos)
// (fuentes/derivados/epocas/manzanas-<año>-informe.json, px del plano base) a un campo de distancia firmada por
// época, uno por canal (R 1772 · G 1843 · B 1889). Cada texel dice a cuántos metros está el borde de manzana más
// cercano: positivo adentro (patios, solares, jardines de las casas: verde) y negativo afuera (calle: tierra; más
// lejos que BANDA_CALLE_M, terreno desocupado: verde). Las plazas de la época se despejan: quedan como calle,
// como estaban. El shader (src/shader/suelo-manzanas.js) lo lee; nada viene de la segmentación de 1936 (I1772-008).
// Lógica pura, sin efectos.

/** Metros por texel del campo que se publica. */
export const M_POR_PX = 2
/** Metros por texel de la máscara fina con que se mide la distancia (se promedia de a 2×2 al publicar). */
export const M_FINO = 1
/** Hasta dónde se guarda la distancia (m), a cada lado del borde. */

/** Afuera de las manzanas, hasta esta distancia es calle (tierra); más lejos, terreno desocupado (verde). */

/** Un claro mayor que esto (m²) es campo abierto, no una plaza: no se despeja. */
export const PLAZA_MAX_M2 = 30000
/**
 * Las épocas con suelo verde y su canal. Sus plazas no se tocan: siguen como calle (la Plaza Mayor, mercado de
 * tierra; desde 1889, el jardín que dibuja su hito).
 */
export const EPOCAS_SUELO = Object.freeze([
  Object.freeze({ año: 1772, epoca: 1 }),
  Object.freeze({ año: 1843, epoca: 2 }),
  Object.freeze({ año: 1889, epoca: 3 }),
])

const esCoordenada = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)

const anillo = (puntos) => Object.freeze(puntos.map((p) => Object.freeze([...p])))

/**
 * Las manzanas de un informe, validadas y congeladas: cada una, sus anillos ([contorno, ...huecos]). El contorno es
 * el límite real (`limite`, con sus `huecos`: el generador recorta las casas contra él) y, si no lo hay, el
 * rectángulo del plan (`poligono`). Salta los anillos de menos de tres puntos y las manzanas sin contorno.
 */
export function poligonosDeInforme(informe) {
  if (!Array.isArray(informe?.manzanas)) throw new Error('informe de manzanas: falta la lista de manzanas')
  const manzanas = []
  for (const m of informe.manzanas) {
    const contorno = Array.isArray(m.limite) && m.limite.length >= 3 ? m.limite : m.poligono
    if (!Array.isArray(contorno) || contorno.length < 3) continue
    const anillos = [contorno, ...(Array.isArray(m.limite) ? (m.huecos ?? []) : [])]
    if (!anillos.every((a) => Array.isArray(a) && a.every(esCoordenada))) throw new Error(`manzana ${m.id}: hay una coordenada que no es un par de números`)
    manzanas.push(Object.freeze(anillos.filter((a) => a.length >= 3).map(anillo)))
  }
  return Object.freeze(manzanas)
}

/** [x0, y0, x1, y1] en px enteros del plano: todas las manzanas (de anillos) de todas las épocas, con DIST_MAX_M de margen. */
export function cajaDeManzanas(manzanasPorEpoca, metro) {
  const margen = DIST_MAX_M / metro
  // sin Math.min(...): los límites reales traen decenas de miles de vértices
  const [x0, y0, x1, y1] = manzanasPorEpoca.flat(3).reduce(([a, b, c, d], [x, y]) =>
    [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [Infinity, Infinity, -Infinity, -Infinity])
  return [Math.floor(x0 - margen), Math.floor(y0 - margen), Math.ceil(x1 + margen), Math.ceil(y1 + margen)]
}

/**
 * Llena cada manzana en la máscara: par-impar por fila con todos sus anillos juntos, así sus huecos quedan
 * afuera. Las manzanas que se pisan se suman, no se restan.
 */
function rellenar(mascara, ancho, alto, manzanas, aTexel) {
  for (const anillos of manzanas) {
    const lados = anillos.flatMap((a) => {
      const p = a.map(aTexel)
      return p.map((q, k) => [q, p[(k + 1) % p.length]])
    })
    const ys = lados.map(([a]) => a[1])
    const j0 = Math.max(0, Math.floor(Math.min(...ys)))
    const j1 = Math.min(alto - 1, Math.ceil(Math.max(...ys)))
    for (let j = j0; j <= j1; j++) {
      const y = j + 0.5
      const cortes = []
      for (const [a, b] of lados) {
        if ((a[1] <= y) !== (b[1] <= y)) cortes.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
      }
      cortes.sort((u, v) => u - v)
      for (let c = 0; c + 1 < cortes.length; c += 2) {
        const i0 = Math.max(0, Math.ceil(cortes[c] - 0.5))
        const i1 = Math.min(ancho - 1, Math.floor(cortes[c + 1] - 0.5))
        for (let i = i0; i <= i1; i++) mascara[j * ancho + i] = 1
      }
    }
  }
}

const INF = 1e20

/** Distancia euclídea al cuadrado de una fila (Felzenszwalb y Huttenlocher, 2012), sobre f; escribe en d. */
function edt1d(f, n, d, v, z) {
  let k = 0
  v[0] = 0
  z[0] = -INF
  z[1] = INF
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
    while (s <= z[k]) {
      k--
      s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
    }
    k++
    v[k] = q
    z[k] = s
    z[k + 1] = INF
  }
  k = 0
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]
  }
}

/** Distancia (en texeles, entre centros) de cada texel al texel más cercano con mascara === objetivo. */
function distanciaA(mascara, ancho, alto, objetivo) {
  const n = Math.max(ancho, alto)
  const f = new Float64Array(n)
  const d = new Float64Array(n)
  const v = new Int32Array(n)
  const z = new Float64Array(n + 1)
  const g = new Float64Array(ancho * alto)
  for (let k = 0; k < g.length; k++) g[k] = mascara[k] === objetivo ? 0 : INF
  for (let i = 0; i < ancho; i++) {
    for (let j = 0; j < alto; j++) f[j] = g[j * ancho + i]
    edt1d(f, alto, d, v, z)
    for (let j = 0; j < alto; j++) g[j * ancho + i] = d[j]
  }
  for (let j = 0; j < alto; j++) {
    for (let i = 0; i < ancho; i++) f[i] = g[j * ancho + i]
    edt1d(f, ancho, d, v, z)
    for (let i = 0; i < ancho; i++) g[j * ancho + i] = Math.sqrt(d[i])
  }
  return g
}

/**
 * La distancia firmada a la unión de las manzanas (cada una, sus anillos) sobre la caja (px del plano): { ancho, alto, pasoX, pasoY,
 * distancias } con un Float32 por texel de M_POR_PX (fila 0 al norte), en metros, positiva adentro, saturada en
 * ±DIST_MAX_M. Se mide en una máscara de M_FINO y se promedia: la distancia a un borde recto es lineal.
 */
export function distanciaFirmada(manzanas, caja, { metro }) {
  const [x0, y0, x1, y1] = caja
  const factor = Math.round(M_POR_PX / M_FINO)
  const ancho = Math.ceil((x1 - x0) * metro / M_POR_PX)
  const alto = Math.ceil((y1 - y0) * metro / M_POR_PX)
  // el shader estira la textura sobre la caja exacta: el paso real de cada eje (≤ M_POR_PX), no M_POR_PX
  const pasoX = (x1 - x0) * metro / ancho
  const pasoY = (y1 - y0) * metro / alto
  const [anchoF, altoF] = [ancho * factor, alto * factor]
  const [pasoFX, pasoFY] = [pasoX / factor, pasoY / factor]
  const mascara = new Uint8Array(anchoF * altoF)
  rellenar(mascara, anchoF, altoF, manzanas, ([x, y]) => [(x - x0) * metro / pasoFX, (y - y0) * metro / pasoFY])
  const hastaAfuera = distanciaA(mascara, anchoF, altoF, 0)
  const hastaAdentro = distanciaA(mascara, anchoF, altoF, 1)
  const pasoF = (pasoFX + pasoFY) / 2
  const distancias = new Float32Array(ancho * alto)
  for (let j = 0; j < alto; j++) {
    for (let i = 0; i < ancho; i++) {
      let suma = 0
      for (let b = 0; b < factor; b++) {
        for (let a = 0; a < factor; a++) {
          const k = (j * factor + b) * anchoF + i * factor + a
          // el borde pasa a medio texel del centro del último texel de cada lado
          suma += mascara[k] ? (hastaAfuera[k] - 0.5) * pasoF : -(hastaAdentro[k] - 0.5) * pasoF
        }
      }
      distancias[j * ancho + i] = Math.max(-DIST_MAX_M, Math.min(DIST_MAX_M, suma / (factor * factor)))
    }
  }
  return { ancho, alto, pasoX, pasoY, distancias }
}

/** Cuánto entra la calle bajo el muro (m): casi un texel, para que no asome una franja verde al pie de la fachada. */
const BAJO_EL_MURO_M = 1.5
/** La franja que sobra entre el borde de una manzana y la fachada de un hito, si no pasa de esto (m), es calle. */
const FRANJA_MAX_M = 5
/**
 * Alrededor de un hito con cuadra propia la calle llega a DIST_MAX_M y no a BANDA_CALLE_M: entre edificios públicos hay
 * más de dos bandas (la Universidad quedó unos 14 m detrás de su cuadra de 1772) y sobraba una tira de campo.
 */
const CALLE_ANCHA = BANDA_CALLE_M / DIST_MAX_M

/** Los recintos de los hitos en pie en la época e (su planta y lo que reservan); `hitos`, de src/hitos/plantas.js. */
export function recintosDeHitos(hitos, e) {
  return hitos.filter((h) => (h.nace ?? 1) <= e && (!h.muere || e < h.muere)).flatMap((h) => [...h.planta, ...(h.suprime ?? [])])
}

/**
 * Los recintos, en la época e, de los hitos que ocupan una cuadra entera: el generador la retiró de las manzanas
 * (`retiradasPorHito`, docs/manzanas-hitos.md).
 */
export function recintosEnCuadraPropia(informe, hitos, e) {
  const ids = new Set((informe.retiradasPorHito ?? []).flatMap((m) => m.hitos ?? []))
  return recintosDeHitos(hitos.filter((h) => ids.has(h.id)), e)
}

/** Si (x, y) cae adentro de los anillos, par-impar: un hueco queda afuera. */
const adentroDe = (lados, x, y) => lados.reduce((si, [[ax, ay], [bx, by]]) => (
  (ay <= y) !== (by <= y) && x < ax + ((y - ay) / (by - ay)) * (bx - ax) ? !si : si), false)

/**
 * Los texeles adentro de la unión con sus ocho vecinos también adentro: ahí el borde más cercano es la costura entre dos
 * piezas pegadas y no un muro, y pasan a estar a BAJO_EL_MURO_M o más.
 */
function sinCosturas(distancias, ancho) {
  const vecinos = [-ancho - 1, -ancho, -ancho + 1, -1, 1, ancho - 1, ancho, ancho + 1]
  return distancias.map((d, k) => (d > -0.5 && d < BAJO_EL_MURO_M && vecinos.every((v) => distancias[k + v] > 0) ? BAJO_EL_MURO_M : d))
}

/**
 * La distancia firmada (m) de cada texel a la unión de unos pocos polígonos, cada uno con sus anillos. Recorre solo los
 * alrededores de cada uno: distanciaFirmada mide la hoja entera y aquí costaría un minuto más por paso.
 */
function distanciaCercana({ ancho, alto, pasoX, pasoY }, caja, poligonos, metro) {
  const distancias = new Float32Array(ancho * alto).fill(-DIST_MAX_M)
  const tramo = (valores, paso, n) => [Math.max(0, Math.floor((Math.min(...valores) - DIST_MAX_M) / paso)),
    Math.min(n - 1, Math.ceil((Math.max(...valores) + DIST_MAX_M) / paso))]
  for (const anillos of poligonos) {
    const enMetros = anillos.map((a) => a.map(([x, y]) => [(x - caja[0]) * metro, (y - caja[1]) * metro]))
    const lados = enMetros.flatMap((a) => a.map((p, k) => [p, a[(k + 1) % a.length]]))
    const [i0, i1] = tramo(enMetros[0].map(([x]) => x), pasoX, ancho)
    const [j0, j1] = tramo(enMetros[0].map(([, y]) => y), pasoY, alto)
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const [x, y] = [(i + 0.5) * pasoX, (j + 0.5) * pasoY]
      const borde = lados.reduce((d, [a, b]) => Math.min(d, alSegmento(x, y, a, b)), DIST_MAX_M)
      const k = j * ancho + i
      distancias[k] = Math.max(distancias[k], adentroDe(lados, x, y) ? borde : -borde)
    }
  }
  return sinCosturas(distancias, ancho)
}

/**
 * El campo con la calle que rodea a los hitos que ocupan una cuadra entera. Esa cuadra no está en la lista de manzanas
 * (no lleva casas), y sin ella su calle queda lejos de todo y se pinta de campo: así salía de césped la que va entre el
 * Capitolio y la Universidad. Adentro del recinto (claustros, jardines, plazas) queda como estaba. No toca `campo`.
 */
export function conCalleDeHitos(campo, caja, recintos, { metro }) {
  if (!recintos.length) return campo
  const aRecinto = distanciaCercana(campo, caja, recintos.map((p) => [p]), metro)
  const distancias = Float32Array.from(campo.distancias, (d, k) => {
    const muro = aRecinto[k] - BAJO_EL_MURO_M
    return muro < 0 && muro > -DIST_MAX_M ? Math.max(d, muro * CALLE_ANCHA) : d
  })
  return { ...campo, distancias }
}

/**
 * El campo sin la franja verde que asoma entre la calle y las fachadas: el borde de la manzana entra BAJO_EL_MURO_M, y
 * delante de un hito es calle lo que sobra entre ese borde y su recinto si no pasa de FRANJA_MAX_M. Los dos lados del
 * borde se corren juntos: un salto en el cero dejaría el filo dentado al interpolar. No toca `campo`.
 */
export function sinFranjaAlPie(campo, caja, recintos, { metro }) {
  const aRecinto = distanciaCercana(campo, caja, recintos.map((p) => [p]), metro)
  const distancias = Float32Array.from(campo.distancias, (d, k) => {
    if (d <= 0) return Math.min(d, -BAJO_EL_MURO_M)
    const solar = d - BAJO_EL_MURO_M
    // del borde de la manzana al punto y del punto al recinto: el ancho de la franja
    return aRecinto[k] < BAJO_EL_MURO_M ? Math.min(solar, d - aRecinto[k] - FRANJA_MAX_M) : solar
  })
  return { ...campo, distancias }
}

/** El nombre de una marca en la época e (el último que rige), como src/marcas.js. */
function nombreEnEpoca(marca, e) {
  const lista = marca.nombres ?? [[-Infinity, marca.nombre]]
  return lista.filter(([desde]) => desde <= e).at(-1)?.[1] ?? null
}

/**
 * Las plazas en pie en la época e (marcas de src/marcas-datos.js cuyo nombre en esa época dice «Plaza» o
 * «Plazuela»): [{ id, x, y }] en px del plano. La posición de las que apuntan a un hito sale del hito.
 */
export function plazasDeEpoca(marcas, hitos, e) {
  const porId = new Map(hitos.map((h) => [h.id, h]))
  const plazas = []
  for (const m of marcas) {
    const hito = m.hito ? porId.get(m.hito) : null
    if (m.hito && !hito) throw new Error(`marca ${m.id}: hito desconocido "${m.hito}"`)
    const nace = m.nace ?? hito?.nace ?? 1
    const muere = m.muere ?? 0
    const viva = nace <= e && (muere === 0 || e < muere)
    if (!viva || !/\bplaz(a|uela)\b/i.test(nombreEnEpoca(m, e) ?? '')) continue
    plazas.push({ id: m.id, x: m.x ?? hito.x, y: m.y ?? hito.y })
  }
  return plazas
}

/**
 * Un campo nuevo donde cada plaza queda como calle: el claro (texeles conexos más lejos que BANDA_CALLE_M de toda
 * manzana) que contiene su punto pasa a −BANDA_CALLE_M / 2, si no supera maxM2. No toca `campo`.
 */
export function despejarPlazas(campo, caja, plazas, { metro, maxM2 = PLAZA_MAX_M2 }) {
  const { ancho, alto, pasoX, pasoY } = campo
  const distancias = Float32Array.from(campo.distancias)
  const abierto = (k) => distancias[k] < -BANDA_CALLE_M
  const maxTexeles = maxM2 / (pasoX * pasoY)
  for (const { x, y } of plazas) {
    const i = Math.floor(((x - caja[0]) * metro) / pasoX)
    const j = Math.floor(((y - caja[1]) * metro) / pasoY)
    if (i < 0 || j < 0 || i >= ancho || j >= alto || !abierto(j * ancho + i)) continue
    const visto = new Uint8Array(ancho * alto)
    const claro = [j * ancho + i]
    visto[claro[0]] = 1
    for (let c = 0; c < claro.length && claro.length <= maxTexeles; c++) {
      const k = claro[c]
      const [ki, kj] = [k % ancho, Math.floor(k / ancho)]
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [ni, nj] = [ki + di, kj + dj]
        const n = nj * ancho + ni
        if (ni < 0 || nj < 0 || ni >= ancho || nj >= alto || visto[n] || !abierto(n)) continue
        visto[n] = 1
        claro.push(n)
      }
    }
    if (claro.length > maxTexeles) continue
    for (const k of claro) distancias[k] = -BANDA_CALLE_M / 2
  }
  return { ...campo, distancias }
}

/** Medio ancho de una calle de 1772 (m): diez varas entre fachadas (docs/casas-1772.md). */
export const MEDIA_CALLE_M = ANCHO_CALLE_1772_M / 2
/** Hasta dónde llega el suelo de la calle desde su eje cuando la pared está retirada (m): sin franja verde al pie. */
const ALCANCE_FRENTE_M = 30
/** Cuánto crece una plazuela: cierra la rendija que el calce deja entre su contorno y las paredes que la bordean (m). */
const MARGEN_PLAZA_M = 4
/** Lo más hondo que se escribe una calle: lejos de −BANDA_CALLE_M, donde el visor vuelve a pintar verde. */
const FONDO_CALLE_M = BANDA_CALLE_M - 4
/** Hasta dónde se guarda la distancia del lado verde de afuera (m): basta para el filo, y la imagen pesa menos. */
const FILO_VERDE_M = 4

/** Distancia (m) de cada texel al eje más cercano, hasta ALCANCE_FRENTE_M; `ejes` en px del plano. */
function distanciaAEjes({ ancho, alto, pasoX, pasoY }, caja, ejes, metro) {
  const d = new Float32Array(ancho * alto).fill(Infinity)
  const texeles = (a, b, paso, n) => [Math.max(0, Math.floor((Math.min(a, b) - ALCANCE_FRENTE_M) / paso)), Math.min(n - 1, Math.ceil((Math.max(a, b) + ALCANCE_FRENTE_M) / paso))]
  for (const eje of ejes) {
    const m = eje.map(([x, y]) => [(x - caja[0]) * metro, (y - caja[1]) * metro])
    for (let k = 0; k + 1 < m.length; k++) {
      const [[ax, ay], [bx, by]] = [m[k], m[k + 1]]
      const [i0, i1] = texeles(ax, bx, pasoX, ancho)
      const [j0, j1] = texeles(ay, by, pasoY, alto)
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        d[j * ancho + i] = Math.min(d[j * ancho + i], alSegmento((i + 0.5) * pasoX, (j + 0.5) * pasoY, [ax, ay], [bx, by]))
      }
    }
  }
  return d
}

/** El paso de tierra al pie de una manzana del lado en que el plano no traza calle (m). */
const PASO_AL_PIE_M = 4
/** Dos manzanas a menos del doble de esto (m) tienen una calle en medio, aunque su eje no esté en la referencia. */
const MEDIO_HUECO_M = 13
/** El hueco con agua es una quebrada, no una calle: cuánto se aparta la tierra del lecho (m). */
const RIBERA_M = 6
/** Hasta dónde puede estar retirada la fachada de un hito para que el suelo llegue a ella (m desde el eje). */
const ALCANCE_ATRIO_M = 20

/** Cuánto está cada texel dentro de un paso entre manzanas o al pie de una (m; negativo, afuera). */
function pasosSinEje(campo, caja, agua, metro) {
  const paso = (campo.pasoX + campo.pasoY) / 2
  const abierto = Uint8Array.from(campo.distancias, (d) => (d < -MEDIO_HUECO_M ? 1 : 0))
  const aAbierto = distanciaA(abierto, campo.ancho, campo.alto, 1)
  const enAgua = agua.length ? distanciaFirmada(agua, caja, { metro }).distancias : null
  return Float32Array.from(campo.distancias, (d, k) => {
    const hueco = enAgua && enAgua[k] > -RIBERA_M ? -Infinity : aAbierto[k] * paso - MEDIO_HUECO_M
    return Math.max(PASO_AL_PIE_M + d, hueco)
  })
}

/** Una mancha de campo más chica que esto y rodeada de calle es calle (m²). */
const MANCHA_MAX_M2 = 800
/** Un patio encerrado por las alas de un hito más chico que esto es su claustro (m²). */
const CLAUSTRO_MAX_M2 = 2500

const vecinos = (k, ancho, alto) => {
  const [i, j] = [k % ancho, Math.floor(k / ancho)]
  return [...(i > 0 ? [k - 1] : []), ...(i < ancho - 1 ? [k + 1] : []), ...(j > 0 ? [k - ancho] : []), ...(j < alto - 1 ? [k + ancho] : [])]
}

/** Los texeles de las manchas de `es(k)` de hasta `maximo` texeles en que todo lo que las rodea cumple `cerca(k)`. */
function encerrados({ ancho, alto }, es, cerca, maximo) {
  const vistos = new Uint8Array(ancho * alto)
  const salida = new Set()
  for (let inicio = 0; inicio < vistos.length; inicio++) {
    if (vistos[inicio] || !es(inicio)) continue
    const mancha = [inicio]
    let cerrada = true
    vistos[inicio] = 1
    for (let q = 0; q < mancha.length; q++) {
      const lados = vecinos(mancha[q], ancho, alto)
      if (lados.length < 4) cerrada = false
      for (const n of lados) {
        if (!es(n)) cerrada = cerrada && cerca(n)
        else if (!vistos[n]) { vistos[n] = 1; mancha.push(n) }
      }
    }
    if (cerrada && mancha.length <= maximo) mancha.forEach((k) => salida.add(k))
  }
  return salida
}

/** Los texeles de `pasos` (> 0) a los que se llega desde una calle (`calle` > 0): 1 o 0. */
function conSalida(calle, pasos, ancho, alto) {
  const llega = Uint8Array.from(calle, (c) => (c > 0 ? 1 : 0))
  const cola = []
  llega.forEach((v, k) => { if (v) cola.push(k) })
  while (cola.length) {
    for (const n of vecinos(cola.pop(), ancho, alto)) {
      if (llega[n] || !(pasos[n] > 0)) continue
      llega[n] = 1
      cola.push(n)
    }
  }
  return llega
}

/**
 * El campo de 1772 con el suelo de calle solo donde lleva a alguna parte (#972): alrededor de cada eje del plano, medio
 * ancho a cada lado y todo lo que quede entre el eje y una pared retirada; en las plazas; en el hueco entre dos manzanas
 * enfrentadas, y en un paso al pie de cada una, estos dos solo si conectan con la red. El resto del exterior pasa a
 * positivo, que el visor pinta de verde: la banda fija de antes dejaba un halo de tierra alrededor de cada casa suelta.
 * Adentro de las manzanas solo cambia la planta de los `edificios` (sus claustros son de tierra; #973) y el paso entre
 * ellos y su calle. Polígonos en px; `agua`, [[contorno, …huecos], …]. No toca `campo`.
 */
export function soloCalles(campo, caja, { ejes, plazas = [], edificios = [], agua = [], metro }) {
  const firmada = (ps) => (ps.length ? distanciaFirmada(ps.map((p) => [p]), caja, { metro }).distancias : null)
  const [enPlaza, enEdificio] = [firmada(plazas), firmada(edificios)]
  const aEje = distanciaAEjes(campo, caja, ejes, metro)
  // cuánto está adentro de la calle (negativo, afuera). Entre el eje y la pared, las dos distancias suman el retiro
  const calle = Float32Array.from(campo.distancias, (d, k) => (d >= 0 ? -Infinity
    : Math.max(MEDIA_CALLE_M - aEje[k], (ALCANCE_FRENTE_M - (aEje[k] - d)) / 2, enPlaza ? enPlaza[k] + MARGEN_PLAZA_M : -Infinity)))
  const pasos = pasosSinEje(campo, caja, agua, metro)
  const llega = conSalida(calle, pasos, campo.ancho, campo.alto)
  const suelo = Float32Array.from(calle, (c, k) => (llega[k] ? Math.max(c, pasos[k]) : c))
  const enTexeles = (m2) => m2 / (campo.pasoX * campo.pasoY)
  const adentro = (k) => campo.distancias[k] >= 0
  const manchas = encerrados(campo, (k) => !adentro(k) && !(suelo[k] > 0), (k) => !adentro(k), enTexeles(MANCHA_MAX_M2))
  const claustros = enEdificio
    ? encerrados(campo, (k) => adentro(k) && !(enEdificio[k] > 0), (k) => enEdificio[k] > 0, enTexeles(CLAUSTRO_MAX_M2)) : new Set()
  const distancias = Float32Array.from(campo.distancias, (d, k) => {
    if (manchas.has(k) || claustros.has(k)) return -MARGEN_PLAZA_M
    if (d >= 0) {
      // a DIST_MAX_M el campo está en su tope: el edificio puede quedar a cualquier distancia, no hay paso que medir
      const publico = enEdificio && enEdificio[k] > -DIST_MAX_M ? Math.max(enEdificio[k], (ALCANCE_ATRIO_M - (aEje[k] - Math.min(0, enEdificio[k]))) / 2) : -Infinity
      return publico > 0 ? -Math.min(FONDO_CALLE_M, publico) : d
    }
    return -Math.max(-FILO_VERDE_M, Math.min(FONDO_CALLE_M, suelo[k], suelo[k] > 0 ? -d : Infinity))
  })
  return { ...campo, distancias }
}

/** Los campos de las épocas en una imagen de un canal por época (0 m = 128; ±DIST_MAX_M = 255 / 0). */
export function codificar(campos) {
  const [{ ancho, alto }] = campos
  if (campos.some((c) => c.ancho !== ancho || c.alto !== alto)) throw new Error('suelo de manzanas: los campos no tienen las mismas medidas')
  const canales = campos.length
  const datos = new Uint8Array(ancho * alto * canales)
  campos.forEach(({ distancias }, c) => {
    for (let k = 0; k < ancho * alto; k++) {
      const v = 127.5 + (Math.max(-DIST_MAX_M, Math.min(DIST_MAX_M, distancias[k])) * 127.5) / DIST_MAX_M
      datos[k * canales + c] = Math.round(v)
    }
  })
  return { ancho, alto, canales, datos }
}

/** Cuánto entró sinFranjaAlPie el borde de las manzanas en esa época (m): nada en 1772, que no pasa por ella. */
const bordeAdentroM = (año) => (año === 1772 ? 0 : BAJO_EL_MURO_M)

/**
 * El índice que lee el sitio (datos/suelo-manzanas.json): dónde va la textura, sus medidas y de dónde sale.
 * `borde_adentro_m` dice, por canal, cuánto se corrió el borde: quien mida manzanas con la imagen tiene que descontarlo.
 */
export function metaSueloManzanas({ caja, ancho, alto, manzanas, canales = EPOCAS_SUELO.map((e) => e.año) }) {
  return {
    imagen: 'plano/suelo-manzanas.png',
    caja: [...caja],
    ancho,
    alto,
    m_por_px: M_POR_PX,
    dist_max_m: DIST_MAX_M,
    banda_calle_m: BANDA_CALLE_M,
    canales: [...canales],
    borde_adentro_m: canales.map(bordeAdentroM),
    manzanas: { ...manzanas },
    fuente: 'fuentes/derivados/epocas/manzanas-<año>-informe.json',
    nota: 'Distancia firmada al borde de las manzanas del generador de cada época (positiva adentro). Adentro, '
      + 'patios y solares: verde. Afuera, calle de tierra hasta banda_calle_m; más lejos, terreno desocupado: verde. '
      + 'Las plazas de cada época quedan como calle, como estaban.',
  }
}
