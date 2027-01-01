/**
 * El movimiento de los trenes (#554, T82.TREN.3): con una ruta de src/trenes/rutas.js y el tiempo, dónde va cada
 * vehículo (locomotora, ténder y coches), hacia dónde mira y si se ve. Lógica pura, sin three.js.
 *
 * El ciclo de cada tren, que se repite:
 *   1. `estacion`: parado en el patio. Llega de la vuelta con la locomotora del lado de la estación; a mitad de la
 *      espera el tren se funde, la locomotora pasa a la otra punta (la maniobra, que no se dibuja) y vuelve a verse.
 *   2. `ida`: de la estación al extremo, con `parada` en las intermedias (Palo Grande). Acelera al salir y frena
 *      al llegar; en la montaña, si se da `alturaEn`, va más lento.
 *   3. `extremo`: en un extremo de borde el tren ya se fundió del todo; ahí, fuera de cuadro, da la vuelta.
 *   4. `vuelta`: del extremo a la estación, con las mismas paradas.
 *
 * Posiciones en píxeles del mosaico de 1936 (como las rutas); abscisas, largos y velocidades en metros y m/s.
 * `rumbo` es el ángulo en el plano del mosaico (x a la derecha, y hacia abajo), hacia donde avanza el tren.
 * Todo es ilustrativo: no hay fuente de horarios, frecuencias ni velocidades (#554, «Lo que no está resuelto»).
 *
 * No entra en el JS de entrada (tests/unit/trenes-rutas.test.js).
 */
import { METRO } from '../hitos/datos/marco.js'

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/**
 * Velocidades de crucero por línea, en km/h. **Ilustrativas**: no hay fuente de las velocidades de estos trenes
 * dentro de la ciudad. Se eligieron bajas, de tren de vapor de vía angosta entrando a una estación, y más bajas
 * donde la vía sube o baja más del `PENDIENTE_MONTAÑA` (la subida de Catia hacia La Guaira, El Calvario).
 */
export const VELOCIDADES = congelar({
  nota: 'Velocidades ilustrativas, sin fuente: plausibles para un tren de vapor de vía angosta de 1880–1940 dentro de la ciudad, más bajas en la montaña.',
  'la-guaira': { llanoKmh: 20, montañaKmh: 12 },
  central: { llanoKmh: 25, montañaKmh: 15 },
  'gran-ferrocarril': { llanoKmh: 30, montañaKmh: 15 },
})

/** La pendiente (subida por metro) desde la que un tramo cuenta como montaña. */
export const PENDIENTE_MONTAÑA = 0.02

/**
 * Los vehículos de cada tren, de adelante hacia atrás, con su largo en metros entre topes. **Ilustrativos**: siguen
 * la descripción de #554 («Cómo se ve cada tren»): La Guaira, locomotora tanque chica y tres coches cortos; el
 * Central, locomotora tanque y dos coches; el Gran Ferrocarril, locomotora con ténder y cuatro coches más largos.
 * Los modelos (T82.TREN.4) usan estos largos. `holguraM`: el hueco entre topes de dos vehículos vecinos.
 */
export const TRENES = congelar({
  nota: 'Composición y largos ilustrativos, sin fuente: un tren genérico de su época, no una locomotora concreta.',
  holguraM: 1,
  'la-guaira': { vehiculos: [{ tipo: 'locomotora', largoM: 7 }, ...Array(3).fill({ tipo: 'coche', largoM: 8 })] },
  central: { vehiculos: [{ tipo: 'locomotora', largoM: 7.5 }, ...Array(2).fill({ tipo: 'coche', largoM: 8.5 })] },
  'gran-ferrocarril': {
    vehiculos: [{ tipo: 'locomotora', largoM: 10 }, { tipo: 'tender', largoM: 6 }, ...Array(4).fill({ tipo: 'coche', largoM: 12 })],
  },
})

