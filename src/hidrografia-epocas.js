/**
 * El agua por época (#595). El sitio pinta en todas las épocas el agua que segmenta del plano DCN de 1936 (el canal
 * rojo de public/plano/suelo.webp, que el shader lee como `uSuelo`): fuera de 1936 es un fondo común, puesto como
 * referencia, no agua que el plano de esa época dibuje. Este módulo registra, pasaje por pasaje, en qué épocas el agua
 * está acreditada por un plano de su época y en cuáles es solo esa referencia, y decide con eso qué puede hacer el agua
 * con una vía de una época: si está acreditada, la corta (R10: el agua sigue continua y no se inventa el cruce); si es
 * solo referencia, no la corta, y el cruce queda como incierto, sin puente ni vado.
 *
 * Es una corrección local y fechada, no una hidrografía completa por época: empieza por el cruce del camino de Petare
 * de 1889 (docs/hidrografia-epocas.md). Lógica pura, sin three.js.
 */
import { METRO } from './hitos/datos/marco.js'

/** Lo que el agua es en una época: dibujada por un plano de esa época, o el fondo común de 1936. */
export const PROCEDENCIA = Object.freeze({ ACREDITADA: 'acreditada', REFERENCIA: 'referencia' })

/** Lo que el agua le hace a una vía de la época: la corta, o el cruce queda sin documentar. */
export const CRUCE = Object.freeze({ CORTE: 'corte', INCIERTO: 'incierto' })

/** Las épocas del sitio (índices de la línea de tiempo). */
export const EPOCA = Object.freeze({ 1578: 0, 1772: 1, 1843: 2, 1889: 3, 1911: 4, 1936: 5, 1946: 6 })

/** Cuánto (m) antes de cada orilla del agua acreditada se corta una vía. */
export const MARGEN_ORILLA_M = 2

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'

const congelar = (pasaje) => Object.freeze({
  ...pasaje,
  zona: Object.freeze(pasaje.zona.map((p) => Object.freeze([...p]))),
  acreditada: Object.freeze({ ...pasaje.acreditada }),
  cotejo: Object.freeze({ ...pasaje.cotejo }),
})

/**
 * Los pasajes de agua cotejados. `zona` es el contorno (px del mosaico de 1936, convexo) del agua que el sitio pinta
 * ahí; `acreditada`, las épocas cuyo plano dibuja esa agua, con la fuente; `cotejo`, lo que dice el plano de cada
 * época cotejada que no la acredita. Las épocas que no están en ninguna de las dos no se cotejaron: ahí el agua es
 * referencia.
 */
export const PASAJES_DE_AGUA = Object.freeze([
  congelar({
    id: 'quebrada-canoa-camino-de-petare',
    cauce: 'quebrada Canoa',
    // el canal rojo de suelo.webp corre entre x 14314 y x 14345 a la altura del camino (docs/hidrografia-epocas.md)
    zona: [[14314, 7990], [14345, 7990], [14345, 8075], [14314, 8075]],
    acreditada: {
      [EPOCA[1936]]: `${P36}: la quebrada dibujada en azul y rotulada «Qda. Canoa», que es la que segmenta la máscara`,
    },
    cotejo: {
      [EPOCA[1889]]: `${P89}: dibuja el doble trazo del «Camino de Petare» continuo y no dibuja ahí ni agua ni puente, ni ninguna quebrada en 300 m a la redonda`,
      [EPOCA[1911]]: `${P11}: dibuja una quebrada con una línea, unos 50 m al oeste (x 14220 a la altura del camino), que cruza el Ferrocarril Central; no dibuja el camino`,
    },
  }),
])

/** Lo que es el agua del pasaje en la época: acreditada si el plano de la época la dibuja; si no, referencia. */
export const procedenciaEn = (pasaje, epoca) =>
  Object.hasOwn(pasaje.acreditada, epoca) ? PROCEDENCIA.ACREDITADA : PROCEDENCIA.REFERENCIA

/**
 * Dónde (parámetros t0 < t1 en [0, 1]) el segmento a→b está dentro del polígono convexo, o null si no lo toca
 * (Cyrus-Beck). El polígono puede ir en cualquier sentido.
 */
export function recorteEnConvexo(a, b, poligono) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const area = poligono.reduce((s, p, i) => {
    const q = poligono[(i + 1) % poligono.length]
    return s + p[0] * q[1] - q[0] * p[1]
  }, 0)
  const sentido = Math.sign(area) || 1
  let [t0, t1] = [0, 1]
  for (let i = 0; i < poligono.length; i++) {
    const [p, q] = [poligono[i], poligono[(i + 1) % poligono.length]]
    // la normal hacia adentro del lado p→q
    const [nx, ny] = [-(q[1] - p[1]) * sentido, (q[0] - p[0]) * sentido]
    const num = nx * (a[0] - p[0]) + ny * (a[1] - p[1])
    const den = nx * dx + ny * dy
    if (den === 0) {
      if (num < 0) return null
      continue
    }
    const t = -num / den
    if (den > 0) t0 = Math.max(t0, t)
    else t1 = Math.min(t1, t)
    if (t0 > t1) return null
  }
  return [t0, t1]
}

/** Los cruces de un eje (px del mosaico) con los pasajes de agua, en orden a lo largo del eje, con su tipo en la época. */
export function crucesDeVia(eje, epoca, pasajes = PASAJES_DE_AGUA) {
  const cruces = []
  for (let i = 1; i < eje.length; i++) {
    for (const pasaje of pasajes) {
      const tramo = recorteEnConvexo(eje[i - 1], eje[i], pasaje.zona)
      if (!tramo) continue
      const tipo = procedenciaEn(pasaje, epoca) === PROCEDENCIA.ACREDITADA ? CRUCE.CORTE : CRUCE.INCIERTO
      cruces.push(Object.freeze({ pasaje: pasaje.id, tipo, segmento: i - 1, t: Object.freeze(tramo) }))
    }
  }
  return Object.freeze(cruces)
}

/** Las distancias acumuladas (m) de cada vértice del eje desde su comienzo. */
const acumuladas = (eje) => eje.reduce((ac, p, i) => [...ac, i === 0 ? 0 : ac[i - 1] + Math.hypot(p[0] - eje[i - 1][0], p[1] - eje[i - 1][1]) * METRO], [])

/** El punto del eje a `s` metros de su comienzo. */
function puntoA(eje, largos, s) {
  const i = Math.max(1, largos.findIndex((l) => l >= s))
  const [a, b] = [eje[i - 1], eje[i]]
  const t = (s - largos[i - 1]) / (largos[i] - largos[i - 1] || 1)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

/** El pedazo del eje entre `s0` y `s1` metros de su comienzo. */
const pedazo = (eje, largos, s0, s1) =>
  [puntoA(eje, largos, s0), ...eje.filter((_, i) => largos[i] > s0 && largos[i] < s1), puntoA(eje, largos, s1)]

/**
 * Los tramos dibujables de un eje en la época: el eje entero, salvo donde cruza agua acreditada en esa época, que lo
 * corta `margenM` antes de cada orilla. El agua que en esa época es solo referencia no corta nada.
 */
export function tramosDeVia(eje, epoca, pasajes = PASAJES_DE_AGUA, margenM = MARGEN_ORILLA_M) {
  const largos = acumuladas(eje)
  const total = largos.at(-1)
  const huecos = crucesDeVia(eje, epoca, pasajes).filter((c) => c.tipo === CRUCE.CORTE)
    .map(({ segmento: i, t: [t0, t1] }) => {
      const tramo = largos[i + 1] - largos[i]
      return [largos[i] + t0 * tramo - margenM, largos[i] + t1 * tramo + margenM]
    })
    .sort((u, v) => u[0] - v[0])
  const tramos = []
  let desde = 0
  for (const [h0, h1] of huecos) {
    if (h0 > desde) tramos.push(pedazo(eje, largos, desde, h0))
    desde = Math.max(desde, h1)
  }
  if (desde < total) tramos.push(desde === 0 ? eje.map((p) => [...p]) : pedazo(eje, largos, desde, total))
  return tramos
}