/**
 * Aceleración y frenado (m/s²), esperas (s) y fundidos. **Ilustrativos**. El fundido del borde va sobre los
 * últimos `fundidoBordeM` metros antes del extremo; el de la maniobra dura `fundidoS` segundos de cada lado.
 */
export const MARCHA = congelar({
  nota: 'Aceleración, frenado y esperas ilustrativos, sin fuente de horarios.',
  aceleracion: 0.2,
  frenado: 0.3,
  esperaEstacionS: 40,
  esperaIntermediaS: 20,
  esperaExtremoS: 20,
  fundidoS: 3,
  fundidoBordeM: 80,
})

const PASO_M = 1 // resolución del perfil de velocidades
const PASO_CADENA_M = 0.5 // paso con que se busca el enganche sobre la ruta

const UMBRAL_OPACIDAD = 1e-4 // por debajo, nada; por encima de 1 − esto, entero

const suave = (x) => {
  const t = Math.min(1, Math.max(0, x))
  const v = t * t * (3 - 2 * t)
  return v < UMBRAL_OPACIDAD ? 0 : v > 1 - UMBRAL_OPACIDAD ? 1 : v
}

/** Las abscisas (metros desde la estación) de cada punto de la polilínea. */
const abscisasDe = (puntos) => puntos.reduce((acc, p, i) => (i === 0 ? [0]
  : [...acc, acc[i - 1] + Math.hypot(p[0] - puntos[i - 1][0], p[1] - puntos[i - 1][1]) * METRO]), [])

/** El índice del lado que contiene la abscisa s (búsqueda binaria). */
function ladoDe(abscisas, s) {
  let [lo, hi] = [0, abscisas.length - 2]
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1
    if (abscisas[m] <= s) lo = m
    else hi = m - 1
  }
  return lo
}

/** El punto (píxeles) de la ruta a s metros de la estación; fuera de la ruta, su punta. */
export function puntoEn(plan, s) {
  const { abscisas, ruta: { puntos } } = plan
  const t = Math.min(plan.largoM, Math.max(0, s))
  const i = ladoDe(abscisas, t)
  const [a, b] = [puntos[i], puntos[i + 1]]
  const f = (t - abscisas[i]) / (abscisas[i + 1] - abscisas[i])
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, s: t }
}

const distanciaM = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) * METRO

/**
 * La abscisa del vehículo siguiente: a `d` metros en línea recta (el enganche es rígido) de la del anterior,
 * hacia `sentido` (+1 hacia el extremo, −1 hacia la estación). Si la ruta se acaba antes, su punta.
 */
function enganchar(plan, s0, d, sentido) {
  const p0 = puntoEn(plan, s0)
  const limite = sentido > 0 ? plan.largoM : 0
  let previo = s0
  for (let s = s0 + sentido * PASO_CADENA_M; sentido > 0 ? s < limite : s > limite; s += sentido * PASO_CADENA_M) {
    if (distanciaM(p0, puntoEn(plan, s)) >= d) return biseccion(plan, p0, d, previo, s)
    previo = s
  }
  return distanciaM(p0, puntoEn(plan, limite)) >= d ? biseccion(plan, p0, d, previo, limite) : limite
}

function biseccion(plan, p0, d, cerca, lejos) {
  let [a, b] = [cerca, lejos]
  for (let k = 0; k < 40; k++) {
    const m = (a + b) / 2
    if (distanciaM(p0, puntoEn(plan, m)) < d) a = m
    else b = m
  }
  return (a + b) / 2
}

/** Las distancias de enganche (entre centros) de cada vehículo con el de adelante. */
const enganches = (vehiculos, holgura) => vehiculos.slice(1).map((v, k) => (vehiculos[k].largoM + v.largoM) / 2 + holgura)

/** Las abscisas de la cadena, del primer vehículo de `s0` hacia `sentido`. */
const cadena = (plan, s0, sentido) => plan.enganches.reduce((acc, d) => [...acc, enganchar(plan, acc.at(-1), d, sentido)], [s0])

/** ¿La cadena del tren, desde s0 hacia `sentido`, cabe entera sin que la ruta se acabe antes de un enganche? */
const cabe = (plan, s0, sentido) => {
  const ss = cadena(plan, s0, sentido)
  return ss.slice(1).every((s, k) => distanciaM(puntoEn(plan, ss[k]), puntoEn(plan, s)) >= plan.enganches[k] - 1e-6)
}

/**
 * Dónde arranca la locomotora con el último vehículo en la punta `punta` (0 o el largo): la cadena desde la punta,
 * corrida de a centímetro hasta que la cadena desde la locomotora, en marcha, también quepa.
 */
function salida(plan, punta) {
  const sentido = punta === 0 ? 1 : -1
  const otra = plan.largoM - punta
  for (let s = cadena(plan, punta, sentido).at(-1); (otra - s) * sentido > 0; s += sentido * 0.01) {
    if (cabe(plan, s, -sentido)) return s
  }
  throw new Error(`movimiento: el tren no cabe en la ruta ${plan.ruta.id}: ningún tramo da la distancia de sus enganches`)
}

/** La velocidad tope (m/s) en cada muestra de la ruta, más baja donde la pendiente pasa de la de montaña. */
function topes(plan, linea, alturaEn) {
  const v = VELOCIDADES[linea]
  const n = Math.ceil(plan.largoM / PASO_M)
  const muestras = Array.from({ length: n + 1 }, (_, k) => (plan.largoM * k) / n)
  if (!alturaEn) return { muestras, vmax: muestras.map(() => v.llanoKmh / 3.6) }
  const VENTANA = 25
  const altura = (s) => {
    const p = puntoEn(plan, s)
    return alturaEn(p.x, p.y)
  }
  const vmax = muestras.map((s) => {
    const [a, b] = [Math.max(0, s - VENTANA), Math.min(plan.largoM, s + VENTANA)]
    const pendiente = Math.abs(altura(b) - altura(a)) / (b - a)
    return (pendiente > PENDIENTE_MONTAÑA ? v.montañaKmh : v.llanoKmh) / 3.6
  })
  return { muestras, vmax }
}

/** El tope de velocidad en la abscisa s (el de la muestra anterior). */
const topeEn = ({ muestras, vmax }, s) => vmax[Math.min(vmax.length - 1, Math.max(0, Math.floor((s / muestras.at(-1)) * (muestras.length - 1))))]

/**
 * La marcha de la locomotora de `desde` a `hasta` (abscisas), parada en las dos puntas: acelera, va al tope y frena.
 * Devuelve las abscisas, las velocidades y los tiempos de cada muestra (desde 0).
 */
function marcha(tope, desde, hasta) {
  const largo = Math.abs(hasta - desde)
  const sentido = Math.sign(hasta - desde)
  const n = Math.max(2, Math.ceil(largo / PASO_M)) // al menos una muestra en medio: un tramo corto también lleva velocidad
  const ds = largo / n
  const ss = Array.from({ length: n + 1 }, (_, k) => desde + sentido * ds * k)
  const lim = ss.map((s) => topeEn(tope, s))
  const v = lim.map(() => 0)
  for (let k = 1; k < n; k++) v[k] = Math.min(lim[k], Math.sqrt(v[k - 1] ** 2 + 2 * MARCHA.aceleracion * ds))
  for (let k = n - 1; k > 0; k--) v[k] = Math.min(v[k], Math.sqrt(v[k + 1] ** 2 + 2 * MARCHA.frenado * ds))
  // Una sola pasada. Copiar todos los tiempos anteriores en cada muestra
  // hacía cuadrático el primer viaje de las rutas largas.
  const ts = [0]
  for (let k = 1; k <= n; k++) ts.push(ts[k - 1] + (2 * ds) / (v[k - 1] + v[k]))
  return { ss, vs: v, ts }
}

/**
 * Arma el plan de viaje de una ruta: la cadena del tren en cada punta, las paradas y las fases del ciclo con sus
 * tiempos. `alturaEn(x, y)`, opcional, da la altura en metros de un punto en píxeles (para la montaña).
 */
export function planDeViaje(ruta, { alturaEn = null } = {}) {
  const tren = TRENES[ruta.linea]
  if (!tren) throw new Error(`movimiento: no hay tren para la línea «${ruta.linea}»`)
  const abscisas = abscisasDe(ruta.puntos)
  const base = { ruta, abscisas, largoM: abscisas.at(-1), enganches: enganches(tren.vehiculos, TRENES.holguraM) }
  const largoTren = base.enganches.reduce((a, b) => a + b, 0)
  if (base.largoM < largoTren * 2) throw new Error(`movimiento: la ruta ${ruta.id} es más corta que dos trenes`)

  // la locomotora, en cada punta: con el último coche en la estación (ida) o en el extremo (vuelta)
  const salidaIda = salida(base, 0)
  const salidaVuelta = salida(base, base.largoM)
  const tope = topes(base, ruta.linea, alturaEn)
  const intermedias = ruta.paradas.filter((p) => p.tipo !== 'estacion').map((p) => p.s)

  const tramos = (desde, hasta, sentido) => {
    const paradas = intermedias.map((s) => s + (sentido * largoTren) / 2)
      .filter((s) => (s - desde) * sentido > 0 && (hasta - s) * sentido > 0)
      .sort((a, b) => (a - b) * sentido)
    const puntas = [desde, ...paradas, hasta]
    return puntas.slice(1).map((h, k) => ({ desde: puntas[k], hasta: h, final: k === puntas.length - 2 }))
  }

  const fases = []
  let t = 0
  const agregar = (fase) => {
    fases.push({ ...fase, t0: t, t1: t + fase.duracion })
    t += fase.duracion
  }
  agregar({ fase: 'estacion', duracion: MARCHA.esperaEstacionS, velocidad: 0, sentido: 0, sAntes: 0, sDespues: salidaIda })
  for (const [sentido, desde, hasta] of [[1, salidaIda, base.largoM], [-1, salidaVuelta, 0]]) {
    for (const tr of tramos(desde, hasta, sentido)) {
      const m = marcha(tope, tr.desde, tr.hasta)
      agregar({ fase: sentido > 0 ? 'ida' : 'vuelta', duracion: m.ts.at(-1), sentido, ...m })
      if (!tr.final) agregar({ fase: 'parada', duracion: MARCHA.esperaIntermediaS, velocidad: 0, sentido, s: tr.hasta })
    }
    if (sentido > 0) {
      agregar({ fase: 'extremo', duracion: MARCHA.esperaExtremoS, velocidad: 0, sentido: 0, sAntes: base.largoM, sDespues: salidaVuelta })
    }
  }
  // `ida` y `vuelta` pueden tener varios tramos: cada uno es una fase con la misma etiqueta
  const plan = { ...base, fases, periodo: t, borde: ruta.fin?.tipo === 'borde' }
  return congelar({ ...plan, tQuieto: tiempoQuieto(plan) })
}

/** La abscisa y la velocidad de la locomotora dentro de una fase de marcha. */
function enMarcha(f, dt) {
  const { ts, ss, vs } = f
  let [lo, hi] = [0, ts.length - 1]
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    if (ts[m] <= dt) lo = m
    else hi = m
  }
  const lapso = ts[hi] - ts[lo]
  const tau = Math.min(lapso, Math.max(0, dt - ts[lo]))
  const [v0, v1] = [vs[lo], vs[hi]]
  const velocidad = v0 + ((v1 - v0) * tau) / lapso
  // la velocidad cambia lineal en el tiempo dentro de la muestra: lo recorrido es su integral, que en todo el
  // lapso da justo el paso (lapso = 2·ds / (v0 + v1); con dos muestras o más, v0 + v1 > 0 siempre)
  const avance = v0 * tau + ((v1 - v0) * tau * tau) / (2 * lapso)
  return { s: ss[lo] + Math.sign(ss[hi] - ss[lo]) * avance, velocidad }
}

/** La fase del ciclo en el tiempo t (ya reducido al período). */
const faseEn = (fases, t) => fases.find((f) => t < f.t1) ?? fases.at(-1)

/** Dónde está la locomotora, hacia dónde va el tren y cuánto se ve por la maniobra, en el tiempo t del ciclo. */
function cabeza(f, t) {
  const dt = t - f.t0
  if (f.fase === 'ida' || f.fase === 'vuelta') return { ...enMarcha(f, dt), sentido: f.sentido, maniobra: 1 }
  if (f.fase === 'parada') return { s: f.s, velocidad: 0, sentido: f.sentido, maniobra: 1 }
  // estacion o extremo: a mitad de la espera la locomotora cambia de punta
  const antes = dt < f.duracion / 2
  const sentidoAntes = f.fase === 'estacion' ? -1 : 1
  const maniobra = suave(Math.abs(dt - f.duracion / 2) / MARCHA.fundidoS)
  return { s: antes ? f.sAntes : f.sDespues, velocidad: 0, sentido: antes ? sentidoAntes : -sentidoAntes, maniobra }
}

/** El rumbo de un vehículo: la dirección entre sus dos extremos sobre la ruta, hacia donde avanza. */
function rumbo(plan, s, largo, sentido) {
  const [a, b] = [puntoEn(plan, s - (sentido * largo) / 2), puntoEn(plan, s + (sentido * largo) / 2)]
  return Math.atan2(b.y - a.y, b.x - a.x)
}

const enOculto = (plan, s) => plan.ruta.ocultos.some((o) => s > plan.abscisas[o.desde] && s < plan.abscisas[o.hasta])

/**
 * El estado del tren en el tiempo t (segundos; el ciclo se repite cada `plan.periodo`): la fase, el sentido, la
 * velocidad de la locomotora y cada vehículo con su abscisa `s`, su punto (x, y), su `rumbo`, `visible` (false
 * dentro del túnel) y `opacidad` (el fundido del borde y de la maniobra).
 */
export function estadoEn(plan, t) {
  const tc = ((t % plan.periodo) + plan.periodo) % plan.periodo
  const f = faseEn(plan.fases, tc)
  const c = cabeza(f, tc)
  const ss = cadena(plan, c.s, -c.sentido)
  const delante = Math.max(...ss)
  const borde = plan.borde ? suave((plan.largoM - delante) / MARCHA.fundidoBordeM) : 1
  const opacidad = Math.min(borde, c.maniobra)
  const { vehiculos } = TRENES[plan.ruta.linea]
  return congelar({
    t,
    fase: f.fase,
    sentido: c.sentido,
    velocidad: c.velocidad,
    vehiculos: ss.map((s, k) => ({
      tipo: vehiculos[k].tipo,
      indice: k,
      s,
      ...(({ x, y }) => ({ x, y }))(puntoEn(plan, s)),
      rumbo: rumbo(plan, s, vehiculos[k].largoM, c.sentido),
      visible: !enOculto(plan, s),
      opacidad,
    })),
  })
}

/**
 * El tiempo del modo quieto: el primer segundo entero de la ida con la locomotora pasado el 30 % del recorrido, en
 * marcha, con todo el tren a la vista y sin fundido. Depende solo de la ruta: siempre el mismo.
 */
function tiempoQuieto(plan) {
  const ida = plan.fases.filter((f) => f.fase === 'ida')
  const [t0, t1] = [ida[0].t0, ida.at(-1).t1]
  for (let t = Math.ceil(t0); t < t1; t += 1) {
    const e = estadoEn(plan, t)
    const listo = e.vehiculos[0].s >= plan.largoM * 0.3 && e.velocidad > 0
      && e.vehiculos.every((v) => v.visible && v.opacidad === 1)
    if (listo) return t
  }
  return t0
}

/** El estado fijo para `?quieto`, `?capture` y `?vitrina`: el mismo para la misma ruta, sin reloj. */
export const estadoQuieto = (plan) => estadoEn(plan, plan.tQuieto)
